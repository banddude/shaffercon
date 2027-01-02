import type { Metadata } from "next";
import { COMPANY_SHARE_IMAGE } from "@/app/config";
import HazardousPanelPage, { type HazardousPanelServiceConfig } from "../HazardousPanelPage";

const title = "Challenger Electrical Panel Replacement Los Angeles | Licensed C-10";
const description =
  "Licensed C-10 Challenger electrical panel replacement in Los Angeles. Safe visual ID, LADBS/LADWP/SCE permits & California insurance non-renewal clearance proof.";
const canonicalUrl = "https://shaffercon.com/electrical-services/challenger-panel-replacement-los-angeles/";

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
  slug: "challenger-panel-replacement-los-angeles",
  breadcrumbLabel: "Challenger panel replacement",
  eyebrow: "Los Angeles C-10 · CSLB #994593",
  h1: "Challenger electrical panel replacement in Los Angeles",
  serviceName: "Challenger Electrical Panel Replacement in Los Angeles",
  description,
  answerCapsule:
    "Challenger electrical panels—installed heavily in Los Angeles homes and apartments during the 1980s and 1990s (often alongside older Zinsco or Sylvania gear)—are flagged by California homeowners insurers due to overheating breaker stabs, melted bus connections and recalled 15A/20A GFCI and tandem breakers. Shaffer Construction (CSLB #994593) replaces Challenger panels across Greater Los Angeles with UL-listed 200A panels, LADBS/LADWP/SCE permits and underwriting clearance documentation.",
  intro:
    "If your insurance carrier or home inspector flagged a Challenger panel (or a side-by-side Zinsco + Challenger setup) on your Los Angeles home or multifamily property, we replace the panel cleanly—or consolidate two side-by-side panels into one modern UL-listed 200A panel—and close out the city permit your insurer requires.",
  visualHeading: "How to spot a Challenger electrical panel safely",
  visualIntro:
    "Challenger Electrical Equipment Corp. purchased the Sylvania/Zinsco line in the 1980s and manufactured load centers until Westinghouse/Eaton acquired the brand in 1994.",
  safetyWarning:
    "Never remove the screwed-on metal deadfront cover or touch exposed busbars. Open only the hinged outer door to photograph labels and breaker handles with the deadfront intact.",
  visualCues: [
    {
      title: "Challenger or GTE Sylvania door label",
      text: "Check the paper wiring label or metal stamp inside the hinged outer door for 'Challenger Electrical Equipment Corp.' or Type C / Type A breaker compatibility tables.",
    },
    {
      title: "Paired with an older Zinsco subpanel or meter main",
      text: "Many 1980s LA remodels added a Challenger load center right next to an original 1960s Zinsco panel. Combining both into a single modern 200A panel eliminates both hazards at once.",
    },
    {
      title: "Overheating stabs & recalled breakers",
      text: "Certain Challenger breakers experienced poor busbar clip tension and heat damage, leading many California underwriters to classify Challenger panels alongside Zinsco and Federal Pacific as non-renewable.",
    },
  ],
  insuranceHeading: "Los Angeles insurance non-renewal clearance checklist",
  insuranceIntro:
    "When a California insurer issues a 30- to 60-day Challenger panel non-renewal notice, underwriters clear the policy once you submit these five items:",
  insuranceChecklist: [
    {
      label: "Signed C-10 contract & permit receipt for underwriting extension",
      detail: "Submit our CSLB #994593 written contract and LADBS or city permit receipt right away if you need a 30- to 60-day carrier extension while LADWP or SCE completes reconnect.",
    },
    {
      label: "Signed-off LADBS / city final inspection card",
      detail: "Proof that LADBS, Santa Monica, Beverly Hills, Culver City, Pasadena, Glendale, Burbank or LA County inspected and signed off the completed replacement.",
    },
    {
      label: "Itemized paid C-10 invoice",
      detail: "Documents removal of the Challenger panel (and any adjacent Zinsco/obsolete subpanel) and installation of a new UL-listed 200A panel with complete typed circuit directory.",
    },
    {
      label: "NEC 250 grounding & NEC 230.67 whole-house surge",
      detail: "Verifies dual copper ground rods, water/Ufer bonding and a Type 1 or Type 2 surge protective device required on residential service replacements.",
    },
    {
      label: "Before-and-after closed-door photos",
      detail: "Daylight photos showing the old Challenger enclosure removed and the new labeled UL-listed panel installed with the deadfront secured.",
    },
  ],
  utilityHeading: "LADBS, LADWP & SCE replacement timeline in Los Angeles",
  utilityIntro:
    "A standard 200A Challenger panel swap in Los Angeles typically runs around $4,500 when the meter remains in a compliant spot. Consolidating two side-by-side panels (such as a Zinsco + Challenger) into a single 200A panel is quoted cleanly upfront from closed-door photos.",
  utilityRows: [
    [
      "Like-for-like 200A Challenger replacement (compliant location)",
      "LADBS or municipal electrical permit + utility disconnect/reconnect",
      "Typically 1–3 weeks from permit pull to final sign-off",
    ],
    [
      "Combine two side-by-side panels (e.g., Zinsco + Challenger) into one 200A panel",
      "LADBS permit, circuit consolidation, new 200A meter-main + grounding",
      "Typically 1–3 weeks (or 4–10 weeks if utility spot approval is required)",
    ],
    [
      "Meter relocation (gas-meter clearance or window conflict)",
      "LADWP Service Planning or SCE Green Book spot approval + city permit",
      "Typically 4–10+ weeks depending on utility planner queue",
    ],
  ],
  timelineSteps: [
    [
      "Closed-door photo review & fixed quote",
      "Text or email closed-door photos of your Challenger panel, main meter and adjacent wall clearances. We confirm whether a single swap or dual-panel consolidation is the cleanest option.",
    ],
    [
      "Permit pull & insurer deadline letter",
      "We pull the city electrical permit and provide a signed CSLB #994593 contract and permit number you can send your insurance agent the same week.",
    ],
    [
      "Single-day cutover & circuit labeling",
      "Power is off 4–8 hours while we remove the Challenger panel, mount the new UL-listed 200A panel, install copper grounding rods and surge protection, and restore power the same day.",
    ],
    [
      "Final city inspection & paid underwriting packet",
      "We meet the city inspector for final sign-off and deliver your signed permit card, paid itemized invoice and completion photos for your underwriter.",
    ],
  ],
  faqs: [
    {
      question: "Why are California insurance companies dropping homes with Challenger panels?",
      answer: "Challenger panels from the 1980s and 1990s share lineage with Sylvania/Zinsco designs and had documented breaker overheating and bus-clip failures. Because many California homeowners carriers now run strict underwriting blacklists, Challenger panels frequently trigger mandatory replacement or non-renewal letters.",
    },
    {
      question: "Can I just swap Eaton Type BR breakers into my Challenger panel instead of replacing it?",
      answer: "Although Eaton Type BR breakers are UL-classified as replacements for certain Challenger panels, swapping breakers rarely satisfies a California insurance non-renewal notice when the underwriter flags the Challenger enclosure and busbar itself. Full panel replacement with a signed-off city permit clears the underwriting hold permanently.",
    },
    {
      question: "Can you combine a side-by-side Zinsco and Challenger panel into one new 200A panel?",
      answer: "Yes. We routinely replace and consolidate paired Zinsco + Challenger panels in Los Angeles homes into a single modern UL-listed 200A panel with plenty of breaker spaces for EV charging and heat pumps, eliminating both legacy enclosures in one permitted project.",
    },
    {
      question: "How fast can you handle an insurance replacement deadline in Los Angeles?",
      answer: "Call (323) 642-8509 with your carrier's deadline date. For compliant in-place 200A replacements in Los Angeles, we can pull permits quickly, complete the physical cutover in one day, and give you a signed CSLB #994593 contract and permit receipt immediately to request an underwriter extension if needed.",
    },
    {
      question: "Do you replace Challenger panels outside Los Angeles?",
      answer: "Our panel replacement and electrical construction work is strictly local to Greater Los Angeles. Outside Greater Los Angeles, we mobilize statewide across California strictly for 30-day NEC 220.87 electrical load studies.",
    },
  ],
  siblingLink: {
    href: "/electrical-services/insurance-panel-replacement-los-angeles/",
    label: "Los Angeles insurance non-renewal panel replacement guide",
  },
};

export default function ChallengerPanelReplacementPage() {
  return <HazardousPanelPage config={config} />;
}
