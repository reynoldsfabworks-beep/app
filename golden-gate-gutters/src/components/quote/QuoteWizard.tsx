"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { quoteSchema, stepFields, type QuoteData, type QuoteInput } from "@/lib/quoteSchema";
import { checkServiceArea, type AreaCheckResult } from "@/lib/cities";
import { homeSizes, homeTypes, quoteCopy, timingOptions } from "@/content/quote";
import { trackEvent } from "@/lib/analytics";
import { buttonStyles } from "@/components/ui/buttons";
import { CallLink } from "@/components/ui/CallLink";
import { CheckIcon, PhoneIcon } from "@/components/ui/icons";
import { callLabel } from "@/lib/site";
import { ProgressBar } from "./ProgressBar";
import { RadioGroup, TextArea, TextField } from "./fields";

type Props = {
  /** Where the form is embedded, for analytics ("home" or "quote-page"). */
  source: string;
  /** Heading level for step titles: 3 when embedded under an h2, 2 on /quote. */
  headingLevel?: 2 | 3;
};

const LAST_INPUT_STEP = 2;

export function QuoteWizard({ source, headingLevel = 3 }: Props) {
  const H = headingLevel === 2 ? "h2" : "h3";
  const uid = useId();
  const [step, setStep] = useState(0);
  const [area, setArea] = useState<AreaCheckResult | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedName, setSubmittedName] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  const form = useForm<QuoteInput, unknown, QuoteData>({
    resolver: zodResolver(quoteSchema),
    // Validate when the user presses Next/Send; clear a field's error as soon as it changes.
    // (Re-validating on blur would move the buttons under the pointer mid-click.)
    mode: "onSubmit",
    defaultValues: { location: "", name: "", phone: "", email: "", notes: "", company: "" },
  });
  const {
    register: rawRegister,
    clearErrors,
    trigger,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  const register = (name: keyof QuoteInput) =>
    rawRegister(name, {
      onChange: () => clearErrors(name === "phone" || name === "email" ? ["phone", "email"] : name),
    });

  // Move focus to the new step's heading after the user changes steps.
  useEffect(() => {
    if (moved.current) headingRef.current?.focus();
  }, [step]);

  const goTo = (next: number) => {
    moved.current = true;
    setStep(next);
  };

  const next = async () => {
    const fields = stepFields[step as keyof typeof stepFields];
    const ok = await trigger(fields, { shouldFocus: true });
    if (!ok) return;
    if (step === 0) setArea(checkServiceArea(form.getValues("location")));
    goTo(step + 1);
  };

  const onSubmit = async (data: QuoteData) => {
    setSubmitError(null);
    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.status === 429) {
        setSubmitError(quoteCopy.errors.rateLimited);
        return;
      }
      if (!res.ok) {
        setSubmitError(quoteCopy.errors.generic);
        return;
      }
      trackEvent({
        name: "Quote Submitted",
        props: { homeType: data.homeType, timing: data.timing, area: area?.status === "served" ? "served" : "unknown", source },
      });
      setSubmittedName(data.name);
      goTo(3);
    } catch {
      setSubmitError(quoteCopy.errors.generic);
    }
  };

  const onFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    if (step === LAST_INPUT_STEP) return handleSubmit(onSubmit)(e);
    e.preventDefault();
    void next();
  };

  const headingId = `${uid}-step-heading`;
  const stepHeadings = [quoteCopy.location.legend, "About your home", "Timing and contact details", ""];

  return (
    <div className="rounded-card border border-line bg-white p-5 shadow-[0_18px_48px_-24px_rgba(18,48,74,0.35)] sm:p-8">
      <ProgressBar steps={quoteCopy.steps} current={step} />

      {step < 3 ? (
        <form
          noValidate
          aria-labelledby={headingId}
          onSubmit={onFormSubmit}
          className="mt-8"
        >
          <H id={headingId} ref={headingRef} tabIndex={-1} className="text-3xl text-navy sm:text-4xl">
            {stepHeadings[step]}
          </H>

          {/* Honeypot: hidden from people and assistive tech. Bots tend to fill it. */}
          <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
            <label htmlFor={`${uid}-company`}>Company</label>
            <input id={`${uid}-company`} type="text" tabIndex={-1} autoComplete="off" {...register("company")} />
          </div>

          {step === 0 ? (
            <div className="mt-6">
              <TextField
                id={`${uid}-location`}
                label={quoteCopy.location.label}
                hint={quoteCopy.location.hint}
                autoComplete="street-address"
                error={errors.location?.message}
                {...register("location")}
              />
            </div>
          ) : null}

          {step === 1 ? (
            <div className="mt-6 grid gap-8">
              {area ? (
                <p role="status" className="flex items-start gap-3 rounded-md bg-cream-deep px-4 py-3 text-navy">
                  <CheckIcon className="mt-0.5 size-5 shrink-0 text-orange" />
                  <span>{area.status === "served" ? quoteCopy.location.served(area.city.name) : quoteCopy.location.unknown}</span>
                </p>
              ) : null}
              <RadioGroup
                name={`${uid}-homeType`}
                legend={quoteCopy.home.typeLegend}
                options={homeTypes}
                error={errors.homeType?.message}
                register={() => register("homeType")}
              />
              <RadioGroup
                name={`${uid}-homeSize`}
                legend={quoteCopy.home.sizeLegend}
                options={homeSizes}
                columns={1}
                error={errors.homeSize?.message}
                register={() => register("homeSize")}
              />
            </div>
          ) : null}

          {step === 2 ? (
            <div className="mt-6 grid gap-8">
              <RadioGroup
                name={`${uid}-timing`}
                legend={quoteCopy.timing.legend}
                options={timingOptions}
                error={errors.timing?.message}
                register={() => register("timing")}
              />
              <fieldset className="grid gap-5">
                <legend className="text-lg text-navy">{quoteCopy.contact.legend}</legend>
                <TextField
                  id={`${uid}-name`}
                  label={quoteCopy.contact.nameLabel}
                  autoComplete="name"
                  error={errors.name?.message}
                  {...register("name")}
                />
                <p id={`${uid}-contact-hint`} className="-mb-2 text-sm text-muted">
                  {quoteCopy.contact.contactHint}
                </p>
                <div className="grid gap-5 sm:grid-cols-2">
                  <TextField
                    id={`${uid}-phone`}
                    label={quoteCopy.contact.phoneLabel}
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    error={errors.phone?.message}
                    {...register("phone")}
                  />
                  <TextField
                    id={`${uid}-email`}
                    label={quoteCopy.contact.emailLabel}
                    type="email"
                    autoComplete="email"
                    error={errors.email?.message}
                    {...register("email")}
                  />
                </div>
                <TextArea
                  id={`${uid}-notes`}
                  label={quoteCopy.contact.notesLabel}
                  hint={quoteCopy.contact.notesHint}
                  error={errors.notes?.message}
                  {...register("notes")}
                />
              </fieldset>
              <p className="text-sm text-muted">
                {quoteCopy.privacyNote}{" "}
                <a href="/privacy" className="text-navy underline underline-offset-4">
                  Privacy policy
                </a>
              </p>
            </div>
          ) : null}

          {submitError ? (
            <div role="alert" className="mt-6 rounded-md border-2 border-[#a3300d] bg-white px-4 py-3 text-navy">
              <p>{submitError}</p>
              <CallLink location="quote-error" className="mt-2 inline-flex items-center gap-2 text-navy underline underline-offset-4">
                <PhoneIcon className="size-4" />
                {callLabel}
              </CallLink>
            </div>
          ) : null}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {step > 0 ? (
              <button type="button" onClick={() => goTo(step - 1)} className={buttonStyles.outlineLight}>
                Back
              </button>
            ) : null}
            <button type="submit" className={buttonStyles.primary} disabled={isSubmitting} aria-disabled={isSubmitting}>
              {step === LAST_INPUT_STEP ? (isSubmitting ? "Sending..." : "Send request") : "Next"}
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-8">
          <H ref={headingRef} tabIndex={-1} className="text-3xl text-navy sm:text-4xl">
            {quoteCopy.done.title(submittedName)}
          </H>
          <p className="mt-4 text-lg">{quoteCopy.done.body}</p>
          <p className="mt-2 text-muted">Need to add something? Give us a call.</p>
          <div className="mt-6">
            <CallLink location="quote-done" className={buttonStyles.outlineLight}>
              <PhoneIcon className="size-5" />
              {callLabel}
            </CallLink>
          </div>
        </div>
      )}
    </div>
  );
}
