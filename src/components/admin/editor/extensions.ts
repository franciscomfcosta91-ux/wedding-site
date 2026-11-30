import { Node, mergeAttributes } from "@tiptap/core";
import Image from "@tiptap/extension-image";
import StarterKit from "@tiptap/starter-kit";
import { TableKit } from "@tiptap/extension-table";
import { Placeholder } from "@tiptap/extensions";

/**
 * Editor schema. Must stay in sync with the render allowlist in
 * `lib/content/rich-text.ts` (`allowedNodeTypes` / `allowedMarkTypes`):
 * anything outside it is rejected on save.
 */

const Callout = Node.create({
  name: "callout",
  group: "block",
  content: "paragraph+",
  defining: true,
  parseHTML: () => [{ tag: "aside[data-callout]" }],
  renderHTML: ({ HTMLAttributes }) => ["aside", mergeAttributes(HTMLAttributes, { "data-callout": "", class: "editor-callout" }), 0],
});

function atom(name: string, attrs: string[], summary: (a: Record<string, string>) => string) {
  return Node.create({
    name,
    group: "block",
    atom: true,
    selectable: true,
    draggable: true,
    addAttributes() {
      return Object.fromEntries(attrs.map((a) => [a, { default: "" }]));
    },
    parseHTML: () => [{ tag: `div[data-${name}]` }],
    renderHTML: ({ node }) => [
      "div",
      { [`data-${name}`]: "", class: "editor-atom", contenteditable: "false" },
      summary(node.attrs as Record<string, string>),
    ],
  });
}

export const AffiliateBlock = atom("affiliateBlock", ["provider", "url", "itemName", "note"], (a) => `Afiliado (${a.provider || "?"}): ${a.itemName || a.url}`);
export const ProductBlock = atom("productBlock", ["slug", "title"], (a) => `Produto digital: ${a.title || a.slug}`);
export const RelatedTool = atom("relatedTool", ["tool"], (a) => `Ferramenta: ${a.tool}`);

const Faq = Node.create({
  name: "faq",
  group: "block",
  content: "faqItem+",
  parseHTML: () => [{ tag: "section[data-faq]" }],
  renderHTML: () => ["section", { "data-faq": "", class: "editor-faq" }, 0],
});

const FaqItem = Node.create({
  name: "faqItem",
  content: "paragraph+",
  defining: true,
  addAttributes: () => ({ question: { default: "" } }),
  parseHTML: () => [{ tag: "div[data-faq-item]" }],
  renderHTML: ({ node }) => ["div", { "data-faq-item": "", "data-question": node.attrs.question, class: "editor-faq-item" }, 0],
});

const SourceRef = Node.create({
  name: "sourceRef",
  group: "inline",
  inline: true,
  atom: true,
  addAttributes: () => ({ url: { default: "" }, label: { default: "" } }),
  parseHTML: () => [{ tag: "sup[data-source]" }],
  renderHTML: ({ node }) => ["sup", { "data-source": "", class: "editor-source" }, `[${node.attrs.label || "fonte"}]`],
});

const EditorialImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      caption: { default: null },
      credit: { default: null },
      mediaId: { default: null },
    };
  },
});

export function editorExtensions(placeholder: string) {
  return [
    StarterKit.configure({
      heading: { levels: [2, 3, 4] },
      code: false,
      codeBlock: false,
      strike: false,
      underline: false,
      link: {
        openOnClick: false,
        autolink: false,
        HTMLAttributes: { rel: null, target: null },
      },
    }),
    TableKit.configure({ table: { resizable: false } }),
    EditorialImage.configure({ inline: false }),
    Placeholder.configure({ placeholder }),
    Callout,
    AffiliateBlock,
    ProductBlock,
    RelatedTool,
    Faq,
    FaqItem,
    SourceRef,
  ];
}
