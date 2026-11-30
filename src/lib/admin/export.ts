import { safeHref, type RichNode } from "@/lib/content/rich-text";

/** Convert the stored rich-text JSON to portable Markdown. */
export function docToMarkdown(doc: RichNode): string {
  const inline = (nodes: RichNode[] = []): string =>
    nodes
      .map((n) => {
        if (n.type === "hardBreak") return "  \n";
        if (n.type === "sourceRef") return `[${String(n.attrs?.label ?? "fonte")}](${safeHref(n.attrs?.url) ?? ""})`;
        let t = (n.text ?? "").replace(/([*_`[\]])/g, "\\$1");
        for (const m of n.marks ?? []) {
          if (m.type === "bold") t = `**${t}**`;
          if (m.type === "italic") t = `*${t}*`;
          if (m.type === "link") {
            const h = safeHref(m.attrs?.href);
            if (h) t = `[${t}](${h})${m.attrs?.rel === "sponsored" ? "{sponsored}" : ""}`;
          }
        }
        return t;
      })
      .join("");

  const block = (n: RichNode, depth = 0): string => {
    const pad = "  ".repeat(depth);
    switch (n.type) {
      case "paragraph":
        return inline(n.content);
      case "heading":
        return `${"#".repeat(Number(n.attrs?.level) || 2)} ${inline(n.content)}`;
      case "bulletList":
        return (n.content ?? []).map((li) => `${pad}- ${(li.content ?? []).map((c) => block(c, depth + 1)).join("\n")}`).join("\n");
      case "orderedList":
        return (n.content ?? []).map((li, i) => `${pad}${i + 1}. ${(li.content ?? []).map((c) => block(c, depth + 1)).join("\n")}`).join("\n");
      case "blockquote":
        return (n.content ?? []).map((c) => `> ${block(c)}`).join("\n");
      case "horizontalRule":
        return "---";
      case "image":
        return `![${String(n.attrs?.alt ?? "")}](${safeHref(n.attrs?.src) ?? ""})${n.attrs?.caption ? `\n*${String(n.attrs.caption)}*` : ""}`;
      case "callout":
        return (n.content ?? []).map((c) => `> **Nota:** ${block(c)}`).join("\n");
      case "table": {
        const rows = (n.content ?? []).map((r) => (r.content ?? []).map((c) => (c.content ?? []).map((p) => inline(p.content)).join(" ").replace(/\|/g, "\\|")));
        if (!rows.length) return "";
        return [`| ${rows[0].join(" | ")} |`, `| ${rows[0].map(() => "---").join(" | ")} |`, ...rows.slice(1).map((r) => `| ${r.join(" | ")} |`)].join("\n");
      }
      case "affiliateBlock":
        return `> [Afiliado: ${String(n.attrs?.itemName ?? "")}](${String(n.attrs?.url ?? "")}){sponsored}`;
      case "productBlock":
        return `> [Produto: ${String(n.attrs?.title ?? n.attrs?.slug ?? "")}]`;
      case "relatedTool":
        return `> [Ferramenta: ${String(n.attrs?.tool ?? "")}]`;
      case "faq":
        return (n.content ?? []).map((item) => `**${String(item.attrs?.question ?? "")}**\n\n${(item.content ?? []).map((c) => block(c)).join("\n\n")}`).join("\n\n");
      default:
        return (n.content ?? []).map((c) => block(c, depth)).join("\n\n");
    }
  };
  return (doc.content ?? []).map((n) => block(n)).filter(Boolean).join("\n\n") + "\n";
}

export function yamlString(v: unknown): string {
  return JSON.stringify(v ?? null);
}
