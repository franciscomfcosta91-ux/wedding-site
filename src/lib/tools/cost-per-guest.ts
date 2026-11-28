/**
 * Wedding Cost Per Guest Calculator — pure calculation logic.
 *
 * Variable costs = menus (scale with guests). Fixed costs = everything else.
 * Service charge applies to menus only. Tax is either already included in the
 * prices typed (no extra amount) or added once on the subtotal — never both,
 * which avoids double-counting.
 */
import { z } from "zod";
import { roundMoney } from "./math";

const money = z.number().finite().min(0).max(10_000_000);

export const costPerGuestInputSchema = z
  .object({
    adults: z.number().int().min(0).max(5000),
    children: z.number().int().min(0).max(5000),
    adultMenuPrice: money,
    childMenuPrice: money,
    venueCost: money,
    entertainmentCost: money,
    decorationCost: money,
    photographyCost: money,
    additionalCost: money,
    serviceChargePercent: z.number().finite().min(0).max(50),
    taxMode: z.enum(["included", "add"]),
    taxPercent: z.number().finite().min(0).max(50),
  })
  .refine((v) => v.adults + v.children > 0, { path: ["adults"], message: "guestsRequired" });
export type CostPerGuestInput = z.infer<typeof costPerGuestInputSchema>;

export interface CostPerGuestResult {
  guests: number;
  adultMenusTotal: number;
  childMenusTotal: number;
  variableCosts: number;
  fixedCosts: number;
  serviceCharge: number;
  subtotal: number;
  tax: number;
  total: number;
  costPerGuest: number;
  variablePerGuest: number;
  fixedPerGuest: number;
}

export function calculateCostPerGuest(input: CostPerGuestInput): CostPerGuestResult {
  const guests = input.adults + input.children;
  const adultMenusTotal = roundMoney(input.adults * input.adultMenuPrice);
  const childMenusTotal = roundMoney(input.children * input.childMenuPrice);
  const variableCosts = roundMoney(adultMenusTotal + childMenusTotal);
  const fixedCosts = roundMoney(
    input.venueCost +
      input.entertainmentCost +
      input.decorationCost +
      input.photographyCost +
      input.additionalCost,
  );
  const serviceCharge = roundMoney((variableCosts * input.serviceChargePercent) / 100);
  const subtotal = roundMoney(variableCosts + fixedCosts + serviceCharge);
  const tax = input.taxMode === "add" ? roundMoney((subtotal * input.taxPercent) / 100) : 0;
  const total = roundMoney(subtotal + tax);
  const taxFactor = input.taxMode === "add" ? 1 + input.taxPercent / 100 : 1;

  return {
    guests,
    adultMenusTotal,
    childMenusTotal,
    variableCosts,
    fixedCosts,
    serviceCharge,
    subtotal,
    tax,
    total,
    costPerGuest: roundMoney(total / guests),
    variablePerGuest: roundMoney(((variableCosts + serviceCharge) * taxFactor) / guests),
    fixedPerGuest: roundMoney((fixedCosts * taxFactor) / guests),
  };
}
