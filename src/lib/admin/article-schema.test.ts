import { describe, expect, it } from "vitest";
import { containsAffiliateContent, invalidLinks, publicationChange, slugSchema } from "./article-schema";
import type { RichNode } from "@/lib/content/rich-text";

const now = new Date("2026-12-01T10:00:00Z");

describe("article admin rules", () => {
  it("validates slugs and reserves pagination slugs", () => {
    expect(slugSchema.safeParse("como-planear").success).toBe(true);
    expect(slugSchema.safeParse("Como Planear").success).toBe(false);
    expect(slugSchema.safeParse("pagina-2").success).toBe(false);
    expect(slugSchema.safeParse("page-10").success).toBe(false);
  });

  it("keeps the original publication date on republish and records meaningful updates", () => {
    const first = publicationChange({ status: "draft", published_at: null }, { type: "publish", meaningfulUpdate: true }, now);
    expect(first).toEqual({ status: "published", published_at: now.toISOString() });
    const again = publicationChange({ status: "published", published_at: "2026-01-01T00:00:00.000Z" }, { type: "publish", meaningfulUpdate: true }, now);
    expect(again).toEqual({ status: "published", published_at: "2026-01-01T00:00:00.000Z", content_updated_at: now.toISOString() });
    const minor = publicationChange({ status: "published", published_at: "2026-01-01T00:00:00.000Z" }, { type: "publish", meaningfulUpdate: false }, now);
    expect(minor).not.toHaveProperty("content_updated_at");
  });

  it("only schedules in the future", () => {
    expect(publicationChange({ status: "draft", published_at: null }, { type: "schedule", at: "2026-11-01T00:00:00Z" }, now)).toHaveProperty("error");
    expect(publicationChange({ status: "draft", published_at: null }, { type: "schedule", at: "2026-12-24T09:00:00Z" }, now)).toMatchObject({ status: "scheduled" });
  });

  it("detects affiliate content and unsafe links", () => {
    const doc: RichNode = {
      type: "doc",
      content: [
        { type: "paragraph", content: [{ type: "text", text: "x", marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }] }] },
      ],
    };
    expect(containsAffiliateContent(doc)).toBe(false);
    expect(invalidLinks(doc)).toEqual(["javascript:alert(1)"]);
    expect(containsAffiliateContent({ type: "doc", content: [{ type: "affiliateBlock", attrs: {} }] })).toBe(true);
  });
});

import { validateCheckoutUrl } from "@/lib/checkout";
import { validateAffiliateUrl } from "@/lib/affiliates";

describe("external URL validation", () => {
  it("accepts only configured checkout hosts over https", () => {
    expect(validateCheckoutUrl("https://creator.gumroad.com/l/planner")).toBeDefined();
    expect(validateCheckoutUrl("http://creator.gumroad.com/l/planner")).toBeUndefined();
    expect(validateCheckoutUrl("https://gumroad.com.evil.example/l/x")).toBeUndefined();
  });
  it("accepts affiliate URLs only on the provider's domains", () => {
    expect(validateAffiliateUrl("amazon", "https://www.amazon.es/dp/B0?tag=x-21")).toBeDefined();
    expect(validateAffiliateUrl("amazon", "https://amazon.evil.example/dp/B0")).toBeUndefined();
    expect(validateAffiliateUrl("booking", "https://www.booking.com/hotel/pt/x.html?aid=1")).toBeDefined();
  });
});
