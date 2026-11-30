import { siteConfig } from "@/config/site";

/** Accept only https URLs on a configured external checkout provider. */
export function validateCheckoutUrl(url: string): string | undefined {
  try {
    const u = new URL(url);
    const host = u.hostname.toLowerCase();
    const allowed =
      (siteConfig.checkout.allowedHosts as readonly string[]).includes(host) ||
      siteConfig.checkout.allowedHostSuffixes.some((s) => host.endsWith(s));
    return u.protocol === "https:" && allowed ? u.toString() : undefined;
  } catch {
    return undefined;
  }
}

export function checkoutProviderLabel(id: string): string {
  return id === "gumroad" ? "Gumroad" : siteConfig.checkout.providerLabel;
}
