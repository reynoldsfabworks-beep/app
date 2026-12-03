"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { healthCheck, healthResult, type HealthAnswers } from "@/content/healthCheck";
import { siteConfig } from "@/content/site";
import { buttonStyles } from "@/components/ui/buttons";

/**
 * Six yes/no questions with a calm result. Plain radio buttons inside
 * fieldsets, so it works with keyboard and screen readers out of the box.
 */
export function HealthCheck({ headingId }: { headingId: string }) {
  const [answers, setAnswers] = useState<HealthAnswers>({});
  const formId = useId();
  const answered = healthCheck.questions.filter((q) => answers[q.id] !== undefined).length;
  const complete = answered === healthCheck.questions.length;
  const result = complete ? healthResult(answers) : null;

  return (
    <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr]">
      <form aria-labelledby={headingId} onSubmit={(e) => e.preventDefault()} className="grid gap-3">
        {healthCheck.questions.map((q, i) => (
          <fieldset key={q.id} className="rounded-card border border-line bg-white px-4 py-4 sm:px-5">
            <legend className="sr-only">{q.question}</legend>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-lg text-navy" aria-hidden="true">
                <span className="mr-2 font-display font-extrabold text-orange">{i + 1}.</span>
                {q.question}
              </p>
              <div className="flex shrink-0 gap-2">
                {(["yes", "no"] as const).map((choice) => {
                  const value = choice === "yes";
                  const inputId = `${formId}-${q.id}-${choice}`;
                  return (
                    <label
                      key={choice}
                      htmlFor={inputId}
                      className="relative inline-flex min-h-11 min-w-20 cursor-pointer items-center justify-center rounded-md border-2 border-navy px-4 text-navy has-[:checked]:bg-navy has-[:checked]:text-cream has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-navy"
                    >
                      <input
                        id={inputId}
                        type="radio"
                        name={`${formId}-${q.id}`}
                        value={choice}
                        checked={answers[q.id] === value}
                        onChange={() => setAnswers((a) => ({ ...a, [q.id]: value }))}
                        className="sr-only"
                      />
                      {choice === "yes" ? "Yes" : "No"}
                    </label>
                  );
                })}
              </div>
            </div>
          </fieldset>
        ))}
      </form>

      <div className="lg:sticky lg:top-6 lg:self-start">
        <div className="rounded-card border-2 border-navy bg-white p-6 sm:p-8">
          <div role="status" aria-live="polite" aria-atomic="true">
          {result ? (
            <>
              <p className="text-sm uppercase tracking-[0.18em] text-muted">Your result</p>
              <h3 className="mt-2 text-4xl text-navy">{healthCheck.results[result].title}</h3>
              <p className="mt-4 text-lg">{healthCheck.results[result].body}</p>
              {result === "due" && answers.sagging ? (
                <p className="mt-3 text-muted">{healthCheck.results.due.sagNote}</p>
              ) : null}
            </>
          ) : (
            <>
              <p className="text-sm uppercase tracking-[0.18em] text-muted">Your result</p>
              <p className="mt-2 text-lg text-navy">
                {answered === 0
                  ? "Answer the six questions to see whether your gutters are likely due for a cleaning."
                  : `${answered} of ${healthCheck.questions.length} answered.`}
              </p>
            </>
          )}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/quote" className={buttonStyles.primary}>
              {siteConfig.cta.quote}
            </Link>
            {answered > 0 ? (
              <button type="button" onClick={() => setAnswers({})} className={buttonStyles.outlineLight}>
                Start over
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
