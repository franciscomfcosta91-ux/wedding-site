import { describe, expect, it } from "vitest";
import {
  budgetInputSchema,
  calculateBudget,
  styleTemplates,
  templateCategories,
  weddingStyles,
  amountToPercent,
} from "./budget";
import { calculateCostPerGuest, costPerGuestInputSchema, type CostPerGuestInput } from "./cost-per-guest";
import { calculateDrinks, defaultDrinksAssumptions, drinksInputSchema, type DrinksInput } from "./drinks";
import { calculateGift } from "./gift";
import { generateChecklist, taskTemplates } from "./checklist";
import { detectIssues, formatTime, generateTimeline, parseTime, resolveDesiredEnd, timelineEnd } from "./timeline";
import { escapeCsvCell, toCsv } from "./csv";

describe("budget", () => {
  it("every editorial template sums to exactly 100%", () => {
    for (const style of weddingStyles) {
      const total = Object.values(styleTemplates[style]).reduce((a, b) => a + (b ?? 0), 0);
      expect(total, style).toBe(100);
    }
  });

  it("splits contingency, fixed and variable costs and cost per guest", () => {
    const input = budgetInputSchema.parse({
      totalBudget: 20000,
      guests: 100,
      currency: "EUR",
      market: "pt",
      style: "classic",
      contingencyPercent: 10,
      categories: templateCategories("classic"),
    });
    const r = calculateBudget(input);
    expect(r.contingency).toBe(2000);
    expect(r.allocatable).toBe(18000);
    expect(r.allocated).toBe(18000);
    expect(r.remaining).toBe(0);
    expect(r.fixedTotal + r.variableTotal).toBeCloseTo(18000, 2);
    expect(r.costPerGuest).toBe(200);
    expect(r.lines.find((l) => l.key === "catering")?.amount).toBe(5400);
  });

  it("reports unallocated and over-allocated money", () => {
    const base = { totalBudget: 10000, guests: 50, currency: "EUR" as const, market: "pt" as const, style: "intimate" as const, contingencyPercent: 0 };
    const under = calculateBudget({ ...base, categories: [{ key: "venue", percent: 40, costType: "fixed" }] });
    expect(under.remaining).toBe(6000);
    const over = calculateBudget({ ...base, categories: [{ key: "venue", percent: 120, costType: "fixed" }] });
    expect(over.remaining).toBe(-2000);
  });

  it("rejects zero guests and negative budgets", () => {
    expect(budgetInputSchema.safeParse({ totalBudget: -1, guests: 0, currency: "EUR", market: "pt", style: "classic", contingencyPercent: 5, categories: [] }).success).toBe(false);
  });

  it("converts amounts to percentages", () => {
    expect(amountToPercent(2500, 10000)).toBe(25);
    expect(amountToPercent(100, 0)).toBe(0);
  });
});

describe("cost per guest", () => {
  const base: CostPerGuestInput = {
    adults: 80, children: 20, adultMenuPrice: 70, childMenuPrice: 30,
    venueCost: 2000, entertainmentCost: 1000, decorationCost: 500, photographyCost: 1500, additionalCost: 0,
    serviceChargePercent: 0, taxMode: "included", taxPercent: 23,
  };

  it("separates variable and fixed costs without double-counting tax", () => {
    const r = calculateCostPerGuest(base);
    expect(r.variableCosts).toBe(6200);
    expect(r.fixedCosts).toBe(5000);
    expect(r.tax).toBe(0);
    expect(r.total).toBe(11200);
    expect(r.costPerGuest).toBe(112);
    expect(r.variablePerGuest + r.fixedPerGuest).toBeCloseTo(r.costPerGuest, 1);
  });

  it("adds tax once on the subtotal and service charge only on menus", () => {
    const r = calculateCostPerGuest({ ...base, taxMode: "add", taxPercent: 10, serviceChargePercent: 10 });
    expect(r.serviceCharge).toBe(620);
    expect(r.subtotal).toBe(11820);
    expect(r.tax).toBe(1182);
    expect(r.total).toBe(13002);
    expect(r.variablePerGuest + r.fixedPerGuest).toBeCloseTo(r.costPerGuest, 1);
  });

  it("requires at least one guest", () => {
    expect(costPerGuestInputSchema.safeParse({ ...base, adults: 0, children: 0 }).success).toBe(false);
  });
});

