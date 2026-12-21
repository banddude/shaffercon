"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { planWindow } from "@/app/electrical-load-studies/30-day-planner/window";
import { useSearchParams } from "next/navigation";
import { serviceCategoryForPath, trackFormSubmit, trackGenerateLead, trackStudyInquiry } from "@/app/lib/analytics";
import type { SiteConfig } from "@/lib/db";

type PublicTool = { slug: string; title: string; service: string };
interface ContactFormProps {
  title?: string;
  siteConfig: SiteConfig;
  tools?: PublicTool[];
}
const noTools: PublicTool[] = [];

interface LeadAttribution {
  pageUrl: string;
  pagePath: string;
  pageTitle: string;
  referrer: string;
  landingPage: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmTerm: string;
  utmContent: string;
  gclid: string;
  gbraid: string;
  wbraid: string;
  msclkid: string;
  fbclid: string;
  serviceCategory: string;
  landingServiceCategory: string;
}

const services = {
  general_electrical: "General electrical / not sure",
  electrical_load_studies: "Electrical load study",
  precon: "Pre-construction & CAD drafting",
  commercial_electrical: "Commercial electrical work",
  commercial_ev_charging: "Commercial EV charging",
  residential_ev_charging: "Home EV charger",
  panel_upgrades: "Panel or service upgrade",
  rewiring: "Full or partial rewiring",
  led_retrofit: "LED retrofit",
  facilities_maintenance: "Facilities maintenance",
  venetian_plaster: "Venetian plaster",
  general_construction: "General construction / rebuild",
};
type Service = keyof typeof services;

function serviceKey(value: string | null | undefined): Service | null {
  if (value === "load-study") return "electrical_load_studies";
  return value && Object.hasOwn(services, value) ? value as Service : null;
}

const scopes = {
  estimating: "Electrical estimating",
  takeoff: "Electrical quantity takeoff",
  drafting: "CAD shop drawings",
};
const guidance: Partial<Record<Service, string>> = {
  rewiring: "Which rooms, what wall finish and will the home be occupied?",
  panel_upgrades: "What are you adding? Include the utility and service size if known.",
  residential_ev_charging: "Where do you park? Include the charger model and distance from the panel if known.",
  commercial_ev_charging: "How many vehicles or spaces? Include the property type and hours parked.",
  general_construction: "What stage are the plans at? Do you need temporary power, permanent service or both?",
  precon: "Which sheets or systems need pricing, counting or drafting? Include the bid deadline if known.",
};
// Read query and session state only after hydration. The rest of the form is
// rendered in the static HTML, including on direct visits with ?service=...
function ServiceFromURL({ select, message, deliverable, tools, source }: {
  deliverable: (value:string) => void;
  select: (service: Service) => void;
  message: React.RefObject<HTMLTextAreaElement | null>;
  tools: PublicTool[];
  source: (tool: PublicTool | null) => void;
}) {
  const params = useSearchParams();
  const requested = params.get("service");
  const hasTool = params.has("tool");
  const slug = params.getAll("tool").length === 1 ? params.get("tool") : null;
  const scope = params.get("scope");
  const points = params.get("points");
  const start = params.get("start");
  useEffect(() => {
    // Resolve only a single exact slug against the server-supplied catalog.
    const tool = tools.find(item => item.slug === slug) || null;
    const chosen = serviceKey(requested) ?? serviceKey(tool?.service);
    source(tool && chosen === serviceKey(tool.service) ? tool : null);
    deliverable(requested === "precon" && scope && Object.hasOwn(scopes,scope) ? scopes[scope as keyof typeof scopes] : "");
    if (requested === "general_construction" && (scope === "altadena" || scope === "pacific-palisades")) {
      const place = message.current?.form?.elements.namedItem("address") as HTMLInputElement | null;
      if (place && !place.value) place.value = scope === "altadena" ? "Altadena" : "Pacific Palisades";
    }
    if (requested === "load-study") {
      select("electrical_load_studies");
      // Only construct a draft from bounded planner fields. Never replace typed text.
      if (!hasTool && points && message.current && !message.current.value) {
        const plan = planWindow(points, start || "");
        if (plan) message.current.value = plan.request;
      }
      return;
    }
    if (chosen) {
      select(chosen);
      return;
    }
    try {
      const category = window.sessionStorage.getItem("shaffercon_landing_service_category");
      if (category && Object.hasOwn(services, category)) select(category as Service);
    } catch { /* Browsers that block storage can still request a quote. */ }
  }, [requested, select, message, points, start, scope, deliverable, tools, slug, source, hasTool]);
  return null;
}

