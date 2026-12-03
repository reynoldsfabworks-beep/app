import { describe, expect, it } from "vitest";
import { business } from "@/content/business";
import { checkServiceArea, cityPageCities, confirmedCities, formatList, servedRegions } from "@/lib/cities";
import { withConfirmedCities } from "./fixtures";

describe("service area (current config)", () => {
  it("shows no unconfirmed city anywhere", () => {
    expect(business.cities.every((c) => !c.confirmed)).toBe(true);
    expect(confirmedCities()).toEqual([]);
    expect(cityPageCities()).toEqual([]);
    expect(servedRegions()).toEqual([]);
  });

  it("never claims to serve an area until cities are confirmed", () => {
    expect(checkServiceArea("94536").status).toBe("unknown");
    expect(checkServiceArea("123 Main St, Fremont, CA").status).toBe("unknown");
  });
});

describe("service area (with confirmed cities)", () => {
  const b = withConfirmedCities();

  it("matches a confirmed ZIP, including ZIP+4", () => {
    const r = checkServiceArea("94538-1234", b);
    expect(r.status).toBe("served");
    if (r.status === "served") expect(r.city.name).toBe("Fremont");
  });

  it("matches a confirmed city name in an address", () => {
    const r = checkServiceArea("12 Oak Ave, Fremont CA", b);
    expect(r.status).toBe("served");
  });

  it("does not match a city name inside another word", () => {
    expect(checkServiceArea("Fremontville Road", b).status).toBe("unknown");
  });

  it("returns unknown (never no) for unconfirmed or unlisted places", () => {
    expect(checkServiceArea("94102", b).status).toBe("unknown");
    expect(checkServiceArea("Sacramento 95814", b).status).toBe("unknown");
  });

  it("flags too-short input", () => {
    expect(checkServiceArea("9", b).status).toBe("invalid");
  });

  it("only builds city pages with enough local notes", () => {
    expect(confirmedCities(b).map((c) => c.slug)).toEqual(["newark", "fremont"]);
    expect(cityPageCities(b).map((c) => c.slug)).toEqual(["fremont"]);
    expect(servedRegions(b)).toEqual(["East Bay"]);
  });
});

describe("formatList", () => {
  it("joins naturally", () => {
    expect(formatList([])).toBe("");
    expect(formatList(["A"])).toBe("A");
    expect(formatList(["A", "B"])).toBe("A and B");
    expect(formatList(["A", "B", "C"])).toBe("A, B and C");
  });
});
