/**
 * Wedding Drinks Calculator — catering STOCK estimates.
 *
 * These numbers estimate how much stock to have available for an event.
 * They are not recommendations for how much any individual should drink.
 * Every assumption is editable by the visitor and explained on the page.
 */
import { z } from "zod";
import { round, roundMoney } from "./math";

export const beverageKeys = ["wine", "beer", "spirits", "sparkling", "softDrinks", "water"] as const;
export type BeverageKey = (typeof beverageKeys)[number];

export const drinksInputSchema = z
  .object({
    adults: z.number().int().min(0).max(5000),
    children: z.number().int().min(0).max(5000),
    alcoholDrinkers: z.number().int().min(0).max(5000),
    durationHours: z.number().finite().min(0.5).max(16),
    /** Relative preference shares for alcoholic drinks (normalised to 100%). */
    shares: z.object({
      wine: z.number().min(0).max(100),
      beer: z.number().min(0).max(100),
      spirits: z.number().min(0).max(100),
    }),
    sparklingToast: z.boolean(),
    assumptions: z.object({
      alcoholicServingsFirstHour: z.number().min(0).max(5),
      alcoholicServingsPerExtraHour: z.number().min(0).max(5),
      softServingsPerHour: z.number().min(0).max(5),
      waterLitresPerGuestPerHour: z.number().min(0).max(2),
      wineServingMl: z.number().min(50).max(500),
      beerServingMl: z.number().min(100).max(1000),
      spiritServingMl: z.number().min(10).max(200),
      sparklingServingMl: z.number().min(50).max(300),
      softServingMl: z.number().min(100).max(500),
      mixerMlPerSpirit: z.number().min(0).max(400),
    }),
    bottleSizesMl: z.object({
      wine: z.number().min(100).max(5000),
      beer: z.number().min(100).max(5000),
      spirits: z.number().min(100).max(5000),
      sparkling: z.number().min(100).max(5000),
      softDrinks: z.number().min(100).max(5000),
      water: z.number().min(100).max(10000),
    }),
    caseSizes: z.object({
      wine: z.number().int().min(1).max(48),
      beer: z.number().int().min(1).max(48),
      spirits: z.number().int().min(1).max(48),
      sparkling: z.number().int().min(1).max(48),
      softDrinks: z.number().int().min(1).max(48),
      water: z.number().int().min(1).max(48),
    }),
    contingencyPercent: z.number().min(0).max(100),
    /** Optional price per bottle, in the selected currency. */
    pricesPerBottle: z
      .object({
        wine: z.number().min(0).optional(),
        beer: z.number().min(0).optional(),
        spirits: z.number().min(0).optional(),
        sparkling: z.number().min(0).optional(),
        softDrinks: z.number().min(0).optional(),
        water: z.number().min(0).optional(),
      })
      .partial(),
  })
  .refine((v) => v.alcoholDrinkers <= v.adults, {
    path: ["alcoholDrinkers"],
    message: "drinkersExceedAdults",
  })
  .refine((v) => v.adults + v.children > 0, { path: ["adults"], message: "guestsRequired" });
export type DrinksInput = z.infer<typeof drinksInputSchema>;

export const defaultDrinksAssumptions: Pick<
  DrinksInput,
  "assumptions" | "bottleSizesMl" | "caseSizes" | "contingencyPercent" | "shares"
> = {
  shares: { wine: 50, beer: 30, spirits: 20 },
  assumptions: {
    alcoholicServingsFirstHour: 2,
    alcoholicServingsPerExtraHour: 1,
    softServingsPerHour: 1,
    waterLitresPerGuestPerHour: 0.25,
    wineServingMl: 150,
    beerServingMl: 330,
    spiritServingMl: 40,
    sparklingServingMl: 125,
    softServingMl: 250,
    mixerMlPerSpirit: 150,
  },
  bottleSizesMl: { wine: 750, beer: 330, spirits: 700, sparkling: 750, softDrinks: 1500, water: 1500 },
  caseSizes: { wine: 6, beer: 24, spirits: 6, sparkling: 6, softDrinks: 6, water: 6 },
  contingencyPercent: 10,
};

export interface BeverageLine {
  key: BeverageKey;
  servings: number;
  litres: number;
  bottles: number;
  cases: number;
  cost?: number;
}

export interface DrinksResult {
  lines: BeverageLine[];
  totalAlcoholicServings: number;
  nonDrinkingGuests: number;
  estimatedCost?: number;
}

export function calculateDrinks(input: DrinksInput): DrinksResult {
  const a = input.assumptions;
  const hours = input.durationHours;
  const factor = 1 + input.contingencyPercent / 100;

  const shareTotal = input.shares.wine + input.shares.beer + input.shares.spirits;
  const share = (k: "wine" | "beer" | "spirits") => (shareTotal > 0 ? input.shares[k] / shareTotal : 0);

  const servingsPerDrinker =
    a.alcoholicServingsFirstHour + Math.max(0, hours - 1) * a.alcoholicServingsPerExtraHour;
  const totalAlcoholicServings = input.alcoholDrinkers * servingsPerDrinker;

  const nonDrinkingGuests = input.adults - input.alcoholDrinkers + input.children;
  const spiritServings = totalAlcoholicServings * share("spirits");

  const volumes: Record<BeverageKey, { servings: number; ml: number }> = {
    wine: { servings: totalAlcoholicServings * share("wine"), ml: 0 },
    beer: { servings: totalAlcoholicServings * share("beer"), ml: 0 },
    spirits: { servings: spiritServings, ml: 0 },
    sparkling: { servings: input.sparklingToast ? input.alcoholDrinkers : 0, ml: 0 },
    softDrinks: { servings: nonDrinkingGuests * a.softServingsPerHour * hours, ml: 0 },
    water: { servings: 0, ml: 0 },
  };
  volumes.wine.ml = volumes.wine.servings * a.wineServingMl;
  volumes.beer.ml = volumes.beer.servings * a.beerServingMl;
  volumes.spirits.ml = volumes.spirits.servings * a.spiritServingMl;
  volumes.sparkling.ml = volumes.sparkling.servings * a.sparklingServingMl;
  // Soft drinks also cover mixers for spirits.
  volumes.softDrinks.ml = volumes.softDrinks.servings * a.softServingMl + spiritServings * a.mixerMlPerSpirit;
  volumes.water.ml = (input.adults + input.children) * a.waterLitresPerGuestPerHour * hours * 1000;
  volumes.water.servings = volumes.water.ml / 250;

  let estimatedCost: number | undefined;
  const lines: BeverageLine[] = beverageKeys.map((key) => {
    const ml = volumes[key].ml * factor;
    const bottles = ml > 0 ? Math.ceil(round(ml / input.bottleSizesMl[key], 6)) : 0;
    const cases = bottles > 0 ? Math.ceil(bottles / input.caseSizes[key]) : 0;
    const price = input.pricesPerBottle[key];
    const line: BeverageLine = {
      key,
      servings: Math.ceil(round(volumes[key].servings * factor, 6)),
      litres: round(ml / 1000, 1),
      bottles,
      cases,
    };
    if (price !== undefined) {
      line.cost = roundMoney(bottles * price);
      estimatedCost = roundMoney((estimatedCost ?? 0) + line.cost);
    }
    return line;
  });

  return { lines, totalAlcoholicServings: round(totalAlcoholicServings, 1), nonDrinkingGuests, estimatedCost };
}