// Strip links down to their public path. A tool link, file URL, or referrer
// can include private query text, a draft or a fragment containing inputs.
function readLeadAttribution(serviceCategory: Service, omitTool: boolean): LeadAttribution {
  const pagePath = window.location.pathname;
  const pageUrl = window.location.origin + pagePath;
  let landingPage = pageUrl;
  let landingServiceCategory = serviceKey(serviceCategoryForPath(pagePath)) || serviceCategory;
  let original = new URLSearchParams();
  try {
    const storage = window.sessionStorage;
    const initial = new URL(storage.getItem("shaffercon_landing_page") || pageUrl, pageUrl);
    if (initial.origin === window.location.origin) {
      original = initial.searchParams;
      landingServiceCategory = serviceKey(storage.getItem("shaffercon_landing_service_category"))
        || serviceKey(serviceCategoryForPath(initial.pathname)) || landingServiceCategory;
      // The existing delivery service infers the subject using the landing
      // path. A changed selection should not pick up unrelated service terms.
      if (omitTool && initial.pathname.startsWith("/tools/")) {
        landingPage = initial.origin + "/tools/";
      } else if (landingServiceCategory === serviceCategory && /^\/[a-z0-9/_-]{0,360}$/.test(initial.pathname)) {
        landingPage = initial.origin + initial.pathname;
      } else {
        landingPage = "";
      }
    }
  } catch { /* Attribution is optional. */ }
  let referrer = "";
  try {
    const previous = new URL(document.referrer);
    if (previous.protocol === "https:" || previous.protocol === "http:") referrer = previous.origin;
  } catch { /* A direct visit has no referrer. */ }
  const current = new URLSearchParams(window.location.search);
  const field = (key: string) => {
    const candidate = current.get(key) || original.get(key) || "";
    return /^[a-zA-Z0-9._+~-][a-zA-Z0-9._+~ -]{0,199}$/.test(candidate) ? candidate : "";
  };
  return {
    pageUrl, pagePath, pageTitle: document.title,
    referrer, landingPage,
    utmSource: field("utm_source"), utmMedium: field("utm_medium"),
    utmCampaign: field("utm_campaign"), utmTerm: field("utm_term"),
    utmContent: field("utm_content"), gclid: field("gclid"),
    gbraid: field("gbraid"), wbraid: field("wbraid"),
    msclkid: field("msclkid"), fbclid: field("fbclid"),
    serviceCategory, landingServiceCategory,
  };
}

const studyFields = [
  { name: "propertyType", label: "Property type", options: ["Commercial building", "Industrial or warehouse", "HOA or multifamily", "Residential property", "Retail or restaurant", "Other"] },
  { name: "studyReason", label: "Reason for study", options: ["Engineer’s request", "30-day demand study", "Tenant improvement", "New equipment load", "EV charger planning", "Panel or service upgrade", "Permit or plan check", "Utility coordination"] },
  { name: "newLoadType", label: "New equipment", placeholder: "HVAC, machinery, etc." },
  { name: "chargerCount", label: "Charger count, if any", placeholder: "4 Level 2 chargers" },
  { name: "utilityProvider", label: "Utility", options: ["LADWP", "SCE", "Other or not sure"] },
  { name: "permitDeadline", label: "Report deadline", placeholder: "Date or timeframe" },
  { name: "stampedReport", label: "Engineer’s stamp required?", options: ["Yes", "No", "Not sure"] },
  { name: "plansAvailable", label: "Available documents", options: ["Photos", "Plans or one-line diagram", "Equipment specifications", "Utility demand data", "None yet"] },
];

