import type { Metadata } from "next";
import { COMPANY_SHARE_IMAGE } from "@/app/config";
import HazardousPanelPage, { type HazardousPanelServiceConfig } from "../HazardousPanelPage";

const title = "Commercial 400A–1200A Switchgear Upgrades Los Angeles | Load Study First";
const description =
  "Licensed Class A, B & C-10 commercial 400A, 800A & 1200A switchgear and service upgrades in Los Angeles—plus 30-day NEC 220.87 load studies to prove if you can avoid an upgrade.";
const canonicalUrl = "https://shaffercon.com/electrical-services/commercial-switchgear-upgrade-los-angeles/";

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
  slug: "commercial-switchgear-upgrade-los-angeles",
  breadcrumbLabel: "Commercial switchgear upgrades",
  eyebrow: "Los Angeles Commercial C-10 · CSLB #994593",
  h1: "Commercial 400A–1200A switchgear upgrades in Los Angeles",
  serviceName: "Commercial 400A–1200A Switchgear & Service Upgrades in Los Angeles",
  description,
  answerCapsule:
    "Upgrading a commercial 400A, 800A or 1200A switchboard in Los Angeles requires LADWP or SCE engineering release, LADBS plan check, UL-listed switchgear procurement and staged weekend shutdowns—often costing $50,000 to $250,000+ and 6–12+ months. Before committing to new gear, Shaffer Construction (CSLB #994593 — Class A, B & C-10) runs a 30-day NEC 220.87 AEMC PEL 103 load study to prove whether your existing switchboard already has spare capacity, and executes turnkey switchgear replacements across Greater Los Angeles when an upgrade is truly required.",
  intro:
    "Adding commercial EV chargers, restaurant kitchens, HVAC chillers, medical imaging or heavy industrial machinery in Los Angeles? We check real 30-day switchgear capacity first so you never pay for an unnecessary service upgrade—and when you do need 400A, 800A or 1200A gear, our Class A, B & C-10 team handles the entire Los Angeles buildout.",
  visualHeading: "Load study first vs. full commercial switchgear replacement",
  visualIntro:
    "Half the commercial buildings told they need a $100,000+ switchgear upgrade based on paper nameplate math actually have 100A–300A+ of unused headroom verified by a 30-day NEC 220.87 study.",
  safetyWarning:
    "Never open energized 208V or 480V commercial switchboards without qualified C-10 personnel, arc-flash PPE and utility coordination.",
  visualCues: [
    {
      title: "Option 1: Prove spare headroom with a 30-day NEC 220.87 load study",
      text: "Calibrated AEMC PEL 103 logging records 2,880 continuous 15-minute intervals. If (Peak Demand × 1.25) + New Load stays under your existing main breaker rating, you avoid utility transformer waits and six-figure switchgear swaps.",
    },
    {
      title: "Option 2: 400A / 800A / 1200A commercial switchgear upgrade (Greater LA)",
      text: "When a building truly lacks capacity—or houses obsolete Zinsco, FPE or unserviceable commercial gear—we execute turnkey LADWP/SCE service planning, trenching/civil (Class A), gear installation and weekend cutovers.",
    },
    {
      title: "Option 3: Load management & phased EV/equipment deployment",
      text: "Combining verified 30-day load study data with NEC 625.42 EV load management (Tesla, ChargePoint, BTC Power, Autel) often doubles charger count on an existing 400A–800A switchboard.",
    },
  ],
  insuranceHeading: "Turnkey commercial switchgear scope in Greater Los Angeles",
  insuranceIntro:
    "When a 400A to 1200A commercial service upgrade is unavoidable in Los Angeles, clean coordination across utility engineering, city plan check and gear lead times prevents multi-month project stalls:",
  insuranceChecklist: [
    {
      label: "30-day NEC 220.87 baseline & PE engineering handoff",
      detail: "Establishes verified existing demand data for your electrical engineer of record's single-line diagram, fault-current, coordination and arc-flash study.",
    },
    {
      label: "LADWP / SCE / municipal service planning & ESR coordination",
      detail: "Manages utility load letters, spot approvals, EUSERC meter-section clearances, vault/transformer upgrades and energization scheduling.",
    },
    {
      label: "Class A civil, trenching & concrete pads",
      detail: "Because Shaffer Construction holds Class A General Engineering, Class B General Building and Class C-10 Electrical under CSLB #994593 (plus DIR #1000065014), conduit trenching and pad work stay under one roof.",
    },
    {
      label: "UL-listed switchgear procurement & submittals",
      detail: "Coordinates EUSERC-compliant 400A, 600A, 800A and 1200A+ main distribution switchboards, CT cabinets and bussed gutter assemblies early to protect tenant move-in dates.",
    },
    {
      label: "Weekend / off-hours staged cutover & testing",
      detail: "Plans temporary power or off-hours shutdowns so retail, medical, office and warehouse tenants stay operational with minimal downtime.",
    },
  ],
  utilityHeading: "Typical Los Angeles commercial switchgear & load-study timelines",
  utilityIntro:
    "Compare the timeline of proving existing headroom via a 30-day NEC 220.87 study against a full commercial utility service upgrade in LADWP or SCE territory.",
  utilityRows: [
    [
      "30-day NEC 220.87 PEL 103 load study (available statewide across CA)",
      "Licensed C-10 logger install + 2,880 15-min intervals + CSV/PDF submittal",
      "~5 weeks total (30 days recording + rapid mobilization & report)",
    ],
    [
      "400A–800A commercial switchboard replacement in place (Greater LA)",
      "LADBS plan check, EUSERC gear procurement, LADWP/SCE disconnect & weekend cutover",
      "Typically 3–6+ months depending on gear lead time & utility queue",
    ],
    [
      "800A–1200A+ commercial service expansion with new transformer (Greater LA)",
      "PE stamped drawings, LADWP/SCE service engineering, civil trenching & energization",
      "Typically 6–12+ months including utility engineering & switchgear fabrication",
    ],
  ],
  timelineSteps: [
    [
      "Site walk & load-study feasibility check",
      "We inspect your existing switchboard nameplate, main breaker rating and planned tenant/EV/HVAC loads—and tell you honestly whether a 30-day load study can avoid a gear upgrade.",
    ],
    [
      "30-day PEL 103 metering or PE submittal coordination",
      "If spare capacity is likely, we mobilize AEMC PEL 103 loggers immediately. If an upgrade is required, we coordinate directly with your PE, LADBS and LADWP/SCE.",
    ],
    [
      "Gear procurement, civil prep & pre-wiring",
      "We complete conduit rough-in, grounding, concrete pads and feeder pulls ahead of shutdown day so outage time stays tight.",
    ],
    [
      "Off-hours cutover, inspection & energization",
      "We execute the staged shutdown, verify phase rotation and torque, pass city and utility inspections, and deliver clean closeout records.",
    ],
  ],
  faqs: [
    {
      question: "Can a 30-day NEC 220.87 load study really avoid a $100K+ commercial switchgear upgrade?",
      answer: "Yes—frequently. Standard nameplate calculations assume every piece of equipment runs simultaneously, which dramatically overstates actual peak demand. Measuring continuous 15-minute intervals for 30 days under NEC 220.87 often proves 100A–300A+ of existing spare capacity for EV chargers, commercial kitchens or HVAC additions without upgrading switchgear.",
    },
    {
      question: "How long does a 400A to 800A commercial switchgear upgrade take in Los Angeles?",
      answer: "Plan for 3 to 12+ months depending on EUSERC switchboard fabrication lead times, LADBS plan check and whether LADWP or SCE needs to upgrade the serving transformer or underground vault. Starting with a 30-day load study often saves half a year when spare headroom exists.",
    },
    {
      question: "Do you handle commercial EV charging and switchgear upgrades under one license?",
      answer: "Yes. Shaffer Construction holds California CSLB #994593 (Class A General Engineering, Class B General Building & Class C-10 Electrical) and DIR #1000065014, handling 30-day load studies, commercial switchgear upgrades, civil trenching and EV charger installations (Tesla, ChargePoint, BTC Power, Autel) in Greater Los Angeles.",
    },
    {
      question: "Can you schedule commercial switchgear cutovers on weekends or overnight?",
      answer: "Yes. We coordinate utility disconnects, city inspections and staged off-hours or weekend shutdowns to minimize disruption for occupied commercial, retail, medical and multifamily buildings.",
    },
    {
      question: "Do you perform commercial switchgear upgrades outside Greater Los Angeles?",
      answer: "Commercial switchgear construction and panel upgrades are performed strictly within Greater Los Angeles. For properties anywhere else in California—Orange County, Inland Empire, San Diego, Ventura, Santa Barbara, Bakersfield, Bay Area and Sacramento—we mobilize statewide strictly for 30-day NEC 220.87 electrical load studies.",
    },
  ],
  siblingLink: {
    href: "/electrical-load-studies/",
    label: "30-day NEC 220.87 electrical load studies (statewide California)",
  },
  videos: [
    {
      id: "dE7XTJSTcbs",
      title: "Can LADWP or Edison Bills Replace an Electrical Load Study in LA?",
      description:
        "Before committing to a $100K+ commercial switchgear upgrade in Los Angeles, see which LADWP or SCE demand numbers qualify under NEC 220.87 and when a 30-day logger is required.",
      thumbnailUrl: "https://shaffercon.com/images/field/metermain-960.webp",
      uploadDate: "2027-01-02T09:54:49+00:00",
      duration: "PT1M16S",
      durationLabel: "1:16 · Utility bills vs. 30-day study",
    },
  ],
};

export default function CommercialSwitchgearUpgradePage() {
  return <HazardousPanelPage config={config} />;
}
