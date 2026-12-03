type Step = { title: string; body: string };

/** Three numbered steps on white cards. */
export function HowItWorks({ steps }: { steps: Step[] }) {
  return (
    <ol className="grid gap-6 md:grid-cols-3">
      {steps.map((s, i) => (
        <li key={s.title} className="relative rounded-card bg-white p-6 shadow-sm ring-1 ring-line">
          <span
            aria-hidden="true"
            className="grid size-12 place-items-center rounded-full bg-navy font-display text-xl text-sky"
          >
            {i + 1}
          </span>
          <h3 className="mt-4 text-xl">
            <span className="sr-only">Step {i + 1}: </span>
            {s.title}
          </h3>
          <p className="mt-2 text-steel">{s.body}</p>
        </li>
      ))}
    </ol>
  );
}
