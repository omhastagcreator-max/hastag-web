import { describe, expect, it } from "vitest";
import { monthlyOffer, percentOff } from "@/lib/monthlyOffer";
import { ALL_PLANS, SERVICE_PAGES, getPlan } from "@/data/servicePages";

describe("monthly offer", () => {
  it("counts days, not hours, to the end of the month in India time", () => {
    expect(monthlyOffer(new Date("2026-12-28T15:54:00Z"))).toEqual({ month: "December", daysLeft: 3, label: "in 3 days" });
    expect(monthlyOffer(new Date("2026-12-30T06:00:00Z")).label).toBe("in 1 day");
    expect(monthlyOffer(new Date("2026-12-31T18:29:00Z")).label).toBe("today");
    // 00:00 on 1 January in India
    expect(monthlyOffer(new Date("2026-12-31T18:30:00Z"))).toEqual({ month: "January", daysLeft: 30, label: "in 30 days" });
    expect(monthlyOffer(new Date("2028-02-01T06:00:00Z")).daysLeft).toBe(28);
  });

  it("never overstates a discount", () => {
    expect(percentOff(107794, 126965)).toBe(15);
    for (const p of ALL_PLANS) if (p.was && p.price) expect(p.was).toBeGreaterThan(p.price);
  });

  it("every page opens on a plan that exists", () => {
    expect(new Set(ALL_PLANS.map((p) => p.id)).size).toBe(ALL_PLANS.length);
    for (const s of SERVICE_PAGES) for (const id of [s.defaultPlan, s.fromPlan]) expect(getPlan(id), id).toBeDefined();
  });
});
