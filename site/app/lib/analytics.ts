/**
 * Analytics event tracking utilities
 *
 * These functions send events to Google Analytics 4
 * when users interact with key conversion elements.
 */

declare global {
  interface Window {
    gtag?: (
      command: 'event',
      eventName: string,
      eventParams?: Record<string, any>
    ) => void;
  }
}

// Only label identifiable referrals. A Google search does not tell us
// whether the visitor saw an AI Overview, so leave it unclassified here.
const discoveryHosts = [
  ['chatgpt', ['chatgpt.com', 'chat.openai.com']],
  ['perplexity', ['perplexity.ai']],
  ['claude', ['claude.ai']],
  ['gemini', ['gemini.google.com']],
  ['copilot', ['copilot.microsoft.com']],
  ['reddit', ['reddit.com', 'redd.it']],
] as const;

export function classifySource(referrer: string, search: string) {
  const tag = new URLSearchParams(search).get('utm_source')?.trim().toLowerCase();
  let host = '';
  try {
    host = new URL(referrer).hostname.toLowerCase();
  } catch { /* A visit can have a campaign tag without a referrer. */ }
  for (const [source, domains] of discoveryHosts) {
    if (tag ? tag === source || domains.some(d => tag === d) :
        domains.some(d => host === d || host.endsWith('.' + d))) return source;
  }
  return '';
}

let discoverySource = '';
export function recordDiscovery() {
  try {
    const key = 'shaffercon_discovery';
    const stored = window.sessionStorage.getItem(key);
    if (stored !== null) {
      discoverySource = discoveryHosts.find(([s]) => s === stored)?.[0] || '';
      return;
    }
    discoverySource = classifySource(document.referrer, window.location.search);
    // Only the fixed category is retained. Never forward referrer paths, prompts or UTM text.
    window.sessionStorage.setItem(key, discoverySource);
    if (!discoverySource) return;
    const service_category = serviceCategoryForPath(analyticsPath(window.location.pathname, window.location.search));
    const report = () => trackEvent('referral_' + discoverySource, { service_category });
    if (window.gtag) report();
    else window.addEventListener('shaffer:analytics-ready', report, { once: true });
  } catch { /* Optional. Storage can be unavailable. */ }
}

function trackEvent(eventName: string, eventParams?: Record<string, any>) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', eventName, discoverySource
      ? { ...eventParams, discovery_source: discoverySource }
      : eventParams);
  }
}

// Only these public service names can be carried into analytics. Discard
// other query values (including any user-supplied text).
const serviceQueries = new Set([
  "load-study", "electrical_load_studies", "precon", "commercial_electrical", "commercial_ev_charging",
  "residential_ev_charging", "panel_upgrades", "rewiring", "led_retrofit", "facilities_maintenance",
  "general_electrical", "venetian_plaster", "general_construction",
]);

export function analyticsPath(pathname: string, search: string) {
  const service = new URLSearchParams(search).get("service");
  return service && serviceQueries.has(service) ? `${pathname}?service=${service}` : pathname;
}

export function serviceCategoryForPath(path: string) {
  const [value, query] = path.toLowerCase().split('?', 2);
  const service = new URLSearchParams(query).get('service');
  if (service && serviceQueries.has(service)) {
    return service === 'load-study' ? 'electrical_load_studies' : service;
  }

  if (value.startsWith('/tools/')) {
    const slug = value.split('/')[2];
    if (slug === 'ev-charging-cost-calculator') return 'residential_ev_charging';
    if (slug === 'compare-electrical-rebuild-bids') return 'general_construction';
    if (slug === 'interval-data-analyzer' || slug === 'electrical-load-letter-template') return 'electrical_load_studies';
    if (['ev-site-planner', 'ev-charger-capacity', 'hoa-ev-charging'].includes(slug)) return 'commercial_ev_charging';
    if (['electrical-load-calculator', 'los-angeles-electrical-cost-report'].includes(slug)) return 'panel_upgrades';
    if (['voltage-drop', 'wire-sizing', 'conduit-fill'].includes(slug)) return 'commercial_electrical';
    if (slug === 'single-line-diagram' || slug === 'takeoff-change-calculator') return 'precon';
  }

  if (value.includes('load-studies') || value.includes('load-study') || value.includes('electrical_load_studies')) {
    return 'electrical_load_studies';
  }

  if (value.includes('rewir')) return value.includes('/commercial-') ? 'commercial_electrical' : 'rewiring';
  if (['/service-areas/altadena/','/service-areas/pacific-palisades/'].includes(value)) return 'general_construction';
  if (value.includes('precon')) {
    return 'precon';
  }

  if (value.includes('venetian-plaster') || value.includes('decorative-plaster')) {
    return 'venetian_plaster';
  }

  if (value.includes('commercial-electric-vehicle') || value.includes('commercial-ev')) {
    return 'commercial_ev_charging';
  }

  if (value.includes('residential-ev') || value.includes('ev-charger')) {
    return 'residential_ev_charging';
  }

  if (value.includes('panel')) {
    return 'panel_upgrades';
  }

  if (value.includes('led-retrofit') || value.includes('lighting')) {
    return 'led_retrofit';
  }

  if (value.includes('facilities-maintenance')) return 'facilities_maintenance';

  if (value.includes('commercial-service') || value.includes('/commercial-')) {
    return 'commercial_electrical';
  }

  return 'general_electrical';
}

