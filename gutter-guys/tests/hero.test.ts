import { describe, expect, it } from "vitest";
import { fromPrice, getOffer } from "@/lib/jobPrice";
import { startingPriceFor } from "@/lib/startingPrice";
import { heroChoices, heroPrices } from "@/lib/heroChoices";
import {
  homeNoteFor,
  homeNotes,
  homeSeasons,
  jobChipLabels,
} from "@/content/seasonal";
import { enabledServices } from "@config/services";

describe("home page job picker", () => {
  it.each(homeSeasons.map((s) => [s.id, s] as const))(
    "%s: the season's job first, three jobs, then Something else",
    (_, season) => {
      const choices = heroChoices(season);
      expect(choices).toHaveLength(4);
      expect(choices[0].offer).toBe(season.offer);
      expect(choices.at(-1)).toEqual({ label: "Something else", service: "" });
      for (const c of choices.slice(0, -1)) {
        const offer = getOffer(c.offer ?? "");
        expect(offer, c.label).toBeDefined();
        expect(offer?.service).toBe(c.service);
        expect(c.label).toBe(jobChipLabels[c.service]);
      }
      expect(new Set(choices.map((c) => c.label)).size).toBe(4);
    },
  );

  it("winter leads with gutters and windows", () => {
    const winter = homeSeasons.find((s) => s.id === "rainy")!;
    expect(heroChoices(winter).map((c) => c.label)).toEqual([
      "Gutters",
      "Windows",
      "Dryer vent",
      "Something else",
    ]);
  });

  it("November and December lead with gutters and holiday lights", () => {
    const holidays = homeSeasons.find((s) => s.id === "holidays")!;
    expect(holidays.months).toEqual([11, 12]);
    expect(heroChoices(holidays).map((c) => c.label)).toEqual([
      "Gutters",
      "Holiday lights",
      "Windows",
      "Something else",
    ]);
    expect(heroPrices(heroChoices(holidays))).toMatch(
      /^Gutter cleaning from \$\d+ and holiday light installation from \$\d+\.$/,
    );
  });

  it("holiday lights start at the hanging price, not the takedown", () => {
    expect(startingPriceFor("holiday-light-installation")).toBe(
      fromPrice(getOffer("holiday-light-hanging")!),
    );
  });

  it("the intro names two starting prices", () => {
    const winter = homeSeasons.find((s) => s.id === "rainy")!;
    expect(heroPrices(heroChoices(winter))).toMatch(
      /^Gutter cleaning from \$\d+ and window cleaning from \$\d+\.$/,
    );
  });
});

describe("seasonal home notes", () => {
  it("holiday lights show from November to January only", () => {
    expect(homeNoteFor(12)?.offer).toBe("holiday-light-hanging");
    expect(homeNoteFor(11)?.offer).toBe("holiday-light-hanging");
    expect(homeNoteFor(1)?.offer).toBe("holiday-light-takedown");
    for (const m of [2, 3, 6, 9, 10]) expect(homeNoteFor(m)).toBeUndefined();
  });

  it("each note's offer can be booked", () => {
    for (const n of homeNotes)
      if (n.offer) expect(getOffer(n.offer)).toBeDefined();
  });

  it("each note is about a service that is offered", () => {
    const slugs = enabledServices.map((s) => s.slug);
    for (const n of homeNotes) expect(slugs).toContain(n.service);
  });
});
