import type { Metadata } from "next";
import "../globals.css";
import { displayFont, sansFont } from "../fonts";
import { siteConfig } from "@/config/site";
import { siteSettings } from "@/config/settings";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  icons: { icon: siteConfig.favicon },
  verification: { google: siteSettings.verification.google || undefined },
};

/** Root layout for the language-neutral entry point "/". */
export default function RootEntryLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-PT" className={`${displayFont.variable} ${sansFont.variable}`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
