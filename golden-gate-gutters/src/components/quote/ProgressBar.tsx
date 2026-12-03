type ProgressBarProps = { steps: readonly string[]; current: number };

export function ProgressBar({ steps, current }: ProgressBarProps) {
  const pct = Math.round(((current + 1) / steps.length) * 100);
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4 text-sm">
        <p className="text-navy">
          Step {current + 1} of {steps.length}: <span className="text-muted">{steps[current]}</span>
        </p>
      </div>
      <div
        role="progressbar"
        aria-label="Quote request progress"
        aria-valuemin={1}
        aria-valuemax={steps.length}
        aria-valuenow={current + 1}
        aria-valuetext={`Step ${current + 1} of ${steps.length}: ${steps[current]}`}
        className="mt-2 h-2 overflow-hidden rounded-full bg-cream-deep"
      >
        <div className="h-full rounded-full bg-orange transition-[width] duration-300" style={{ width: `${pct}%` }} />
      </div>
      <ol className="mt-3 hidden grid-cols-4 gap-2 text-xs uppercase tracking-[0.12em] sm:grid" aria-hidden="true">
        {steps.map((s, i) => (
          <li key={s} className={i <= current ? "text-navy" : "text-muted"}>
            {s}
          </li>
        ))}
      </ol>
    </div>
  );
}
