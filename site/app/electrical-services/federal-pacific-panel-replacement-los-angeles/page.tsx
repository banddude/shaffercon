import type { Metadata } from "next";
import { COMPANY_SHARE_IMAGE } from "@/app/config";
import HazardousPanelPage, { type HazardousPanelServiceConfig } from "../HazardousPanelPage";

const title = "Federal Pacific (Stab-Lok) Panel Replacement Los Angeles";
const description =
  "Licensed C-10 Federal Pacific Electric (FPE Stab-Lok) panel replacement in Los Angeles. Visual ID cues, LADBS/LADWP/SCE permits & California insurance clearance.";
const canonicalUrl = "https://shaffercon.com/electrical-services/federal-pacific-panel-replacement-los-angeles/";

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
  slug: "federal-pacific-panel-replacement-los-angeles",
  breadcrumbLabel: "Federal Pacific (Stab-Lok) replacement",
  eyebrow: "Los Angeles C-10 · CSLB #994593",
  h1: "Federal Pacific (Stab-Lok) panel replacement in Los Angeles",
  serviceName: "Federal Pacific Electric (FPE Stab-Lok) Panel Replacement in Los Angeles",
  description,
  answerCapsule:
    "Federal Pacific Electric (FPE Stab-Lok) panels are flagged across Los Angeles for documented breaker failure-to-trip rates and loose bus connections—leading to automatic California homeowners insurance denials and escrow flags. Shaffer Construction (CSLB #994593) replaces FPE Stab-Lok panels with modern UL-listed 200A panels, NEC 250 grounding, NEC 230.67 surge protection and signed-off LADBS, LADWP or SCE permits.",
  intro:
    "Federal Pacific Stab-Lok panels installed from the 1950s through the early 1980s cannot be made safe by swapping individual breakers. Our licensed Los Angeles C-10 crew handles full FPE removal, 200A UL-listed replacement, utility coordination and final permit closeout.",
  visualHeading: "How to identify a Federal Pacific (Stab-Lok) panel safely",
  visualIntro:
    "Federal Pacific Electric panels remain common in mid-century Los Angeles, Santa Monica, Westside, Pasadena and San Fernando Valley homes and multi-unit buildings.",
  safetyWarning:
    "Do not remove the metal deadfront cover or attempt to pull or reseat a Stab-Lok breaker—FPE breaker clips can loosen or arc unexpectedly. Inspect only through the hinged outer door and send closed-cover photos.",
  visualCues: [
    {
      title: "Red or orange tips on breaker handles",
      text: "Most FPE Stab-Lok breakers have distinctive red or orange plastic tips or stripes across black toggle handles, often arranged in narrow split-bus rows without a single main disconnect.",
    },
    {
      title: "“Stab-Lok” or “Federal Pacific” door label",
      text: "Look inside the hinged steel door for the words “Stab-Lok,” “Federal Pacific Electric,” “FPE” or “Federal Noark” printed on the paper circuit directory or embossed on the cover.",
    },
    {
      title: "Documented no-trip & loose-stab hazard",
      text: "Independent testing documented high failure-to-trip rates on double-pole Stab-Lok breakers under overload, along with bus-stab looseness that causes arcing, overheating or circuits staying energized when switched off.",
    },
  ],
  insuranceHeading: "California insurance non-renewal proof-of-replacement checklist",
  insuranceIntro:
    "California property insurers rarely waive a Federal Pacific Stab-Lok panel on renewal or new-policy underwriting. Gather and submit these five items after replacement to clear your policy or escrow contingency:",
  insuranceChecklist: [
    {
      label: "Signed C-10 contract & permit number",
      detail: "Send our CSLB #994593 contract and city permit receipt to your insurance agent immediately—many carriers grant a 30–60 day extension while permit and utility steps finish.",
    },
    {
      label: "Finaled LADBS or municipal inspection card",
      detail: "Proof that your local building department (LADBS, Santa Monica, Culver City, Pasadena, Beverly Hills, Glendale or LA County) inspected and approved the completed replacement.",
    },
    {
      label: "Itemized C-10 replacement invoice",
      detail: "Confirms complete removal of the Federal Pacific Stab-Lok panel and installation of a new UL-listed 200A panel or meter-main (Square D, Eaton or Siemens) with labeled circuits.",
    },
    {
      label: "Grounding & whole-house surge documentation",
      detail: "Confirms NEC Article 250 copper ground rods and water/Ufer bonding plus the NEC 230.67 Type 1 or Type 2 surge protective device required on residential service replacements.",
    },
    {
      label: "Before-and-after completion photos",
      detail: "Clear exterior/interior photos showing the old FPE Stab-Lok panel removed and the new UL-listed panel installed with the deadfront secured and circuit directory complete.",
    },
  ],
  utilityHeading: "LADBS, LADWP & SCE spot-approval timeline",
  utilityIntro:
    "In our recent Santa Monica Federal Pacific replacement (passed final inspection December 2026), a standard 200A meter and main panel replacement was $4,500—with upstairs subpanels, meter relocations or stucco patching priced transparently as separate line items.",
  utilityRows: [
    [
      "In-place 200A FPE Stab-Lok replacement (compliant meter spot)",
      "LADBS or city electrical permit + utility disconnect/reconnect",
      "Typically 1–3 weeks from permit pull to final inspection",
    ],
    [
      "FPE replacement with meter relocation (gas/window clearance)",
      "LADWP Service Planning or SCE spot approval + city electrical permit",
      "Typically 4–10+ weeks depending on utility spot queue",
    ],
    [
      "Multi-unit or 400A (Class 320) FPE service upgrade",
      "Utility spot approval, load calculation / NEC 220.87 study + plan check",
      "Typically 6–12+ weeks including switchgear lead time",
    ],
  ],
  timelineSteps: [
    [
      "Closed-door photo review & written estimate",
      "Text or email photos of the closed FPE panel door, breaker faces and exterior meter wall (including any gas meter nearby). We verify LADWP or SCE clearance rules before quoting.",
    ],
    [
      "Electrical permit & underwriting extension letter",
      "We pull the city electrical permit and coordinate utility spot review if required—giving you immediate documentation for your insurance underwriter or escrow timeline.",
    ],
    [
      "Full Stab-Lok removal & 200A cutover",
      "Our licensed C-10 electricians remove the obsolete FPE enclosure, install the new UL-listed 200A panel, upgrade grounding and surge protection, and test and label every circuit.",
    ],
    [
      "Final city inspection & proof packet",
      "We complete final city inspection and send your signed permit card, itemized invoice and completion photos so your insurer or buyer's lender can close the file.",
    ],
  ],
  faqs: [
    {
      question: "Why must a Federal Pacific (FPE Stab-Lok) panel be replaced completely instead of swapping breakers?",
      answer: "Both the Stab-Lok circuit breakers and the panel's internal bus-stab design suffer from documented failure-to-trip and loose-connection defects. Installing refurbished or aftermarket Stab-Lok breakers leaves the hazardous bus intact and is rejected by California home insurers and real estate inspectors.",
    },
    {
      question: "How much does Federal Pacific panel replacement cost in Los Angeles?",
      answer: "Our recent Santa Monica Federal Pacific replacement to a new 200A meter and main panel was $4,500, including permits and inspection coordination. Additional subpanels, moving the meter to meet LADWP or SCE clearances, underground trenching and stucco patching are quoted separately so you can see every line item before work begins.",
    },
    {
      question: "Will replacing my FPE Stab-Lok panel satisfy a California insurance non-renewal notice?",
      answer: "Yes. Replacing the Federal Pacific panel with a modern UL-listed panel under a city electrical permit—and submitting the signed final inspection card, itemized CSLB #994593 invoice and completion photos—is the standard underwriting cure required by California carriers.",
    },
    {
      question: "Can Shaffer Construction provide a fast written estimate during real estate escrow?",
      answer: "Yes. Call (323) 642-8509 or visit our realtors page with the inspection report, closed-panel photos and escrow deadline. We provide straightforward written C-10 replacement estimates without padding so buyers and sellers can resolve repair credits quickly.",
    },
    {
      question: "How long does an FPE panel replacement take with LADBS, LADWP or SCE?",
      answer: "When the meter stays in an existing compliant location, permit pull through final inspection typically takes 1 to 3 weeks, with power out for a single workday during installation. If LADWP or SCE requires a new meter spot due to gas-meter clearance or underground service upgrades, allow 4 to 10+ weeks for utility coordination.",
    },
  ],
  siblingLink: {
    href: "/electrical-services/zinsco-panel-replacement-los-angeles/",
    label: "Zinsco & GTE Sylvania panel replacement in Los Angeles",
  },
  videos: [
    {
      id: "p386z992vmc",
      title: "How to Identify Zinsco and Federal Pacific Stab-Lok Panels in Los Angeles",
      description:
        "See where to locate Federal Pacific Electric (FPE) Stab-Lok and Zinsco markings safely on a home inspection photo without removing the metal deadfront cover.",
      thumbnailUrl: "https://shaffercon.com/images/field/panel-960.webp",
      uploadDate: "2027-01-02T09:49:18+00:00",
      duration: "PT1M20S",
      durationLabel: "1:20 · Safe visual ID guide",
    },
  ],
};

export default function FederalPacificPanelReplacementPage() {
  return <HazardousPanelPage config={config} />;
}
