import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { displayFont, sansFont } from "../fonts";
import { siteConfig } from "@/config/site";
import { isLang, langMeta, langs } from "@/i18n/config";
import { getSiteSettings } from "@/config/settings";
import { PUBLISHER_ID } from "@/lib/settings/schema";

export const dynamicParams = false;

export function generateStaticParams() {
  return langs.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  themeColor: "#faf8f3",
};

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const settings = await getSiteSettings();
  const other: Record<string, string> = {};
  if (settings.verification.bing) other["msvalidate.01"] = settings.verification.bing;
  if (settings.verification.pinterest) other["p:domain_verify"] = settings.verification.pinterest;
  if (PUBLISHER_ID.test(settings.ads.publisherId)) other["google-adsense-account"] = `ca-${settings.ads.publisherId}`;
  return {
    metadataBase: new URL(siteConfig.siteUrl),
    title: { default: siteConfig.brandName, template: `%s · ${siteConfig.brandName}` },
    description: siteConfig.editorialDescription[lang],
    applicationName: siteConfig.brandName,
    icons: { icon: siteConfig.favicon },
    verification: {
      google: settings.verification.google || undefined,
      other: Object.keys(other).length ? other : undefined,
    },
    formatDetection: { telephone: false },
  };
}

export default async function LangLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html lang={langMeta[lang].htmlLang} className={`${displayFont.variable} ${sansFont.variable}`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
