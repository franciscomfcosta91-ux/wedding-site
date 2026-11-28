/**
 * Wedding Budget Calculator — pure calculation logic.
 *
 * The starting allocations below are an EDITABLE PLANNING TEMPLATE written by
 * the editorial team. They are NOT verified industry averages and must never
 * be presented as such. The UI states this explicitly.
 */
import { z } from "zod";
import { roundMoney, sum } from "./math";

export const weddingStyles = ["classic", "intimate", "luxury", "destination"] as const;
export type WeddingStyle = (typeof weddingStyles)[number];

export const budgetMarkets = ["pt", "uk", "us", "other"] as const;
export type BudgetMarket = (typeof budgetMarkets)[number];

export type CostType = "fixed" | "variable";

export const budgetCategoryKeys = [
  "venue",
  "catering",
  "drinks",
  "photography",
  "video",
  "music",
  "flowersDecor",
  "attire",
  "beauty",
  "rings",
  "stationery",
  "cake",
  "transport",
  "ceremony",
  "favours",
  "planner",
  "other",
] as const;
export type BudgetCategoryKey = (typeof budgetCategoryKeys)[number];

/** Default cost behaviour: variable categories scale with the guest count. */
export const categoryCostType: Record<BudgetCategoryKey, CostType> = {
  venue: "fixed",
  catering: "variable",
  drinks: "variable",
  photography: "fixed",
  video: "fixed",
  music: "fixed",
  flowersDecor: "fixed",
  attire: "fixed",
  beauty: "fixed",
  rings: "fixed",
  stationery: "variable",
  cake: "variable",
  transport: "fixed",
  ceremony: "fixed",
  favours: "variable",
  planner: "fixed",
  other: "fixed",
};

type Template = Partial<Record<BudgetCategoryKey, number>>;

/**
 * Editorial starting templates (percent of the budget after contingency).
 * Each template sums to 100. Review with the owner before launch.
 */
export const styleTemplates: Record<WeddingStyle, Template> = {
  classic: {
    venue: 12, catering: 30, drinks: 7, photography: 9, video: 5, music: 6,
    flowersDecor: 8, attire: 7, beauty: 2, rings: 3, stationery: 2, cake: 2,
    transport: 2, ceremony: 1, favours: 1, other: 3,
  },
  intimate: {
    venue: 14, catering: 28, drinks: 7, photography: 12, video: 4, music: 4,
    flowersDecor: 8, attire: 9, beauty: 3, rings: 4, stationery: 1, cake: 2,
    transport: 1, ceremony: 1, other: 2,
  },
  luxury: {
    venue: 15, catering: 26, drinks: 8, photography: 9, video: 6, music: 7,
    flowersDecor: 11, attire: 6, beauty: 2, rings: 2, stationery: 2, cake: 1,
    transport: 1, ceremony: 1, planner: 2, other: 1,
  },
  destination: {
    venue: 13, catering: 27, drinks: 7, photography: 10, video: 5, music: 5,
    flowersDecor: 8, attire: 6, beauty: 2, rings: 3, stationery: 2, cake: 1,
    transport: 3, ceremony: 2, planner: 5, other: 1,
  },
};

export interface BudgetCategoryInput {
  key: BudgetCategoryKey;
  /** Percent of the allocatable budget (after contingency). */
  percent: number;
  costType: CostType;
}

export const budgetInputSchema = z.object({
  totalBudget: z.number().finite().positive().max(100_000_000),
  guests: z.number().int().positive().max(5000),
  currency: z.enum(["EUR", "GBP", "USD"]),
  market: z.enum(budgetMarkets),
  style: z.enum(weddingStyles),
  contingencyPercent: z.number().finite().min(0).max(50),
  categories: z
    .array(
      z.object({
        key: z.enum(budgetCategoryKeys),
        percent: z.number().finite().min(0).max(100),
        costType: z.enum(["fixed", "variable"]),
      }),
    )
    .min(1),
});
export type BudgetInput = z.infer<typeof budgetInputSchema>;

export interface BudgetLine {
  key: BudgetCategoryKey;
  percent: number;
  amount: number;
  costType: CostType;
  perGuest: number;
}

export interface BudgetResult {
  totalBudget: number;
  contingency: number;
  allocatable: number;
  lines: BudgetLine[];
  allocatedPercent: number;
  allocated: number;
  /** Positive = unallocated money left; negative = over-allocated. */
  remaining: number;
  fixedTotal: number;
  variableTotal: number;
  costPerGuest: number;
  variablePerGuest: number;
}

export function templateCategories(style: WeddingStyle): BudgetCategoryInput[] {
  const template = styleTemplates[style];
  return budgetCategoryKeys
    .filter((key) => (template[key] ?? 0) > 0)
    .map((key) => ({ key, percent: template[key] ?? 0, costType: categoryCostType[key] }));
}

export function calculateBudget(input: BudgetInput): BudgetResult {
  const { totalBudget, guests, contingencyPercent, categories } = input;
  const contingency = roundMoney((totalBudget * contingencyPercent) / 100);
  const allocatable = roundMoney(totalBudget - contingency);

  const lines: BudgetLine[] = categories.map((c) => {
    const amount = roundMoney((allocatable * c.percent) / 100);
    return {
      key: c.key,
      percent: c.percent,
      amount,
      costType: c.costType,
      perGuest: roundMoney(amount / guests),
    };
  });

  const allocated = roundMoney(sum(lines.map((l) => l.amount)));
  const fixedTotal = roundMoney(sum(lines.filter((l) => l.costType === "fixed").map((l) => l.amount)));
  const variableTotal = roundMoney(sum(lines.filter((l) => l.costType === "variable").map((l) => l.amount)));

  return {
    totalBudget,
    contingency,
    allocatable,
    lines,
    allocatedPercent: Math.round(sum(categories.map((c) => c.percent)) * 100) / 100,
    allocated,
    remaining: roundMoney(allocatable - allocated),
    // Cost per guest uses the planned spend (allocated + contingency reserve).
    costPerGuest: roundMoney((allocated + contingency) / guests),
    fixedTotal,
    variableTotal,
    variablePerGuest: roundMoney(variableTotal / guests),
  };
}

/** Convert an amount typed by the visitor into a percent of the allocatable budget. */
export function amountToPercent(amount: number, allocatable: number): number {
  if (allocatable <= 0 || !Number.isFinite(amount)) return 0;
  return Math.round(((amount / allocatable) * 100) * 100) / 100;
}
