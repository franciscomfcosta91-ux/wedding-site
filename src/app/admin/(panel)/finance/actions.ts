"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/dal";

const month = z.string().regex(/^\d{4}-\d{2}$/, "Mês inválido").transform((m) => `${m}-01`);
const amount = (v: FormDataEntryValue | null) => (v === null || String(v).trim() === "" ? null : Number(String(v).replace(",", ".")));
const currency = z.enum(["EUR", "GBP", "USD"]);

export type FinanceState = { error?: string; ok?: boolean };

export async function addRevenue(_p: FinanceState, form: FormData): Promise<FinanceState> {
  const { supabase } = await requireAdmin();
  const parsed = z
    .object({
      period: month,
      source: z.enum(["adsense", "amazon", "booking", "gumroad", "other"]),
      gross: z.number().min(0).max(10_000_000),
      fees: z.number().min(0).max(10_000_000).nullable(),
      net: z.number().min(-10_000_000).max(10_000_000).nullable(),
      currency,
      notes: z.string().trim().max(500),
    })
    .safeParse({ period: form.get("period"), source: form.get("source"), gross: amount(form.get("gross")), fees: amount(form.get("fees")), net: amount(form.get("net")), currency: form.get("currency"), notes: String(form.get("notes") ?? "") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  const v = parsed.data;
  const { error } = await supabase.from("revenue_entries").insert({ period_month: v.period, source: v.source, gross: v.gross, fees: v.fees, net: v.net, currency: v.currency, notes: v.notes || null });
  if (error) return { error: "Não foi possível guardar." };
  revalidatePath("/admin/finance");
  return { ok: true };
}

export async function addCost(_p: FinanceState, form: FormData): Promise<FinanceState> {
  const { supabase } = await requireAdmin();
  const parsed = z
    .object({
      period: month,
      category: z.enum(["domain", "hosting", "database", "ai", "email", "media", "other"]),
      amount: z.number().min(0).max(10_000_000),
      currency,
      notes: z.string().trim().max(500),
    })
    .safeParse({ period: form.get("period"), category: form.get("category"), amount: amount(form.get("amount")), currency: form.get("currency"), notes: String(form.get("notes") ?? "") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  const v = parsed.data;
  const { error } = await supabase.from("cost_entries").insert({ period_month: v.period, category: v.category, amount: v.amount, currency: v.currency, notes: v.notes || null });
  if (error) return { error: "Não foi possível guardar." };
  revalidatePath("/admin/finance");
  return { ok: true };
}

export async function deleteEntry(table: "revenue_entries" | "cost_entries", id: string) {
  const { supabase } = await requireAdmin();
  if (table !== "revenue_entries" && table !== "cost_entries") return;
  await supabase.from(table).delete().eq("id", id);
  revalidatePath("/admin/finance");
}
