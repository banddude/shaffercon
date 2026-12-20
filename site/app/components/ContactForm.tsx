"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { planWindow } from "@/app/electrical-load-studies/30-day-planner/window";
import { useSearchParams } from "next/navigation";
import { serviceCategoryForPath, trackFormSubmit, trackGenerateLead, trackStudyInquiry } from "@/app/lib/analytics";
import type { SiteConfig } from "@/lib/db";

interface ContactFormProps {
  title?: string;
  siteConfig: SiteConfig;
}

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
function ServiceFromURL({ select, message, deliverable }: {
  deliverable: (value:string) => void;
  select: (service: Service) => void;
  message: React.RefObject<HTMLTextAreaElement | null>;
}) {
  const params = useSearchParams();
  const requested = params.get("service");
  const scope = params.get("scope");
  const points = params.get("points");
  const start = params.get("start");
  useEffect(() => {
    deliverable(requested === "precon" && scope && Object.hasOwn(scopes,scope) ? scopes[scope as keyof typeof scopes] : "");
    if (requested === "general_construction" && (scope === "altadena" || scope === "pacific-palisades")) {
      const place = message.current?.form?.elements.namedItem("address") as HTMLInputElement | null;
      if (place && !place.value) place.value = scope === "altadena" ? "Altadena" : "Pacific Palisades";
    }
    if (requested === "load-study") {
      select("electrical_load_studies");
      // Only construct a draft from bounded planner fields. Never replace typed text.
      if (points && message.current && !message.current.value) {
        const plan = planWindow(points, start || "");
        if (plan) message.current.value = plan.request;
      }
      return;
    }
    if (requested && Object.hasOwn(services, requested)) {
      select(requested as Service);
      return;
    }
    try {
      const category = window.sessionStorage.getItem("shaffercon_landing_service_category");
      if (category && Object.hasOwn(services, category)) select(category as Service);
    } catch { /* Browsers that block storage can still request a quote. */ }
  }, [requested, select, message, points, start, scope, deliverable]);
  return null;
}