/**
 * Track phone number clicks
 */
export function trackPhoneClick(phoneNumber: string, location: string) {
  trackEvent('phone_click', {
    phone_number: phoneNumber,
    location: location,
    service_category: serviceCategoryForPath(location),
    event_category: 'lead',
    event_label: `Phone click from ${location}`,
  });
}

/**
 * Track CTA button clicks
 */
export function trackCTAClick(buttonText: string, buttonLocation: string, destination?: string) {
  trackEvent('cta_click', {
    button_text: buttonText,
    button_location: buttonLocation,
    destination: destination || '',
    service_category: serviceCategoryForPath(destination && (destination.includes('?service=') ||
      destination.startsWith('/electrical-load-studies/') || destination.startsWith('/precon/')) ? destination : buttonLocation),
    event_category: 'engagement',
    event_label: `CTA: ${buttonText}`,
  });
}

/**
 * Track form submissions
 */
export function trackFormSubmit(formName: string, formLocation: string, category = serviceCategoryForPath(formLocation)) {
  trackEvent('form_submit', {
    form_name: formName,
    form_location: formLocation,
    service_category: category,
    event_category: 'lead',
    event_label: `Form submitted: ${formName}`,
  });
}

/**
 * Track email clicks
 */
export function trackEmailClick(email: string, location: string) {
  trackEvent('email_click', {
    email: email,
    location: location,
    service_category: serviceCategoryForPath(location),
    event_category: 'lead',
    event_label: `Email click from ${location}`,
  });
}

/**
 * Track GA4 recommended lead events.
 */
export function trackGenerateLead(method: string, location: string, category = serviceCategoryForPath(location), landing = '', deliverable = '') {
  // Only report fixed service options from an accepted request. No customer
  // text, addresses, project values, query strings or filenames are events.
  const scope = category === 'precon' && ['Electrical estimating','Electrical quantity takeoff','CAD shop drawings'].includes(deliverable)
    ? deliverable : '';
  trackEvent('generate_lead', {
    ...(serviceQueries.has(landing) ? {landing_service: landing} : {}),
    ...(scope ? {precon_scope: scope} : {}),
    method,
    location,
    service_category: category,
    event_category: 'lead',
    event_label: `Lead generated by ${method}`,
  });
}

// Accepted requests and resource downloads are separate from sales qualification.
export function trackStudyInquiry(location: string) {
  trackEvent('load_study_inquiry', {
    location, method: 'contact_form', service_category: 'electrical_load_studies',
  });
}

export function trackStudyResource(resource: 'scope_sheet' | 'save_contact' | 'sample_report' | 'sample_csv' | 'start_time_csv' | 'planner' | 'ev_example', location: string) {
  trackEvent('load_study_resource', {
    resource, location, service_category: 'electrical_load_studies',
  });
}

/**
 * Track service page views (for conversion funnel analysis)
 */
export function trackServiceView(serviceName: string, location: string) {
  trackEvent('service_view', {
    service_name: serviceName,
    location: location,
    service_category: serviceCategoryForPath(location),
    event_category: 'engagement',
    event_label: `Viewed service: ${serviceName} in ${location}`,
  });
}

// Record fixed tool IDs and actions only. Never log file names, inputs or results.
export function trackTool(tool: string, action: 'use' | 'pdf' | 'link' | 'print' | 'image' | 'share' | 'embed') {
  trackEvent('electrical_tool_' + action, { tool });
}

// Action and mission number only. Never transmit high scores or names.
export function trackShift(action:'start'|'complete'|'retry'|'win',level:number) {
  try { trackEvent('night_shift_' + action, { level: level + 1 }); } catch { /* Play offline. */ }
}
