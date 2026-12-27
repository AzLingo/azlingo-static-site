import type { Dictionary } from "./get-dictionary";

/** Localized titles for the placeholder routes. */
export function getPageTitle(dict: Dictionary, slug: string): string {
  const L = dict.footer.links;
  const map: Record<string, string> = {
    "why-us": dict.nav.whyUs,
    "contact-us": dict.nav.contact,
    pricing: dict.nav.plans,
    "talk-to-sales": dict.hero.ctaDemo,
    security: L.security,
    "privacy-policy": L.privacy,
    "terms-of-service": L.terms,
    "cookie-policy": L.cookies,
    "data-processing-agreement": L.dpa,
    subprocessors: L.subprocessors,
    login: dict.nav.login,
  };
  return map[slug] ?? dict.placeholder.comingSoon;
}
