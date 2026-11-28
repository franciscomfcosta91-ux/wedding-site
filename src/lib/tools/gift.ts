/**
 * Wedding Gift Amount Calculator.
 *
 * Produces an INDICATIVE range. Guests are never obliged to give money, and
 * nothing here implies a guest should "cover the cost" of their meal.
 *
 * EDITORIAL REVIEW REQUIRED: the reference ranges below are editorial starting
 * points chosen by the publisher, not survey data or verified averages. The
 * owner must review them before launch and the page must describe them as
 * illustrative.
 */
import { z } from "zod";
import { roundMoney } from "./math";

export const giftContexts = ["pt", "uk", "us", "other"] as const;
export type GiftContext = (typeof giftContexts)[number];

export const relationships = [
  "closeFamily",
  "family",
  "closeFriend",
  "friend",
  "colleague",
  "acquaintance",
] as const;
export type Relationship = (typeof relationships)[number];

type Range = { low: number; high: number };

export const contextCurrency: Record<Exclude<GiftContext, "other">, "EUR" | "GBP" | "USD"> = {
  pt: "EUR",
  uk: "GBP",
  us: "USD",
};

/** Illustrative per-attendee reference ranges (editorial, to be reviewed). */
export const referenceRanges: Record<Exclude<GiftContext, "other">, Record<Relationship, Range>> = {
  pt: {
    closeFamily: { low: 150, high: 300 },
    family: { low: 100, high: 200 },
    closeFriend: { low: 100, high: 150 },
    friend: { low: 60, high: 100 },
    colleague: { low: 40, high: 70 },
    acquaintance: { low: 30, high: 50 },
  },
  uk: {
    closeFamily: { low: 100, high: 250 },
    family: { low: 75, high: 150 },
    closeFriend: { low: 50, high: 100 },
    friend: { low: 40, high: 75 },
    colleague: { low: 25, high: 50 },
    acquaintance: { low: 20, high: 40 },
  },
  us: {
    closeFamily: { low: 150, high: 300 },
    family: { low: 100, high: 200 },
    closeFriend: { low: 100, high: 150 },
    friend: { low: 75, high: 125 },
    colleague: { low: 50, high: 100 },
    acquaintance: { low: 50, high: 75 },
  },
};

export const giftInputSchema = z.object({
  context: z.enum(giftContexts),
  relationship: z.enum(relationships),
  attendees: z.number().int().min(1).max(20),
  /** The most the visitor is comfortable spending. Optional. */
  personalBudget: z.number().finite().min(0).max(1_000_000).optional(),
  /** Travel and accommodation the visitor pays to attend. Optional. */
  travelCosts: z.number().finite().min(0).max(1_000_000).optional(),
});
export type GiftInput = z.infer<typeof giftInputSchema>;

export interface GiftResult {
  low: number;
  high: number;
  /** True when the range had to be lowered to respect the personal budget. */
  limitedByBudget: boolean;
  /** True when the personal budget is below the reference range. */
  budgetBelowReference: boolean;
  travelAdjustment: number;
  /** "reference" when based on context ranges, "budget" for the generic context. */
  basis: "reference" | "budget";
}

/** Each additional attendee adds 80% of a single attendee range (illustrative). */
export const ADDITIONAL_ATTENDEE_FACTOR = 0.8;
/** Travel costs may reduce the range by up to 50% of those costs, and never below half the range. */
export const TRAVEL_OFFSET_SHARE = 0.5;

function roundToFive(value: number): number {
  return Math.max(0, Math.round(value / 5) * 5);
}

export function calculateGift(input: GiftInput): GiftResult {
  if (input.context === "other") {
    const budget = input.personalBudget ?? 0;
    return {
      low: roundToFive(budget * 0.5),
      high: roundToFive(budget),
      limitedByBudget: false,
      budgetBelowReference: false,
      travelAdjustment: 0,
      basis: "budget",
    };
  }

  const base = referenceRanges[input.context][input.relationship];
  const multiplier = 1 + (input.attendees - 1) * ADDITIONAL_ATTENDEE_FACTOR;
  let low = base.low * multiplier;
  let high = base.high * multiplier;

  const travel = input.travelCosts ?? 0;
  const travelAdjustment = roundMoney(Math.min(travel * TRAVEL_OFFSET_SHARE, low * 0.5));
  low -= travelAdjustment;
  high -= travelAdjustment;

  let limitedByBudget = false;
  let budgetBelowReference = false;
  if (input.personalBudget !== undefined) {
    if (input.personalBudget < low) {
      budgetBelowReference = true;
      limitedByBudget = true;
      high = input.personalBudget;
      low = Math.min(low, input.personalBudget * 0.5);
    } else if (input.personalBudget < high) {
      limitedByBudget = true;
      high = input.personalBudget;
    }
  }

  return {
    low: roundToFive(Math.min(low, high)),
    high: roundToFive(high),
    limitedByBudget,
    budgetBelowReference,
    travelAdjustment,
    basis: "reference",
  };
}
