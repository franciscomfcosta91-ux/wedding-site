"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, Gauge, Image as ImageIcon, Link2, LogOut, ShoppingBag, ExternalLink, Settings, BadgeEuro, Search, Repeat, ListTodo, Download, Wallet } from "lucide-react";
import { signOut } from "@/app/admin/actions-auth";

const items = [
  { href: "/admin", label: "Painel", icon: Gauge, exact: true },
  { href: "/admin/articles", label: "Artigos", icon: FileText },
  { href: "/admin/media", label: "Imagens", icon: ImageIcon },
  { href: "/admin/affiliates", label: "Links de afiliados", icon: Link2 },
  { href: "/admin/products", label: "Produtos digitais", icon: ShoppingBag },
  { href: "/admin/backlog", label: "Backlog editorial", icon: ListTodo },
  { href: "/admin/seo", label: "Saúde SEO", icon: Search },
  { href: "/admin/redirects", label: "Redirecionamentos", icon: Repeat },
  { href: "/admin/monetization", label: "Prontidão AdSense", icon: BadgeEuro },
  { href: "/admin/finance", label: "Receitas e custos", icon: Wallet },
  { href: "/admin/export", label: "Exportar conteúdo", icon: Download },
  { href: "/admin/settings", label: "Definições", icon: Settings },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Administração" className="flex h-full flex-col gap-1 p-3 text-sm">
      {items.map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 px-3 py-2 ${active ? "bg-charcoal text-ivory" : "hover:bg-white"}`}
          >
            <Icon aria-hidden className="size-4" /> {label}
          </Link>
        );
      })}
      <div className="mt-auto space-y-1 border-t border-border pt-3">
        <a href="/pt" target="_blank" rel="noopener" className="flex items-center gap-3 px-3 py-2 hover:bg-white">
          <ExternalLink aria-hidden className="size-4" /> Ver site
        </a>
        <form action={signOut}>
          <button type="submit" className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-white">
            <LogOut aria-hidden className="size-4" /> Sair
          </button>
        </form>
      </div>
    </nav>
  );
}
