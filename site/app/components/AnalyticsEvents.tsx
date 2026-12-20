"use client";

import { useEffect } from "react";
import { SAMPLE_CSV, SAMPLE_REPORT, SCOPE_SHEET, STUDY_URL, STUDY_VCARD } from "@/app/config";
import {
  analyticsPath,
  recordDiscovery,
  serviceCategoryForPath,
  trackCTAClick,
  trackEmailClick,
  trackStudyResource,
  trackTool,
  trackPhoneClick,
} from "@/app/lib/analytics";

const studyResources = new Map<string, Parameters<typeof trackStudyResource>[0]>([
  [SCOPE_SHEET, "scope_sheet"],
  [STUDY_VCARD, "save_contact"],
  [SAMPLE_REPORT, "sample_report"],
  [SAMPLE_CSV, "sample_csv"],
  ["/resources/ev-start-time-comparison.csv", "start_time_csv"],
] as const);

// Only public downloads from this site. Do not collect any visitor-entered values.
const worksheets = new Map([
  ["/resources/ev-charger-layouts.pdf", "ev-layouts"],
  ["/resources/panel-upgrade-quote-checklist.pdf", "panel-quote-checklist"],
  ["/resources/electrical-load-letter-worksheet.pdf", "load-letter-worksheet"],
]);

function cleanLabel(value: string) {
  return value.replace(/\s+/g, " ").trim().slice(0, 120);
}

function eventLocation() {
  // Do not include arbitrary query strings or email draft contents in GA events.
  const { pathname, search } = window.location;
  return analyticsPath(pathname, search);
}

export function AnalyticsEvents() {
  useEffect(() => {
    recordDiscovery();
    try {
      const landingKey = "shaffercon_landing_page";
      const categoryKey = "shaffercon_landing_service_category";
      const currentUrl = window.location.href;
      const currentLocation = eventLocation();

      if (!window.sessionStorage.getItem(landingKey)) {
        window.sessionStorage.setItem(landingKey, currentUrl);
      }

      if (!window.sessionStorage.getItem(categoryKey)) {
        window.sessionStorage.setItem(categoryKey, serviceCategoryForPath(currentLocation));
      }
    } catch (error) {
      // Attribution is helpful, but tracking should never block navigation.
    }

    const handleClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const link = target.closest("a[href]");
      if (!(link instanceof HTMLAnchorElement)) return;

      const href = link.getAttribute("href") || "";
      const label = cleanLabel(link.innerText || link.getAttribute("aria-label") || href);
      const location = eventLocation();

      if (href.startsWith("tel:")) {
        trackPhoneClick(href.replace(/^tel:/, ""), location);
        return;
      }

      if (href.startsWith("mailto:")) {
        trackEmailClick(href.replace(/^mailto:/, "").split("?")[0], location);
        return;
      }

      if (link.origin !== window.location.origin) return;
      const file = worksheets.get(link.pathname);
      if (file) {
        trackTool(file, "pdf");
        return;
      }
      if (link.pathname.startsWith("/resources/ev-layouts/") && link.hasAttribute("download")) {
        trackTool("ev-layouts", "image");
        return;
      }
      const resource = studyResources.get(link.pathname);
      if (resource) {
        trackStudyResource(resource, location);
      } else if (/^\/contact-us\/?$/.test(link.pathname) || link.pathname.startsWith(STUDY_URL)) {
        trackCTAClick(label || "Contact Us", location, analyticsPath(link.pathname, link.search));
      }
    };

    // Track the first interaction with each tool, never its inputs or the draft.
    const used = new WeakSet<Element>();
    const handleStudyTool = (event: Event) => {
      if (!(event.target instanceof Element)) return;
      const tool = event.target.closest("[data-study-tool]");
      if (!tool || used.has(tool)) return;
      const resource = tool.getAttribute("data-study-tool");
      if (resource === "planner" || resource === "ev_example") {
        used.add(tool);
        trackStudyResource(resource, eventLocation());
      }
    };
    document.addEventListener("change", handleStudyTool, true);
    document.addEventListener("click", handleClick, true);

    return () => {
      document.removeEventListener("change", handleStudyTool, true);
      document.removeEventListener("click", handleClick, true);
    };
  }, []);

  return null;
}