describe("drinks", () => {
  const input: DrinksInput = {
    adults: 100, children: 10, alcoholDrinkers: 80, durationHours: 6, sparklingToast: true,
    pricesPerBottle: { wine: 8 },
    ...defaultDrinksAssumptions,
    contingencyPercent: 0,
  };

  it("computes servings, bottles and cases", () => {
    const r = calculateDrinks(input);
    // 80 drinkers × (2 + 5×1) = 560 alcoholic servings
    expect(r.totalAlcoholicServings).toBe(560);
    const wine = r.lines.find((l) => l.key === "wine")!;
    expect(wine.servings).toBe(280);
    // 280 × 150 ml = 42 L → 56 bottles of 750 ml → 10 cases of 6
    expect(wine.bottles).toBe(56);
    expect(wine.cases).toBe(10);
    expect(wine.cost).toBe(448);
    expect(r.estimatedCost).toBe(448);
    const sparkling = r.lines.find((l) => l.key === "sparkling")!;
    expect(sparkling.servings).toBe(80);
    expect(sparkling.bottles).toBe(14);
    expect(r.nonDrinkingGuests).toBe(30);
  });

  it("applies contingency", () => {
    const r = calculateDrinks({ ...input, contingencyPercent: 10 });
    expect(r.lines.find((l) => l.key === "wine")!.bottles).toBe(62); // 46.2 L / 0.75
  });

  it("rejects more drinkers than adults", () => {
    expect(drinksInputSchema.safeParse({ ...input, alcoholDrinkers: 101 }).success).toBe(false);
  });

  it("handles no alcohol at all", () => {
    const r = calculateDrinks({ ...input, alcoholDrinkers: 0 });
    expect(r.lines.find((l) => l.key === "wine")!.bottles).toBe(0);
    expect(r.lines.find((l) => l.key === "water")!.bottles).toBeGreaterThan(0);
  });
});

describe("gift", () => {
  it("returns the reference range for one attendee", () => {
    const r = calculateGift({ context: "pt", relationship: "friend", attendees: 1 });
    expect(r).toMatchObject({ low: 60, high: 100, limitedByBudget: false });
  });

  it("scales for additional attendees and respects the personal budget", () => {
    const r = calculateGift({ context: "pt", relationship: "friend", attendees: 2, personalBudget: 150 });
    expect(r.low).toBe(110); // 60 × 1.8 = 108 → 110
    expect(r.high).toBe(150);
    expect(r.limitedByBudget).toBe(true);
  });

  it("flags budgets below the reference range", () => {
    const r = calculateGift({ context: "uk", relationship: "closeFamily", attendees: 1, personalBudget: 40 });
    expect(r.budgetBelowReference).toBe(true);
    expect(r.high).toBe(40);
  });

  it("reduces the range when travel costs are high, but not below half", () => {
    const r = calculateGift({ context: "pt", relationship: "friend", attendees: 1, travelCosts: 1000 });
    expect(r.travelAdjustment).toBe(30);
    expect(r.low).toBe(30);
    expect(r.high).toBe(70);
  });
});