const preconFields = [
  { name: "preconDeliverable", label: "Primary deliverable", options: [...Object.values(scopes), "3D BIM coordination & clash detection", "Prefabrication & spooling sheets", "Constructability, takeoffs & VE", "Digital field layout / total station (.CSV)", "Multiple deliverables"] },
  { name: "preconFormat", label: "Required file format", options: ["AutoCAD (.DWG)", "Revit (.RVT) / Navisworks (.NWD)", "PDF submittal sheets (.PDF)", "Point coordinates (.CSV) + layout plan", "Takeoff workbook (.XLSX)", "Multiple formats"] },
  { name: "preconStage", label: "Current drawing set", options: ["IFC / Permit set", "60-90% CD set", "Bid set", "Design-build / Redlines"] },
  { name: "preconDeadline", label: "Submittal or bid deadline", placeholder: "Date or timeframe" },
];

export default function ContactForm({ title, siteConfig, tools = noTools }: ContactFormProps) {
  const [service, setService] = useState<Service>("general_electrical");
  const [sourceTool, setSourceTool] = useState<PublicTool | null>(null);
  const tool = sourceTool && serviceKey(sourceTool.service) === service ? sourceTool : null;
  const [selectedScope,setSelectedScope] = useState("");
  const isStudy = service === "electrical_load_studies";
  const isPrecon = service === "precon";
  const [ready, setReady] = useState(false);
  useEffect(() => { setReady(true); }, []);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fallbackEmail, setFallbackEmail] = useState<string | null>(null);
  const [deliveryHint, setDeliveryHint] = useState("");
  const [attempted, setAttempted] = useState(false);
  const message = useRef<HTMLTextAreaElement>(null);
  const sending = useRef(false);
  const feedback = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // A phone keyboard can leave the receipt below the fold after submitting.
    const notice = feedback.current;
    if (!notice) return;
    notice.focus({ preventScroll: true });
    const { top, bottom } = notice.getBoundingClientRect();
    if (top < 85 || bottom > window.innerHeight) notice.scrollIntoView?.({ block: "center" });
  }, [submitted, fallbackEmail]);
  const { email } = siteConfig.contact;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending.current || !ready) return;
    const form = e.currentTarget;
    if (!form.reportValidity()) return;
    // Read native form values, including browser/password-manager autofill.
    const data = new window.FormData(form);
    const value = (name: string) => String(data.get(name) || "").trim();
    if (value("website")) {
      // Some autofill extensions also fill the bot trap. Never give a real
      // visitor a receipt for a request that has not reached the office.
      const trap = form.elements.namedItem("website");
      if (trap instanceof window.HTMLInputElement) trap.value = "";
      setSubmitted(false);
      setDeliveryHint("A hidden field was filled automatically. Try sending once more.");
      setFallbackEmail(`mailto:${email}`);
      return;
    }
    sending.current = true;
    setIsSubmitting(true);
    setSubmitted(false);
    setFallbackEmail(null);
    setDeliveryHint("");

    const selectedService = serviceKey(value("service")) || service;
    if (selectedService !== service) setService(selectedService);
    const sharedTool = tool && selectedService === service && value("includeTool") === "yes" ? tool : null;
    const attribution = readLeadAttribution(selectedService, !sharedTool);
    const details = selectedService === "electrical_load_studies" ?
      Object.fromEntries(studyFields.map(({ name }) => [name, value(name)])) : null;
    const preconSummary = selectedService === "precon" ?
      preconFields.flatMap(({ name, label }) => value(name) ? [`${label}: ${value(name)}`] : []) : [];
    const fields = {
      firstName: value("firstName"), lastName: value("lastName"), email: value("email"),
      phone: value("phone"), address: value("address"),
      // The existing delivery Worker also reads plain text to route the subject.
      message: [
        services[selectedService], ...preconSummary, value("message"),
        sharedTool ? `${sharedTool.title}\nhttps://shaffercon.com/tools/${sharedTool.slug}/` : "",
      ].filter(Boolean).join("\n"),
      attribution, loadStudyIntake: details,
    };
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 25000);
    try {
      const response = await fetch("https://shaffercon-contact-form.mikejshaffer.workers.dev", {
        method: "POST", headers: { "Content-Type": "application/json" },
        signal: controller.signal, body: JSON.stringify(fields),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.success !== true || result?.accepted !== true) {
        if (response.status === 429) setDeliveryHint("Please wait ten minutes before trying again.");
        if (response.status === 413) setDeliveryHint("Try shortening the project details.");
        if (response.status === 400) setDeliveryHint("Check your name and email before trying again.");
        throw new Error("Email delivery not accepted");
      }
      form.reset();
      // reset() also restores the static default on a controlled select in some browsers.
      const selected = form.elements.namedItem("service");
      if (selected instanceof window.HTMLSelectElement) selected.value = selectedService;
      setAttempted(false);
      setSubmitted(true);
      try {
        // Send only a known category and path. Never forward form text to GA.
        const location = window.location.pathname;
        trackFormSubmit("Contact form", location, selectedService);
        trackGenerateLead("contact_form", location, selectedService, attribution.landingServiceCategory, value("preconDeliverable"));
        if (details) trackStudyInquiry(location);
      } catch { /* Analytics must never turn an accepted request into a retry. */ }
    } catch {
      const info = studyFields.flatMap(({ name, label }) => details?.[name] ? [`${label}: ${details[name]}`] : []);
      const body = [
        `${fields.firstName} ${fields.lastName}`, fields.email, fields.phone, fields.address,
        ...info, fields.message,
      ].filter(Boolean).join("\n");
      setFallbackEmail(`mailto:${email}?subject=${encodeURIComponent(services[selectedService] + " request")}&body=${encodeURIComponent(body)}`);
    } finally {
      window.clearTimeout(timer);
      sending.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <Suspense fallback={null}><ServiceFromURL deliverable={setSelectedScope} select={setService} message={message} tools={tools} source={setSourceTool} /></Suspense>
      {title && <h2>{title}</h2>}
      <noscript>Call the office or <a href={`mailto:${email}`}>email {email}</a> to request a quote without JavaScript.</noscript>
      <form id="quote-form" tabIndex={-1} onSubmit={handleSubmit} method="post" aria-label="Request a quote"
        data-attempted={attempted} onInvalidCapture={() => setAttempted(true)}
        onInput={() => {
          if (submitted) setSubmitted(false);
          if (fallbackEmail) setFallbackEmail(null);
        }}>
        <fieldset disabled={!ready || isSubmitting}>
          <div hidden aria-hidden="true">
            <label htmlFor="website">Website (leave blank)</label>
            <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
          </div>
          <label htmlFor="service">What do you need?
            <select name="service" id="service" value={service} onChange={event => setService(event.target.value as Service)}>
              {Object.entries(services).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          {tool && <label key={tool.slug} data-public-tool="">
            <input name="includeTool" type="checkbox" value="yes" defaultChecked />
            <span>Include the link to “{tool.title}”
              <small>Only the public tool link and title are shared. Your inputs and PDF stay private.</small>
            </span>
          </label>}
          <label htmlFor="firstName" data-half="name">First name *
            <input id="firstName" name="firstName" autoComplete="given-name" autoCapitalize="words" enterKeyHint="next"
              maxLength={128} pattern=".*\S.*" required aria-describedby="first-help" />
            <small data-error="" id="first-help">Enter your first name.</small>
          </label>
          <label htmlFor="lastName" data-half="name">Last name *
            <input id="lastName" name="lastName" autoComplete="family-name" autoCapitalize="words" enterKeyHint="next"
              maxLength={128} pattern=".*\S.*" required aria-describedby="last-help" />
            <small data-error="" id="last-help">Enter your last name.</small>
          </label>
          <label htmlFor="email">Email *
            <input id="email" name="email" type="email" autoComplete="email" autoCapitalize="none" spellCheck={false}
              enterKeyHint="next" maxLength={254} pattern=".+@.+\..+" required aria-describedby="email-help" />
            <small data-error="" id="email-help">Enter an email like name@example.com.</small>
          </label>
          <label htmlFor="phone" data-half="contact">Phone
            <input id="phone" name="phone" type="tel" autoComplete="tel" enterKeyHint="next" maxLength={80} />
          </label>
          <label htmlFor="address" data-half="contact">Job city or address
            <input id="address" name="address" autoComplete="address-level2" enterKeyHint="next" maxLength={500} />
          </label>
          <label htmlFor="message">Project details
            <textarea ref={message} id="message" name="message" rows={3} maxLength={5000}
              placeholder={isStudy ? "What are you adding? Include the panel count or deadline if known." : guidance[service] || "What work do you need and when?"} />
          </label>
          {isStudy && (
            <details>
              <summary>Load study details <small>(optional)</small></summary>
              <fieldset>
                {studyFields.map(field => (
                  <label key={field.name} htmlFor={field.name} data-half="wide">
                    {field.label}
                    {field.options ? (
                      <select id={field.name} name={field.name} defaultValue="">
                        <option value="">Select if known</option>
                        {field.options.map(option => <option key={option}>{option}</option>)}
                      </select>
                    ) : (
                      <input id={field.name} name={field.name} placeholder={field.placeholder} maxLength={180} />
                    )}
                  </label>
                ))}
              </fieldset>
            </details>
          )}
          {isPrecon && (
            <details open={!!selectedScope}>
              <summary>Pre-construction scope details <small>(optional)</small></summary>
              <fieldset>
                {preconFields.map(field => (
                  <label key={field.name==="preconDeliverable"?field.name+selectedScope:field.name} htmlFor={field.name} data-half="wide">
                    {field.label}
                    {field.options ? (
                      <select id={field.name} name={field.name} defaultValue={field.name==="preconDeliverable" ? selectedScope : ""}>
                        <option value="">Select if known</option>
                        {field.options.map(option => <option key={option}>{option}</option>)}
                      </select>
                    ) : (
                      <input id={field.name} name={field.name} placeholder={field.placeholder} maxLength={180} />
                    )}
                  </label>
                ))}
              </fieldset>
            </details>
          )}
          <p data-note="">* Only your name and email are required.</p>
          <button type="submit" disabled={!ready || isSubmitting} aria-busy={isSubmitting} className="sc-button">
            {isSubmitting ? "Sending…" : isStudy ? "Request a load study" : isPrecon ? "Request pre-con pricing" : "Send quote request"}
          </button>
        </fieldset>
      </form>

      {fallbackEmail && (
        <div role="alert" ref={feedback} tabIndex={-1}>
          <strong>We couldn’t confirm delivery.</strong>
          <p>{deliveryHint || "Your form details are still here. You can try again."}</p>
          <a href={fallbackEmail}>Email the office directly</a>
        </div>
      )}
      {submitted && (
        <div role="status" ref={feedback} tabIndex={-1}>
          <strong>Thank you for your submission.</strong>
          <p>Your request was sent to our office. We’ll follow up about your project.</p>
          <a href={`mailto:${email}?subject=Additional%20project%20details`}>Email plans or photos</a>
        </div>
      )}
    </>
  );
}
