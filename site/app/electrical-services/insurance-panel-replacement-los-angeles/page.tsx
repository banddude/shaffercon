import type { Metadata } from "next";
import { COMPANY_SHARE_IMAGE } from "@/app/config";
import HazardousPanelPage, { type HazardousPanelServiceConfig } from "../HazardousPanelPage";

const title = "Insurance Non-Renewal Electrical Panel Replacement Los Angeles | CSLB #994593";
const description =
  "Fast Los Angeles C-10 replacement for insurance-flagged Zinsco, Federal Pacific (FPE Stab-Lok), Challenger, Sylvania & Pushmatic panels. Signed permit & underwriting packet.";
const canonicalUrl = "https://shaffercon.com/electrical-services/insurance-panel-replacement-los-angeles/";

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
  slug: "insurance-panel-replacement-los-angeles",
  breadcrumbLabel: "Insurance panel replacement",
  eyebrow: "Los Angeles Insurance Clearance · CSLB #994593",
  h1: "Insurance non-renewal electrical panel replacement in Los Angeles",
  serviceName: "Insurance Non-Renewal Electrical Panel Replacement in Los Angeles",
  description,
  answerCapsule:
    "California homeowners and commercial property insurers routinely issue 30- to 60-day non-renewal ultimatums when underwriting spots a Zinsco, GTE Sylvania, Federal Pacific Electric (FPE Stab-Lok), Challenger, Pushmatic, split-bus or fuse panel. Shaffer Construction (CSLB #994593) handles fast-turnaround permitted replacements across Greater Los Angeles—issuing a signed C-10 contract and permit receipt immediately for underwriter extensions, then delivering the finaled LADBS/city inspection card, paid invoice and completion photos.",
  intro:
    "Received a California homeowners insurance non-renewal notice or 30-day fix-it letter for your electrical panel in Los Angeles? We replace all insurer-blacklisted panels with UL-listed 200A/400A gear and package the exact documentation underwriters require to keep your policy active.",
  visualHeading: "Every electrical panel brand flagged by California insurers",
  visualIntro:
    "Underwriters across Los Angeles routinely require full panel replacement—not breaker swaps—when any of these legacy panels appear on an underwriting photo review or 4-point inspection.",
  safetyWarning:
    "Never remove the screwed-on inner deadfront cover to inspect breakers or busbars. Open only the outer hinged door and snap clear daylight photos for a same-day review.",
  visualCues: [
    {
      title: "Zinsco, GTE Sylvania & Federal Pacific (FPE Stab-Lok)",
      text: "Top two auto-non-renewal brands in California due to oxidized aluminum busbars (Zinsco colored toggles) and high breaker trip-failure rates (FPE red-tipped Stab-Lok breakers).",
    },
    {
      title: "Challenger, Pushmatic & Split-Bus Panels",
      text: "Increasingly rejected by California carriers and escrow inspectors due to overheating Challenger bus stabs, jammed 50-year-old Pushmatic push buttons, or missing single main disconnects.",
    },
    {
      title: "Fuse boxes, 60A–100A undersized & side-by-side panels",
      text: "Edison-base screw-in fuse boxes, corroded exterior cabinets, or dual side-by-side obsolete panels (such as Zinsco + Challenger) are consolidated into one clean, permitted 200A panel.",
    },
  ],
  insuranceHeading: "5-item California insurance underwriting clearance packet",
  insuranceIntro:
    "Every Los Angeles insurance panel replacement we complete includes a clean underwriting clearance packet structured for State Farm, Farmers, Mercury, AAA, Chubb, Travelers, Bamboo and California FAIR Plan reviews:",
  insuranceChecklist: [
    {
      label: "Same-week signed C-10 contract & permit receipt (for extensions)",
      detail: "If your renewal deadline is under 30 days away, send our signed CSLB #994593 contract and city permit number to your broker immediately to request a 30- to 60-day underwriting hold.",
    },
    {
      label: "Signed-off LADBS or municipal final inspection card",
      detail: "Unpermitted panel swaps get rejected by underwriters. We pull and close out the city electrical permit across LADBS, Santa Monica, Beverly Hills, Culver City, Pasadena, Glendale, Burbank, West Hollywood and LA County.",
    },
    {
      label: "Paid itemized C-10 invoice showing brand removal",
      detail: "Explicitly documents removal of the flagged Zinsco, FPE, Challenger or Pushmatic panel and installation of a new UL-listed Square D, Eaton or Siemens panel.",
    },
    {
      label: "NEC 250 grounding & NEC 230.67 whole-house surge protection",
      detail: "Documents dual 8-foot copper ground rods, cold-water/Ufer bonding and a code-required Type 1 or Type 2 surge protective device.",
    },
    {
      label: "Before-and-after closed-door photos & typed directory",
      detail: "High-resolution photos of the completed UL-listed panel, clean breaker labels and secured deadfront ready for email upload to underwriting.",
    },
  ],
  utilityHeading: "Meeting tight 30- to 60-day insurance deadlines in Los Angeles",
  utilityIntro:
    "Timing depends on whether your existing electric meter already meets LADWP or SCE clearances (3-foot radial clearance from gas meter risers and window clearances). We verify clearances from photos before quoting.",
  utilityRows: [
    [
      "Compliant meter location — 200A panel swap (Zinsco, FPE, Challenger, Pushmatic)",
      "LADBS / city electrical permit + utility disconnect/reconnect",
      "Typically 1–3 weeks total; 1-day physical cutover (4–8 hrs power off)",
    ],
    [
      "Dual side-by-side panels consolidated into one 200A panel",
      "LADBS / city permit, circuit consolidation, grounding + surge",
      "Typically 1–3 weeks if meter location is compliant",
    ],
    [
      "Meter relocation required (gas-meter or window clearance)",
      "LADWP Service Planning / SCE Green Book spot approval + city permit",
      "Typically 4–10+ weeks (send our signed contract + permit early for carrier extension)",
    ],
  ],
  timelineSteps: [
    [
      "Step 1: Send panel photos & your insurer deadline letter",
      "Email hello@shaffercon.com or call (323) 642-8509 with closed-door panel photos, meter wall photos and your carrier's exact cutoff date.",
    ],
    [
      "Step 2: Fixed quote, permit pull & extension docs",
      "We issue a fixed written quote (typical in-place 200A swap ~$4,500), pull the city permit and deliver contract/permit proof immediately so your agent can pause non-renewal.",
    ],
    [
      "Step 3: One-day permitted panel replacement",
      "Our licensed C-10 crew removes the hazardous panel(s), installs the new UL-listed 200A panel, copper grounding and surge protection, and restores power the same day.",
    ],
    [
      "Step 4: Final inspection & underwriting clearance packet",
      "We meet the city inspector for final sign-off and send you the signed permit card, paid invoice and completion photos to clear your policy.",
    ],
  ],
  faqs: [
    {
      question: "My insurer gave me less than 30 days to replace my panel—can you help?",
      answer: "Yes. Call (323) 642-8509 immediately. For compliant in-place Los Angeles panel replacements, we can often pull the permit and complete installation within 1–3 weeks. Even when LADWP or SCE requires a meter spot, providing your agent our signed CSLB #994593 contract and city permit receipt right away commonly secures a 30- to 60-day underwriting extension.",
    },
    {
      question: "Will my insurance company accept a panel replacement without a city permit?",
      answer: "Almost never. California insurance underwriters routinely ask for both a paid invoice from a licensed C-10 electrical contractor and the signed-off city final inspection card (LADBS or local municipality). Skipping the permit risks policy cancellation and resale issues.",
    },
    {
      question: "How can I check if my panel brand is on California insurance blacklists?",
      answer: "Use our free California Hazardous Electrical Panel & Insurance Risk Checker at /tools/hazardous-panel-checker/ or email closed-door photos to hello@shaffercon.com for a quick licensed C-10 verification.",
    },
    {
      question: "Do you work with Los Angeles home inspectors and insurance brokers directly?",
      answer: "Yes. Los Angeles insurance brokers, real estate agents and home inspectors regularly refer clients facing 30-day underwriting deadlines or escrow repair requests. We provide fast written quotes and clean final documentation.",
    },
    {
      question: "What geographic area do you cover for insurance panel replacements?",
      answer: "We perform residential and commercial panel replacements strictly across Greater Los Angeles (LADWP, LA-area SCE and local LA municipalities). Outside Greater Los Angeles, we mobilize statewide across California strictly for 30-day NEC 220.87 electrical load studies.",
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
        "Quick visual identification guide for California homeowners facing insurance non-renewal letters over Zinsco, GTE Sylvania or Federal Pacific Stab-Lok panels.",
      thumbnailUrl: "https://shaffercon.com/images/field/panel-960.webp",
      uploadDate: "2027-01-02T09:49:18+00:00",
      duration: "PT1M20S",
      durationLabel: "1:20 · Insurance panel ID guide",
    },
  ],
};

export default function InsurancePanelReplacementPage() {
  return <HazardousPanelPage config={config} />;
}
