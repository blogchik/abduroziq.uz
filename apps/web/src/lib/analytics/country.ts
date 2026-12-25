/**
 * Where a visitor is, for the visit counters. Google Analytics and Yandex Metrica keep cookies
 * in the browser, and the site shows no cookie banner (DESIGN 9), so neither is loaded for
 * visitors from the countries whose law asks for consent first: the European Economic Area, the
 * United Kingdom and Switzerland. Cloudflare Web Analytics leaves out the EU for the same reason
 * (docs/DEPLOY.md, "Analytics").
 *
 * The country comes from Cloudflare's own `/cdn-cgi/trace`, answered at the edge of the site's
 * domain: no third party is asked, and nothing is stored.
 */

const CONSENT_COUNTRIES: ReadonlySet<string> = new Set([
  // European Union
  ...['AT', 'BE', 'BG', 'CY', 'CZ', 'DE', 'DK', 'EE', 'ES', 'FI', 'FR', 'GR', 'HR', 'HU'],
  ...['IE', 'IT', 'LT', 'LU', 'LV', 'MT', 'NL', 'PL', 'PT', 'RO', 'SE', 'SI', 'SK'],
  // The rest of the European Economic Area, the United Kingdom and Switzerland
  ...['IS', 'LI', 'NO', 'GB', 'CH'],
]);

/** The `loc=` line of a `/cdn-cgi/trace` answer: a two-letter country code. */
export function countryFromTrace(trace: string): string | undefined {
  return /^loc=([A-Z]{2})$/m.exec(trace)?.[1];
}

/**
 * Whether visits from a country are counted. An unknown country is not: Cloudflare answers `XX`
 * when it cannot tell and `T1` for Tor (which `countryFromTrace` already leaves out).
 */
export function isCounted(country: string | undefined): boolean {
  return country !== undefined && country !== 'XX' && !CONSENT_COUNTRIES.has(country);
}
