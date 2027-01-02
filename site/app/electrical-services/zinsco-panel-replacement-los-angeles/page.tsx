import type { Metadata } from "next";
import { COMPANY_SHARE_IMAGE } from "@/app/config";
import HazardousPanelPage, { type HazardousPanelServiceConfig } from "../HazardousPanelPage";

const title = "Zinsco Panel Replacement Los Angeles | Licensed C-10 Upgrades";
const description =
  "Licensed C-10 Zinsco & GTE Sylvania electrical panel replacement in Los Angeles. Safe visual ID, LADBS/LADWP/SCE permits & California insurance non-renewal proof.";
const canonicalUrl = "https://shaffercon.com/electrical-services/zinsco-panel-replacement-los-angeles/";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: canonicalUrl },
  openGraph: {
    type: "website",
    url: canonicalUrl,
    siteName: "Shaffer Construction",
    locale: "en_US",
    title,
    description,
    images: [COMPANY_SHARE_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [COMPANY_SHARE_IMAGE],
  },
};

const config: HazardousPanelServiceConfig = {
  slug: "zinsco-panel-replacement-los-angeles",
  breadcrumbLabel: "Zinsco panel replacement",
  eyebrow: "Los Angeles C-10 · CSLB #994593",
  h1: "Zinsco panel replacement in Los Angeles",
  serviceName: "Zinsco & GTE Sylvania Electrical Panel Replacement in Los Angeles",
  description,
  answerCapsule:
    "Zinsco and GTE Sylvania electrical panels use aluminum busbars that oxidize, overheat and melt breaker jaws onto the bus—triggering widespread California homeowners insurance non-renewal notices. Shaffer Construction (CSLB #994593) replaces obsolete Zinsco panels across Los Angeles with modern UL-listed 200A panels, NEC 250 grounding, NEC 230.67 surge protection and signed-off LADBS, LADWP or SCE permit documentation.",
  intro:
    "If a home inspector, insurance carrier or electrician flagged a Zinsco, GTE Sylvania or Kearney panel on your Los Angeles property, swapping individual breakers does not fix the aluminum busbar defect. We replace the complete panel cleanly and close out the city permit your underwriter needs.",
  visualHeading: "How to spot a Zinsco or GTE Sylvania panel safely",
  visualIntro:
    "Zinsco panels were widely installed in Southern California homes, duplexes and apartments from the 1950s through the late 1970s before GTE Sylvania acquired the line.",
  safetyWarning:
    "Never remove the screwed-on metal deadfront cover or touch exposed busbars. Open only the hinged outer door to inspect labels and breaker handles, and take clear photos with the deadfront intact.",
  visualCues: [
    {
      title: "Colored breaker toggle handles",
      text: "The most recognizable Zinsco cue is pastel or brightly colored circuit breaker toggles—blue, red, green, yellow, orange or teal—clipped horizontally onto vertical busbars.",
    },
    {
      title: "Zinsco, GTE Sylvania or Kearney labels",
      text: "Check the paper wiring diagram or stamped metal badge inside the hinged door. Panels branded GTE Sylvania, Sylvania-Zinsco or Kearney often share the same defective Zinsco busbar design.",
    },
    {
      title: "Oxidized aluminum busbar failure",
      text: "Beneath the cover, Zinsco's vertical aluminum busbars corrode and pit over decades, creating high-resistance hot spots that can weld breakers to the bus so they fail to trip during a fault.",
    },
  ],
  insuranceHeading: "California insurance non-renewal proof-of-replacement checklist",
  insuranceIntro:
    "California homeowners insurers routinely issue 30- to 60-day fix-it or non-renewal letters once an exterior or 4-point inspection identifies a Zinsco or GTE Sylvania panel. Underwriters typically clear the policy once you submit these five items:",
  insuranceChecklist: [
    {
      label: "Signed C-10 contract & permit receipt",
      detail: "Submit our CSLB #994593 written contract and city permit number immediately to request a 30–60 day underwriting extension if LADWP or SCE scheduling runs past your renewal date.",
    },
    {
      label: "Signed-off LADBS / city final inspection card",
      detail: "Insurance underwriters require proof that the local Authority Having Jurisdiction (LADBS, Santa Monica, Pasadena, Culver City, Glendale, Burbank or LA County) inspected and finaled the replacement.",
    },
    {
      label: "Itemized licensed C-10 invoice",
      detail: "Shows removal of the Zinsco / GTE Sylvania enclosure and installation of a new UL-listed 200A main panel or meter-main (Square D, Eaton or Siemens) with clean circuit directory.",
    },
    {
      label: "NEC 250 grounding & NEC 230.67 surge compliance",
      detail: "Documents two 8-foot copper ground rods, water/Ufer bonding and a Type 1 or Type 2 whole-house surge protective device required on residential service replacements.",
    },
    {
      label: "Before-and-after closed-panel photos",
      detail: "Clear daylight photos of the old Zinsco panel removed and the new labeled UL-listed panel installed with the deadfront secured.",
    },
  ],
  utilityHeading: "LADBS, LADWP & SCE spot-approval timeline",
  utilityIntro:
    "Standard 200A panel replacements in Los Angeles typically run around $4,500 when the meter stays in an existing compliant location (see our finished LA invoices below). Moving the meter to clear a 3-foot gas-meter or window rule adds utility spot approval and conduit work.",
  utilityRows: [
    [
      "Like-for-like 200A Zinsco replacement (compliant meter location)",
      "LADBS or city electrical permit + utility disconnect/reconnect coordination",
      "Typically 1–3 weeks from permit pull to final inspection",
    ],
    [
      "Meter relocation (gas-meter clearance / window conflict)",
      "LADWP Service Planning or SCE Green Book spot approval + city permit",
      "Typically 4–10+ weeks depending on utility planner queue",
    ],
    [
      "400A (Class 320) or multi-meter Zinsco bank upgrade",
      "Utility spot approval, load calculation / NEC 220.87 review + city plan check",
      "Typically 6–12+ weeks including equipment lead time",
    ],
  ],
  timelineSteps: [
    [
      "Photo review & fixed written quote",
      "Send closed-door photos of your Zinsco panel, meter wall and any nearby gas meter or windows. We confirm whether the existing location meets LADWP or SCE clearances before pricing.",
    ],
    [
      "Permit pull & utility scheduling",
      "We pull the LADBS or municipal electrical permit and coordinate utility spot approval (if needed) so you can send proof of active work to your insurer or escrow officer right away.",
    ],
    [
      "One-day cutover & grounding upgrade",
      "On replacement day, power is off while we remove the Zinsco enclosure, install the new UL-listed panel, copper grounding rods and surge protector, and test and label every circuit.",
    ],
    [
      "Final city inspection & underwriting packet",
      "We meet the city inspector for final sign-off and deliver your signed permit card, itemized C-10 invoice and completion photos for your insurance carrier.",
    ],
  ],
  faqs: [
    {
      question: "Why do California insurance companies cancel or refuse to renew homes with Zinsco panels?",
      answer: "Zinsco and GTE Sylvania panels use vertical aluminum busbars that oxidize and overheat over time, allowing breaker jaws to melt and fuse to the busbar. Because a breaker can fail to trip during an overload or short circuit—even when the toggle is switched off—most California homeowners insurers classify Zinsco panels as an unacceptable fire risk.",
    },
    {
      question: "Can I just replace the breakers in a Zinsco panel instead of the whole panel?",
      answer: "No. The primary failure point is the aluminum busbar inside the Zinsco enclosure itself, not just the individual breakers. Aftermarket replacement breakers do not eliminate busbar pitting or overheating and will not satisfy California insurance underwriting or escrow inspection requirements.",
    },
    {
      question: "How much does Zinsco panel replacement cost in Los Angeles?",
      answer: "A standard 200A panel replacement in Los Angeles is typically around $4,500 when the meter remains in an existing compliant location, covering the new UL-listed panel, grounding, whole-house surge protector, permit and inspection coordination. Relocating the meter for LADWP or SCE clearances, trenching, subpanels or stucco patching adds separate scope that we itemize clearly upfront.",
    },
    {
      question: "How long will power be off during a Zinsco panel replacement?",
      answer: "For a standard single-family panel swap in place, power is typically off for 4 to 8 hours during the single-day cutover and restored the same evening once the new panel is landed and tested.",
    },
    {
      question: "What if my insurance non-renewal deadline is only 30 days away?",
      answer: "Call (323) 642-8509 immediately and share your carrier's deadline letter. Once we issue a signed CSLB #994593 contract and pull the city electrical permit, many California insurers grant a 30- to 60-day extension while utility reconnect and final inspection finish.",
    },
  ],
  siblingLink: {
    href: "/electrical-services/federal-pacific-panel-replacement-los-angeles/",
    label: "Federal Pacific (FPE Stab-Lok) panel replacement in Los Angeles",
  },
  videos: [
    {
      id: "p386z992vmc",
      title: "How to Identify Zinsco and Federal Pacific Stab-Lok Panels in Los Angeles",
      description:
        "Learn how to spot Zinsco, GTE Sylvania and Federal Pacific Stab-Lok panel markings safely without removing the deadfront cover—and why swapping breakers does not cure busbar damage.",
      thumbnailUrl: "https://shaffercon.com/images/field/panel-960.webp",
      uploadDate: "2027-01-02T09:49:18+00:00",
      duration: "PT1M20S",
      durationLabel: "1:20 · Safe visual ID guide",
    },
  ],
};

export default function ZinscoPanelReplacementPage() {
  return <HazardousPanelPage config={config} />;
}
