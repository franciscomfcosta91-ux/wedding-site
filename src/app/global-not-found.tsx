import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { displayFont, sansFont } from "./fonts";
import { getDictionary } from "@/i18n";

export const metadata: Metadata = {
  title: "404",
  robots: { index: false },
};

/** Rendered for URLs that match no route at all (multiple root layouts). */
export default function GlobalNotFound() {
  const pt = getDictionary("pt");
  const en = getDictionary("en");
  return (
    <html lang="pt-PT" className={`${displayFont.variable} ${sansFont.variable}`}>
      <body className="min-h-dvh">
        <main className="mx-auto max-w-content px-5 py-24 text-center">
          <p className="eyebrow">404</p>
          <h1 className="mt-4 text-display-lg">{pt.notFound.title}</h1>
          <p lang="en" className="mt-2 font-display text-2xl text-muted">{en.notFound.title}</p>
          <div className="mt-8 flex justify-center gap-3">
            <Link className="btn btn-primary" href="/pt">{pt.notFound.home}</Link>
            <Link className="btn btn-secondary" lang="en" href="/en">{en.notFound.home}</Link>
          </div>
        </main>
      </body>
    </html>
  );
}
