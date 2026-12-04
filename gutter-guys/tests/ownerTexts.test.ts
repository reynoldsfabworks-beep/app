import { describe, expect, it } from "vitest";
import { business } from "@config/business";
import {
  firstName,
  onMyWayText,
  reminderText,
  routeUrl,
  smsHref,
  telOf,
} from "@/lib/ownerTexts";

describe("owner texts", () => {
  it("uses the customer's first name", () => {
    expect(firstName("  Sam   Lee ")).toBe("Sam");
    expect(onMyWayText("Sam Lee")).toMatch(/^Hi Sam, /);
  });

  it("signs with the founder's first name and the business", () => {
    const owner = business.founder?.name.split(" ")[0];
    expect(onMyWayText("Sam")).toContain(
      owner ? `it's ${owner} from ${business.name}` : `it's ${business.name}`,
    );
  });

  it("reminder names the day, window, job and what to get ready", () => {
    const t = reminderText({
      name: "Sam Lee",
      day: "Sat, Dec 5",
      when: "6:30 to 8:30 am",
      job: "Gutter cleaning",
      prep: "Please unlock any side gates.",
    });
    expect(t).toContain("on Sat, Dec 5, arriving 6:30 to 8:30 am");
    expect(t).toContain("for your gutter cleaning.");
    expect(t).toContain("Please unlock any side gates.");
    expect(t).toMatch(/Reply here if anything changes\.$/);
  });

  it("reminder works without a prep line", () => {
    const t = reminderText({
      name: "Sam",
      day: "Mon, Dec 7",
      when: "1 to 3 pm",
      job: "quote visit",
    });
    expect(t).not.toContain("  ");
    expect(t).toContain("for your quote visit. Reply here");
  });

  it("sms links carry the number and the words", () => {
    expect(telOf("(510) 555-0100")).toBe("+15105550100");
    const href = smsHref("(510) 555-0100", "Hi & bye");
    expect(href).toBe("sms:+15105550100?&body=Hi%20%26%20bye");
  });

  it("route goes through each stop in order, ending at the last", () => {
    expect(routeUrl(["1 A St, Newark, CA"])).toBeNull();
    expect(routeUrl(["", " "])).toBeNull();
    const url = new URL(
      routeUrl([
        "1 A St, Newark, CA",
        "2 B St, Fremont, CA",
        "3 C St, Hayward, CA",
      ])!,
    );
    expect(url.hostname).toBe("www.google.com");
    expect(url.searchParams.get("destination")).toBe("3 C St, Hayward, CA");
    expect(url.searchParams.get("waypoints")).toBe(
      "1 A St, Newark, CA|2 B St, Fremont, CA",
    );
  });

  it("route covers the first 10 stops", () => {
    const stops = Array.from({ length: 12 }, (_, i) => `${i} Main St`);
    const url = new URL(routeUrl(stops)!);
    expect(url.searchParams.get("waypoints")?.split("|")).toHaveLength(9);
    expect(url.searchParams.get("destination")).toBe("9 Main St");
  });
});
