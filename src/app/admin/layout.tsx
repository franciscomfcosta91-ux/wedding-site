import type { Metadata } from "next";
import "../globals.css";
import { sansFont, displayFont } from "../fonts";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: { default: `Admin · ${siteConfig.brandName}`, template: `%s · Admin` },
  robots: { index: false, follow: false },
};

/** Separate root layout: the admin area shares no chrome with the public site. */
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-PT" className={`${displayFont.variable} ${sansFont.variable}`}>
      <body className="min-h-dvh bg-[#f4f2ee] text-charcoal">{children}</body>
    </html>
  );
}
