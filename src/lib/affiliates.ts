import { getAffiliateProvider } from "@/config/site";

/**
 * Validate that an affiliate URL is https and belongs to the declared
 * provider's allowed hosts. Unknown providers are accepted only over https
 * (configured providers can be added in site config without DB changes).
 */
export function validateAffiliateUrl(provider: string, url: string): string | undefined {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return undefined;
  }
  if (parsed.protocol !== "https:") return undefined;
  const config = getAffiliateProvider(provider);
  if (config && !config.allowedHosts.includes(parsed.hostname.toLowerCase())) return undefined;
  return parsed.toString();
}

/** rel attribute for commercial links: sponsored + no opener + no referrer leakage of the opener. */
export const SPONSORED_REL = "sponsored noopener";