function readLeadAttribution(serviceCategory: Service): LeadAttribution {
  const pageUrl = window.location.href;
  const pagePath = window.location.pathname + window.location.search;
  let landingPage = pageUrl;
  let landingServiceCategory = serviceCategoryForPath(pagePath);
  let original = new URLSearchParams();
  try {
    const storage = window.sessionStorage;
    landingPage = storage.getItem("shaffercon_landing_page") || pageUrl;
    landingServiceCategory = storage.getItem("shaffercon_landing_service_category") || landingServiceCategory;
    original = new URL(landingPage, pageUrl).searchParams;
  } catch { /* Attribution is optional. */ }
  const current = new URLSearchParams(window.location.search);
  const field = (key: string) => current.get(key) || original.get(key) || "";
  return {
    pageUrl, pagePath, pageTitle: document.title,
    referrer: document.referrer || "", landingPage,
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

export default function ContactForm({ title, siteConfig }: ContactFormProps) {
  const [service, setService] = useState<Service>("general_electrical");
  const [selectedScope,setSelectedScope] = useState("");
  const isStudy = service === "electrical_load_studies";
  const isPrecon = service === "precon";
  const [ready, setReady] = useState(false);
  useEffect(() => { setReady(true); }, []);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fallbackEmail, setFallbackEmail] = useState<string | null>(null);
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
    if (sending.current) return;
    const form = e.currentTarget;
    // Read native form values, including browser/password-manager autofill.
    const data = new window.FormData(form);
    const value = (name: string) => String(data.get(name) || "").trim();
    if (value("website")) {
      setSubmitted(true);
      return;
    }
    sending.current = true;
    setIsSubmitting(true);
    setSubmitted(false);
    setFallbackEmail(null);

    const attribution = readLeadAttribution(service);
    const details = isStudy ? Object.fromEntries(studyFields.map(({ name }) => [name, value(name)])) : null;
    const preconSummary = isPrecon ? preconFields.flatMap(({ name, label }) => value(name) ? [`${label}: ${value(name)}`] : []) : [];
    const fields = {
      firstName: value("firstName"), lastName: value("lastName"), email: value("email"),
      phone: value("phone"), address: value("address"),
      // The existing delivery Worker also reads plain text to route the subject.
      message: [service === "general_electrical" ? "" : services[service], ...preconSummary, value("message")].filter(Boolean).join("\n"),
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
        throw new Error("Email delivery not accepted");
      }
      form.reset();
      // reset() also restores the static default on a controlled select in some browsers.
      const selected = form.elements.namedItem("service");
      if (selected instanceof window.HTMLSelectElement) selected.value = service;
      setSubmitted(true);
      try {
        // Send only a known category and path. Never forward form text to GA.
        const location = window.location.pathname;
        trackFormSubmit("Contact form", location, service);
        trackGenerateLead("contact_form", location, service, attribution.landingServiceCategory, value("preconDeliverable"));
        if (isStudy) trackStudyInquiry(location);
      } catch { /* Analytics must never turn an accepted request into a retry. */ }
    } catch {
      const info = studyFields.flatMap(({ name, label }) => details?.[name] ? [`${label}: ${details[name]}`] : []);
      const body = [
        `${fields.firstName} ${fields.lastName}`, fields.email, fields.phone, fields.address,
        ...info, fields.message,
      ].filter(Boolean).join("\n");
      setFallbackEmail(`mailto:${email}?subject=${encodeURIComponent(services[service] + " request")}&body=${encodeURIComponent(body)}`);
    } finally {
      window.clearTimeout(timer);
      sending.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <Suspense fallback={null}><ServiceFromURL deliverable={setSelectedScope} select={setService} message={message} /></Suspense>
      {title && <h2>{title}</h2>}
      <noscript>Call the office or email {email} to request a quote without JavaScript.</noscript>
      <form onSubmit={handleSubmit} method="post" aria-label="Request a quote" onInput={() => {
        if (submitted) setSubmitted(false);
        if (fallbackEmail) setFallbackEmail(null);
      }}>
        <fieldset disabled={isSubmitting}>
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="website">Website (leave blank)</label>
            <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
          </div>
          <label htmlFor="service">What do you need?
            <select name="service" id="service" value={service} onChange={event => setService(event.target.value as Service)}>
              {Object.entries(services).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label htmlFor="firstName" data-half="name">First name *
            <input id="firstName" name="firstName" autoComplete="given-name" maxLength={128} pattern=".*\S.*" required />
          </label>
          <label htmlFor="lastName" data-half="name">Last name *
            <input id="lastName" name="lastName" autoComplete="family-name" maxLength={128} pattern=".*\S.*" required />
          </label>
          <label htmlFor="email" data-half="wide">Email *
            <input id="email" name="email" type="email" autoComplete="email" maxLength={254} pattern=".+@.+\..+" required />
          </label>
          <label htmlFor="phone" data-half="wide">Phone
            <input id="phone" name="phone" type="tel" autoComplete="tel" maxLength={80} />
          </label>
          <label htmlFor="address">Job address or city
            <input id="address" name="address" autoComplete="street-address" maxLength={500} />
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
          <button type="submit" disabled={!ready || isSubmitting} aria-busy={isSubmitting} className="sc-button">
            {isSubmitting ? "Sending…" : isStudy ? "Request a load study" : isPrecon ? "Request pre-con pricing" : "Send quote request"}
          </button>
          <p>* Only your name and email are required.</p>
        </fieldset>
      </form>

      {fallbackEmail && (
        <div role="alert" ref={feedback} tabIndex={-1}>
          We couldn’t confirm delivery. Please try again or{" "}
          <a href={fallbackEmail}>email us directly</a>. Your form details are still here.
        </div>
      )}
      {submitted && (
        <div role="status" ref={feedback} tabIndex={-1}>
          <strong>Thank you for your submission!</strong> Our office will follow up about your project.
        </div>
      )}
    </>
  );
}
