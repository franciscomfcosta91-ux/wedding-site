import { getSiteSettings } from "@/lib/settings/get";
import { adsAllowedOn, type AdPlacement } from "@/lib/settings/schema";
import type { Lang } from "@/i18n/config";
import type { AdContext } from "./ThirdPartyScripts";
import { AdUnit } from "./AdUnit";

const LABEL = { pt: "Publicidade", en: "Advertisement" } as const;

/** Renders a manual ad placement only when enabled, configured and allowed for this page. */
export async function AdSlot({ placement, ad, lang, className }: { placement: AdPlacement; ad: AdContext | null; lang: Lang; className?: string }) {
  if (!ad) return null;
  const s = await getSiteSettings();
  const slot = s.ads.slots[placement];
  if (!adsAllowedOn(s, ad) || !s.ads.placements[placement] || !slot) return null;
  return (
    <div className={className}>
      <AdUnit client={s.ads.publisherId} slot={slot} label={LABEL[lang]} minHeight={placement === "sidebar" ? 600 : 280} />
    </div>
  );
}
