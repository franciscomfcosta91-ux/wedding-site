import { siteConfig } from "@/config/site";
import { AdminNav } from "@/components/admin/AdminNav";

/**
 * Admin chrome only. Authorization is NOT done here (layouts do not re-run on
 * every navigation): each page and server action calls `requireAdmin()`.
 */
export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh md:grid-cols-[15rem_1fr]">
      <aside className="border-b border-border bg-[#ebe7e0] md:sticky md:top-0 md:h-dvh md:border-b-0 md:border-r">
        <p className="px-6 pt-5 font-display text-xl">{siteConfig.brandName}</p>
        <AdminNav />
      </aside>
      <main id="main" className="min-w-0 p-5 md:p-8">{children}</main>
    </div>
  );
}
