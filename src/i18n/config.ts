/**
 * Language configuration.
 *
 * `Lang` is the URL segment (/pt/, /en/). Each language maps to a BCP 47
 * tag used for the HTML `lang` attribute, hreflang and Intl formatting.
 */
export const langs = ["pt", "en"] as const;
export type Lang = (typeof langs)[number];

export const defaultLang: Lang = "pt";

export const langMeta: Record<
  Lang,
  { htmlLang: string; hreflang: string; intlLocale: string; label: string; ogLocale: string }
> = {
  pt: { htmlLang: "pt-PT", hreflang: "pt-PT", intlLocale: "pt-PT", label: "Português", ogLocale: "pt_PT" },
  en: { htmlLang: "en", hreflang: "en", intlLocale: "en-GB", label: "English", ogLocale: "en_GB" },
};

export function isLang(value: string): value is Lang {
  return (langs as readonly string[]).includes(value);
}

export function otherLangs(lang: Lang): Lang[] {
  return langs.filter((l) => l !== lang);
}
