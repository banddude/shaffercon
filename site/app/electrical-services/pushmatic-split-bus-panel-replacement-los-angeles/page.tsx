import type { Metadata } from "next";
import { COMPANY_SHARE_IMAGE } from "@/app/config";
import HazardousPanelPage, { type HazardousPanelServiceConfig } from "../HazardousPanelPage";

const title = "Pushmatic & Split-Bus Panel Replacement Los Angeles | C-10 Electrician";
const description =
  "Licensed C-10 Bulldog Pushmatic and split-bus electrical panel replacement in Los Angeles. Safe visual ID, LADBS/LADWP/SCE permits & insurance underwriting proof.";
const canonicalUrl = "https://shaffercon.com/electrical-services/pushmatic-split-bus-panel-replacement-los-angeles/";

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
  slug: "pushmatic-split-bus-panel-replacement-los-angeles",
  breadcrumbLabel: "Pushmatic & split-bus replacement",
  eyebrow: "Los Angeles C-10 · CSLB #994593",
  h1: "Pushmatic & split-bus panel replacement in Los Angeles",
  serviceName: "Bulldog Pushmatic & Split-Bus Electrical Panel Replacement in Los Angeles",
  description,
  answerCapsule:
    "Bulldog / I-T-E Pushmatic push-button panels and pre-1981 split-bus electrical panels lack a single main disconnect, use grease-hardened 50- to 70-year-old mechanisms that stick when reset, and have zero modern AFCI/GFCI support—causing failed home inspections and Los Angeles homeowners insurance denials. Shaffer Construction (CSLB #994593) replaces obsolete Pushmatic and split-bus panels across Greater Los Angeles with modern single-main UL-listed 200A panels and signed-off city permits.",
  intro:
    "Common in mid-century Los Angeles homes from Silver Lake, Los Feliz and Hollywood to Westwood, Culver City and the San Fernando Valley, Bulldog Pushmatic and split-bus panels are long past their service life. We upgrade them cleanly to a modern single-main 200A panel with full permits.",
  visualHeading: "How to spot a Pushmatic or split-bus panel safely",
  visualIntro:
    "Pushmatic (manufactured by Bulldog Electric Products and later I-T-E / Gould) and split-bus load centers were popular across Southern California from the 1950s into the late 1970s.",
  safetyWarning:
    "Never remove the metal deadfront cover or force a stuck push-button breaker. Open only the outer hinged door to inspect labels and take clear photos.",
  visualCues: [
    {
      title: "Push-button breakers with ON/OFF flags",
      text: "Instead of toggle levers, Pushmatic breakers operate like click-in push buttons with tiny printed 'ON' or 'OFF' status windows—often jammed or brittle after 50+ years.",
    },
    {
      title: "Split-bus design with no single main breaker",
      text: "Older Pushmatic and split-bus panels rely on up to six upper-section breakers ('Rule of Six') to shut off the home—including a 'Lighting Main' breaker feeding the lower bus—with no single main shutoff.",
    },
    {
      title: "Obsolete parts & zero modern protection",
      text: "Genuine new Pushmatic breakers have been out of production for decades, aftermarket units are expensive, and the panel cannot accept modern AFCI/GFCI breakers or high-draw EV circuits safely.",
    },
  ],
  insuranceHeading: "Los Angeles escrow & insurance clearance checklist",
  insuranceIntro:
    "Insurance underwriters and buyers' home inspectors routinely flag Pushmatic and split-bus panels because they lack a single main disconnect and exceed 40–50 years of age. Clearing underwriting or escrow requires:",
  insuranceChecklist: [
    {
      label: "Signed C-10 contract & city permit number",
      detail: "Provides immediate proof to your Los Angeles insurance agent or escrow officer that a licensed CSLB #994593 contractor has scheduled the upgrade.",
    },
    {
      label: "New single-main UL-listed 200A panel",
      detail: "Replaces the Rule-of-Six split bus or push-button load center with a modern single main breaker (Square D, Eaton or Siemens) and a typed circuit directory.",
    },
    {
      label: "NEC 250 grounding & NEC 230.67 surge compliance",
      detail: "Includes dual 8-foot copper ground rods, cold-water/Ufer bonding and a whole-house Type 1 or Type 2 surge protective device.",
    },
    {
      label: "Signed-off LADBS or municipal final inspection card",
      detail: "Required by California insurers and lenders to verify permitted completion across LADBS, Santa Monica, Pasadena, Burbank, Glendale, Culver City or LA County.",
    },
    {
      label: "Itemized paid C-10 invoice & completion photos",
      detail: "Before-and-after closed-panel documentation packaged cleanly for your insurance underwriter or real estate closing file.",
    },
  ],
  utilityHeading: "LADBS, LADWP & SCE upgrade timeline in Los Angeles",
  utilityIntro:
    "Because many Pushmatic and split-bus panels are paired with undersized 60A–100A services, replacing the panel is also the ideal time to verify overhead/underground clearances and step up to 200A capacity for EV chargers and heat pumps.",
  utilityRows: [
    [
      "100A/125A Pushmatic swap to modern 200A single-main (compliant location)",
      "LADBS or city electrical permit + LADWP/SCE disconnect/reconnect",
      "Typically 1–3 weeks from permit pull to final inspection",
    ],
    [
      "Split-bus meter-main relocation (gas-meter clearance or window conflict)",
      "LADWP Service Planning or SCE Green Book spot approval + city permit",
      "Typically 4–10+ weeks depending on utility planner schedule",
    ],
    [
      "Upgrading from 60A/100A underground service to 200A/400A",
      "Utility service upgrade engineering, trenching (if required) + city permit",
      "Typically 6–12+ weeks including utility release",
    ],
  ],
  timelineSteps: [
    [
      "Photo review & clearance verification",
      "Send closed-door photos of your Pushmatic or split-bus panel, electric meter and any nearby gas meter or windows so we can quote accurately upfront.",
    ],
    [
      "Permit pull & utility coordination",
      "We pull the LADBS or local city permit and submit LADWP or SCE spot approval if a meter relocation is required.",
    ],
    [
      "One-day panel replacement & single-main upgrade",
      "Our C-10 crew removes the obsolete push-button or split-bus enclosure, installs your new UL-listed single-main panel, upgrades grounding and surge protection, and restores power the same day.",
    ],
    [
      "Final city sign-off & clearance packet",
      "We meet the city inspector for final approval and hand over your signed permit card, paid itemized invoice and labeled circuit directory.",
    ],
  ],
  faqs: [
    {
      question: "Are Bulldog Pushmatic panels considered a fire hazard in Los Angeles?",
      answer: "While Pushmatic panels did not suffer the same systemic busbar melting as Zinsco or Federal Pacific Stab-Lok, their 50- to 70-year-old grease-lubricated push-button mechanisms frequently jam, fail to reset, or trip sluggishly, and they lack modern AFCI/GFCI protection. Most California insurers and home inspectors recommend full replacement.",
    },
    {
      question: "Why do home inspectors flag split-bus electrical panels?",
      answer: "Split-bus panels were disallowed for new installations after the 1981 NEC because they have no single main disconnect breaker—requiring someone in an emergency to throw up to six separate breakers—and the upper section can be overloaded if past remodels added circuits improperly.",
    },
    {
      question: "How much does Pushmatic or split-bus panel replacement cost in Los Angeles?",
      answer: "A standard 200A panel replacement in a compliant Los Angeles meter location typically runs around $4,500, including the new UL-listed single-main panel, grounding, whole-house surge protector, permit and inspection coordination. Meter relocations, stucco repair or underground trenching are itemized separately upfront.",
    },
    {
      question: "Can I add an EV charger or ADU to an existing Pushmatic or split-bus panel?",
      answer: "In almost all cases, no. Pushmatic panels have obsolete breaker availability and limited ampacity. Upgrading to a modern 200A single-main panel gives you safe breaker space, modern GFCI/AFCI compliance and reliable capacity for Level 2 EV charging and all-electric appliances.",
    },
    {
      question: "What areas do you serve for Pushmatic and split-bus panel replacements?",
      answer: "Shaffer Construction performs residential and commercial panel replacements strictly across Greater Los Angeles. Outside Greater Los Angeles, we mobilize statewide across California strictly for 30-day NEC 220.87 electrical load studies.",
    },
  ],
  siblingLink: {
    href: "/electrical-services/challenger-panel-replacement-los-angeles/",
    label: "Challenger electrical panel replacement in Los Angeles",
  },
};

export default function PushmaticPanelReplacementPage() {
  return <HazardousPanelPage config={config} />;
}
