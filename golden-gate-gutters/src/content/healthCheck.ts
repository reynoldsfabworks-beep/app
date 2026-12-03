/**
 * Gutter health check: six yes/no questions and two calm results.
 * Result rule: "due" if any `strong` question is yes, or if two or more
 * questions are yes. Otherwise "fine".
 */

export type HealthQuestion = {
  id: string;
  question: string;
  /** A single yes here is enough to suggest a cleaning. */
  strong: boolean;
};

export const healthCheck = {
  heading: "Gutter health check",
  intro: "Six quick yes-or-no questions. Answer what you can see from the ground.",
  questions: [
    { id: "overflow", question: "Do your gutters overflow when it rains?", strong: true },
    { id: "plants", question: "Are plants or moss growing in your gutters?", strong: true },
    { id: "sagging", question: "Do any gutters sag or pull away from the house?", strong: false },
    { id: "stains", question: "Do you see water stains or washed-out soil below the gutters?", strong: false },
    { id: "downspouts", question: "Do your downspouts drip slowly, or not at all, during rain?", strong: false },
    { id: "overdue", question: "Has it been more than a year since your gutters were cleaned?", strong: true },
  ] satisfies HealthQuestion[],
  results: {
    due: {
      title: "Likely due for a cleaning",
      body: "Based on your answers, your gutters are probably holding debris that keeps rain from draining the way it should. A cleaning is a sensible next step.",
      sagNote: "You mentioned sagging. That can also mean a loose hanger, so let us know when you request a quote.",
    },
    fine: {
      title: "Probably fine for now",
      body: "Nothing you described points to a clog right now. Keep an eye on your gutters during the next good rain, and plan a cleaning before the rainy season.",
    },
  },
} as const;

export type HealthAnswers = Record<string, boolean | undefined>;

export function healthResult(answers: HealthAnswers): "due" | "fine" {
  const yes = healthCheck.questions.filter((q) => answers[q.id] === true);
  if (yes.some((q) => q.strong) || yes.length >= 2) return "due";
  return "fine";
}
