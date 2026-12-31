/**
 * Centralized configuration for the site
 * Updated for custom domain (shaffercon.com) - no base path needed
 */

// No base path needed for custom domain
export const BASE_PATH = '';

// Helper function to prepend base path to any URL
export const withBasePath = (path: string): string => {
  // Ensure the path starts with /
  return path.startsWith('/') ? path : `/${path}`;
};

// Asset paths (for images, videos, etc.)
export const ASSET_PATH = (path: string): string => withBasePath(path);

/**
 * Convert a human-readable phone number into a valid tel: URI.
 * Strips formatting characters and ensures the +1 country code prefix.
 *
 * Why: iOS Safari, Android dialers, and desktop click-to-call apps
 * all expect tel:+E.164 format. "tel:(323) 642-8509" is invalid per
 * RFC 3966 and may not actually trigger the dialer.
 *
 * Examples:
 *   telHref("(323) 642-8509")  → "tel:+13236428509"
 *   telHref("323-642-8509")    → "tel:+13236428509"
 *   telHref("3236428509")      → "tel:+13236428509"
 *   telHref("+13236428509")    → "tel:+13236428509"
 */
export const telHref = (phone: string): string => {
  if (!phone) return 'tel:';
  const digits = phone.replace(/\D/g, '');
  if (!digits) return 'tel:';
  // If it already starts with country code (11+ digits in NA), keep it
  // Otherwise assume US/Canada and prepend 1
  const e164 = digits.length === 10 ? `1${digits}` : digits;
  return `tel:+${e164}`;
};

export const STUDY_URL = "/electrical-load-studies/";
export const PLANNER_URL = STUDY_URL + "30-day-planner/";
export const EV_EXAMPLE_URL = "/industry-insights/a-closer-look-at-our-load-study-services-and-why-your-ev-business-needs-them/#ev-load-example";
export const ENGINEER_URL = "/electrical-load-studies/for-engineers/";
export const STUDY_QUOTE = "/contact-us/?service=load-study";
export const PRECON_URL = "/precon/";
export const PRECON_QUOTE = "/contact-us/?service=precon";
export const SCOPE_SHEET = "/resources/shaffer-load-study-scope.pdf";
export const STUDY_VCARD = "/resources/shaffer-load-studies.vcf";
export const SAMPLE_REPORT = "/resources/sample-load-study-report.pdf";
export const SAMPLE_CSV = "/resources/sample-load-study-15min.csv";
export const SAMPLE_30_DAY_REPORT_PDF = "/downloads/shaffer-sample-30-day-nec-220-87-load-study-report.pdf";
export const PARTNER_SPEC_SHEET_PDF = "/downloads/shaffer-c10-field-metering-partner-spec-sheet.pdf";

export const CSLB_LOOKUP = "https://www.cslb.ca.gov/OnlineServices/CheckLicenseII/CheckLicense.aspx";
export const COMPANY_SHARE_IMAGE = {
  url: new URL(ASSET_PATH("/images/field/crew.jpg"), "https://shaffercon.com").href,
  width: 1200,
  height: 630,
  alt: "Electrical conduit and concrete placement on a Shaffer Construction job",
};
