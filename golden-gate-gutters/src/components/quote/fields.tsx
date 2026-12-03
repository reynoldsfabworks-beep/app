"use client";

import type { InputHTMLAttributes, ReactNode, Ref, TextareaHTMLAttributes } from "react";

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 text-sm text-[#a3300d]">
      {message}
    </p>
  );
}

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  ref?: Ref<HTMLInputElement>;
  id: string;
  label: string;
  hint?: string;
  error?: string;
};

export function TextField({ ref, id, label, hint, error, className = "", ...rest }: TextFieldProps) {
  const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-base text-navy">
        {label}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="mt-1 text-sm text-muted">
          {hint}
        </p>
      ) : null}
      <input
        ref={ref}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className="mt-2 block min-h-12 w-full rounded-md border-2 border-navy/70 bg-white px-3 text-lg text-navy placeholder:text-muted/80 aria-[invalid=true]:border-[#a3300d]"
        {...rest}
      />
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  ref?: Ref<HTMLTextAreaElement>;
  id: string;
  label: string;
  hint?: string;
  error?: string;
};

export function TextArea({ ref, id, label, hint, error, ...rest }: TextAreaProps) {
  const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={id} className="block text-base text-navy">
        {label}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="mt-1 text-sm text-muted">
          {hint}
        </p>
      ) : null}
      <textarea
        ref={ref}
        id={id}
        rows={3}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className="mt-2 block w-full rounded-md border-2 border-navy/70 bg-white px-3 py-2 text-lg text-navy"
        {...rest}
      />
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

type Option = { value: string; label: string };

type RadioGroupProps = {
  name: string;
  legend: ReactNode;
  options: readonly Option[];
  error?: string;
  columns?: 1 | 2;
  /** react-hook-form register() result for the field. */
  register: (value: string) => InputHTMLAttributes<HTMLInputElement>;
};

/** Native radio buttons styled as cards. Arrow keys move between options. */
export function RadioGroup({ name, legend, options, error, columns = 2, register }: RadioGroupProps) {
  const errorId = `${name}-error`;
  return (
    <fieldset aria-describedby={error ? errorId : undefined}>
      <legend className="text-lg text-navy">{legend}</legend>
      <div className={`mt-3 grid gap-2 ${columns === 2 ? "sm:grid-cols-2" : ""}`}>
        {options.map((o) => (
          <label
            key={o.value}
            className="flex min-h-12 cursor-pointer items-center gap-3 rounded-md border-2 border-line bg-white px-4 py-2 text-navy hover:border-navy has-[:checked]:border-navy has-[:checked]:bg-cream-deep"
          >
            <input type="radio" value={o.value} className="size-5 shrink-0 accent-[#12304a]" {...register(o.value)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
      <FieldError id={errorId} message={error} />
    </fieldset>
  );
}