describe("checklist", () => {
  const today = new Date(Date.UTC(2026, 0, 1));

  it("rejects past dates", () => {
    const r = generateChecklist({ weddingDate: "2025-12-31", weddingType: "civil", guestSize: "small", progress: "starting" }, "pt", today);
    expect(r).toEqual({ ok: false, error: "dateInPast" });
  });

  it("puts overdue tasks into a catch-up group for short engagements", () => {
    const r = generateChecklist({ weddingDate: "2026-04-01", weddingType: "civil", guestSize: "large", progress: "starting" }, "en", today);
    if (!r.ok) throw new Error("expected ok");
    expect(r.groups[0].key).toBe("catchUp");
    const ids = r.groups.flatMap((g) => g.tasks.map((t) => t.id));
    // No task is silently dropped.
    const expected = taskTemplates.filter((t) => !t.onlyFor || t.onlyFor.includes("civil")).length;
    expect(ids.length).toBe(expected);
    expect(r.groups[0].tasks.some((t) => t.id === "venue")).toBe(true);
  });

  it("filters by wedding type and guest size and pre-completes by progress", () => {
    const r = generateChecklist({ weddingDate: "2027-06-01", weddingType: "destination", guestSize: "small", progress: "venueBooked" }, "pt", today);
    if (!r.ok) throw new Error("expected ok");
    const tasks = r.groups.flatMap((g) => g.tasks);
    expect(tasks.some((t) => t.id === "destination-legal")).toBe(true);
    expect(tasks.some((t) => t.id === "civil-process")).toBe(false);
    expect(tasks.some((t) => t.id === "planner")).toBe(false);
    expect(tasks.find((t) => t.id === "venue")?.done).toBe(true);
    expect(tasks.find((t) => t.id === "catering")?.done).toBe(false);
  });

  it("handles a wedding today", () => {
    const r = generateChecklist({ weddingDate: "2026-01-01", weddingType: "civil", guestSize: "small", progress: "starting" }, "pt", today);
    expect(r.ok).toBe(true);
  });
});

describe("timeline", () => {
  const input = {
    ceremonyStart: "16:00", ceremonyDuration: 45, travelDuration: 30, photoDuration: 60,
    cocktailDuration: 90, mealDuration: 150,
    entertainment: [{ label: "First dance", duration: 15 }, { label: "Party", duration: 180 }],
    desiredEnd: "01:00",
  };

  it("parses and formats times, including after midnight", () => {
    expect(parseTime("16:30")).toBe(990);
    expect(formatTime(1500)).toBe("01:00");
  });

  it("builds a sequential schedule with parallel photos", () => {
    const items = generateTimeline(input);
    expect(items.map((i) => i.id)).toEqual(["ceremony", "travel", "photos", "cocktail", "meal", "entertainment-0", "entertainment-1"]);
    expect(formatTime(items.find((i) => i.id === "meal")!.start)).toBe("18:45");
    expect(formatTime(timelineEnd(items))).toBe("00:30");
    expect(detectIssues(items, resolveDesiredEnd(input.ceremonyStart, input.desiredEnd))).toEqual([]);
  });

  it("detects a finish later than desired", () => {
    const items = generateTimeline({ ...input, desiredEnd: "23:00" });
    const issues = detectIssues(items, resolveDesiredEnd(input.ceremonyStart, "23:00"));
    expect(issues).toContainEqual({ type: "exceedsEnd", minutes: 90 });
  });

  it("detects overlaps after manual edits and photos longer than cocktail", () => {
    const items = generateTimeline({ ...input, photoDuration: 120 });
    items.find((i) => i.id === "meal")!.start -= 20;
    const types = detectIssues(items).map((i) => i.type);
    expect(types).toContain("overlap");
    expect(types).toContain("photosLongerThanCocktail");
  });
});

describe("csv", () => {
  it("escapes quotes, separators and formula injection", () => {
    expect(escapeCsvCell('a "b", c')).toBe('"a ""b"", c"');
    expect(escapeCsvCell("=SUM(A1)")).toBe("'=SUM(A1)");
    expect(escapeCsvCell(12.5)).toBe("12.5");
    expect(toCsv([["a", 1]]).startsWith("﻿")).toBe(true);
  });
});
