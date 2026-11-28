import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { displayFont, sansFont } from "../fonts";
import { siteConfig } from "@/config/site";
import { isLang, langMeta, langs } from "@/i18n/config";

export function generateStaticParams() {
  return langs.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  themeColor: "#faf8f3",
};

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return {
    metadataBase: new URL(siteConfig.siteUrl),
    title: { default: siteConfig.brandName, template: `%s · ${siteConfig.brandName}` },
    description: siteConfig.editorialDescription[lang],
    applicationName: siteConfig.brandName,
    icons: { icon: siteConfig.favicon },
    verification: {
      google: siteConfig.verification.google,
      other: siteConfig.verification.bing ? { "msvalidate.01": siteConfig.verification.bing } : undefined,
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
