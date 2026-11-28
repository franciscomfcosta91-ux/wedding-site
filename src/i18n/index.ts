import type { Lang } from "./config";
import { langMeta } from "./config";
import { en } from "./dictionaries/en";
import { pt, type Dictionary } from "./dictionaries/pt";

const dictionaries: Record<Lang, Dictionary> = { pt, en };

export function getDictionary(lang: Lang): Dictionary {
  return dictionaries[lang];
}

/** Replace `{name}` placeholders. */
export function interpolate(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? `{${key}}`));
}

export function formatCurrency(lang: Lang, value: number, currency: string, fractionDigits = 0): string {
  return new Intl.NumberFormat(langMeta[lang].intlLocale, {
    style: "currency",
    currency,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}

export function formatNumber(lang: Lang, value: number, maximumFractionDigits = 1): string {
  return new Intl.NumberFormat(langMeta[lang].intlLocale, { maximumFractionDigits }).format(value);
}

export function formatDate(lang: Lang, iso: string | Date): string {
  const date = typeof iso === "string" ? new Date(iso) : iso;
  return new Intl.DateTimeFormat(langMeta[lang].intlLocale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Lisbon",
  }).format(date);
}

export type { Dictionary };
