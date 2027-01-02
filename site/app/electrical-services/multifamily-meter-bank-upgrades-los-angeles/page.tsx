import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, Phone, Plus, ShieldCheck } from "lucide-react";
import { ASSET_PATH, CSLB_LOOKUP, telHref } from "@/app/config";
import { getSiteConfig } from "@/lib/db";
import { BreadcrumbSchema } from "@/app/components/schemas/BreadcrumbSchema";
import { FAQPageSchema } from "@/app/components/schemas/FAQPageSchema";
import { ServiceSchema } from "@/app/components/schemas/ServiceSchema";
import { YouTubeVideoSection } from "@/app/components/YouTubeEmbed";
import s from "../HazardousPanelPage.module.css";

const title = "Multifamily & HOA Multi-Meter Panel Bank Upgrades Los Angeles | C-10";
const description =
  "Licensed Class A, B & C-10 multifamily 4-to-40+ unit meter bank upgrades, Zinsco/FPE apartment insurance panel replacements & HOA EV load studies across Greater Los Angeles.";
const canonicalUrl = "https://shaffercon.com/electrical-services/multifamily-meter-bank-upgrades-los-angeles/";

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
    images: [{ url: "https://shaffercon.com/images/field/metermain-960.webp", width: 960, height: 720, alt: "Multifamily electrical meter bank and service panel installation in Los Angeles" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["https://shaffercon.com/images/field/metermain-960.webp"],
  },
};

const scopes = [
  {
    title: "Obsolete Zinsco & FPE multi-meter stacks",
    text: "Replace insurance-flagged 4-gang, 6-gang, 12-gang and 24+ unit apartment meter banks across Los Angeles with EUSERC-compliant UL-listed switchgear and clean LADBS final permits.",
  },
  {
    title: "Load-study-first HOA EV & ADU capacity",
    text: "Run a 30-day NEC 220.87 PEL 103 load study on the house meter or main bus first to see if load-managed EV chargers or ADU submeters fit before paying for a full utility service upgrade.",
  },
  {
    title: "Phased cutovers built for occupied tenants",
    text: "Coordinate LADWP or SCE spot approvals, pre-wire new meter stacks alongside live gear where clearances allow, and schedule tight single-day cutovers with clear tenant notices.",
  },
];

const rows: Array<[string, string, string]> = [
  [
    "4–8 unit apartment meter bank replacement (Zinsco / FPE / corroded)",
    "LADBS / city electrical permit + LADWP or SCE multi-meter spot approval",
    "Typically 4–10 weeks engineering & gear lead; 1-day tenant cutover",
  ],
  [
    "10–40+ unit EUSERC main distribution & multi-meter stack upgrade",
    "PE single-line package, utility service planning, EUSERC gear procurement & Class A/B stucco/civil",
    "Typically 3–9+ months including gear fabrication & utility energization",
  ],
  [
    "House-panel 30-day NEC 220.87 load study for HOA EV charging",
    "Calibrated AEMC PEL 103 30-day logging + NEC 625.42 load-management sizing",
    "~5 weeks total — frequently avoids $100K+ main meter-bank replacement",
  ],
];

const checklist = [
  {
    label: "30-day NEC 220.87 baseline before ordering expensive gear",
    detail: "Many Los Angeles apartment and condo boards are told they need a $150,000+ service upgrade just to add garage EV chargers or soft-story ADUs. We measure real 30-day demand first.",
  },
  {
    label: "Commercial & habitational insurance clearance packets",
    detail: "When a commercial property carrier threatens non-renewal over Zinsco, GTE Sylvania, Federal Pacific or Challenger tenant panels, we deliver a signed CSLB #994593 contract and permit receipt immediately, followed by finaled city sign-off.",
  },
  {
    label: "Class A, B & C-10 under one Los Angeles contractor",
    detail: "Meter-bank replacements frequently trigger stucco patching, concrete pads, bollards, gas-meter clearances or trenching. Our triple-licensed team handles electrical and general building restoration cleanly.",
  },
  {
    label: "LADWP, SCE & municipal multi-meter coordination",
    detail: "Full EUSERC submittal packages, fault-current letters, utility spot approvals and inspector walk-throughs across LADBS, Santa Monica, West Hollywood, Culver City, Pasadena, Glendale, Burbank and LA County.",
  },
];

const faqs = [
  {
    question: "Can we replace a 6-gang or 12-gang Zinsco apartment meter bank without displacing tenants overnight?",
    answer: "In almost all standard Los Angeles apartment meter-bank replacements, yes. We pre-mount conduits, grounding and preparations ahead of cutover day so utility disconnect, panel swap, city inspection and re-energization finish within a single scheduled daytime window.",
  },
  {
    question: "Our apartment insurer flagged Zinsco or Federal Pacific tenant subpanels—do all units have to be replaced?",
    answer: "Typically yes when the carrier specifies removal of all obsolete brand enclosures on the property. We inspect both the exterior multi-meter stack and interior unit subpanels, give you a fixed per-unit + meter-bank quote, and issue contract/permit documentation right away so your broker can request an underwriting extension.",
  },
  {
    question: "How does a 30-day load study help an LA condo HOA add EV chargers?",
    answer: "Measuring actual 30-day 15-minute demand on the garage house panel under NEC 220.87 often proves abundant overnight capacity—letting your HOA deploy NEC 625.42 load-managed Level 2 chargers (Tesla, ChargePoint, Autel) without replacing the building's main switchgear.",
  },
  {
    question: "Do you work with Los Angeles property management companies across multiple buildings?",
    answer: "Yes. We partner with Greater Los Angeles property managers, apartment owners and HOA boards for portfolio-wide panel assessments, 30-day load studies and scheduled multi-building replacements.",
  },
  {
    question: "What area do you cover for multifamily meter-bank construction?",
    answer: "Multifamily meter-bank replacements and panel construction are performed strictly across Greater Los Angeles. Outside Greater Los Angeles, we mobilize statewide across California strictly for 30-day NEC 220.87 load studies and power quality monitoring.",
  },
];

export default function MultifamilyMeterBankPage() {
  const { phone } = getSiteConfig().contact;
  const quoteHref = "/contact-us/?service=panel_upgrades";

  return (
    <main className="sc-light">
      <ServiceSchema
        serviceName="Multifamily & HOA Multi-Meter Panel Bank Upgrades in Los Angeles"
        description={description}
        areaServed="Los Angeles"
        url={canonicalUrl}
      />
      <FAQPageSchema faqs={faqs} />
      <BreadcrumbSchema
        items={[
          { label: "Home", href: "/" },
          { label: "Panel upgrades", href: "/electrical-services/panel-upgrades/" },
          { label: "Multifamily meter banks" },
        ]}
      />

      <section className={`sc-dark ${s.hero}`}>
        <img
          src={ASSET_PATH("/images/field/metermain-960.webp")}
          alt="Multifamily electrical meter bank and service panel installation in Los Angeles"
          fetchPriority="high"
        />
        <div className={`sc-shell ${s.heroInner}`}>
          <p className="sc-eyebrow">Greater Los Angeles Multifamily · CSLB #994593 (A, B &amp; C-10)</p>
          <h1 className="sc-display">Multifamily &amp; HOA multi-meter panel bank upgrades in Los Angeles</h1>
          <aside className={s.capsule} aria-label="Quick answer">
            <p className={s.capsuleLabel}>Los Angeles Multifamily Quick Reference</p>
            <p>
              Replacing an apartment 4- to 40-unit meter bank in Los Angeles requires EUSERC-approved switchgear,
              LADWP or SCE multi-meter spot approval, LADBS permits and tight single-day tenant cutovers. Shaffer
              Construction (CSLB #994593 — Class A, B &amp; C-10) checks real capacity first with 30-day NEC 220.87
              load studies and executes permitted multi-meter replacements for Los Angeles landlords, property managers
              and HOAs.
            </p>
          </aside>
          <p className="sc-intro">
            Clearing a commercial habitational insurance non-renewal over Zinsco or Federal Pacific apartment panels—or
            upgrading an HOA garage for ADUs and EV charging? We handle multi-meter banks across Greater Los Angeles
            from engineering coordination to final city sign-off.
          </p>
          <div className="sc-actions">
            <Link href={quoteHref} prefetch={false} className="sc-button">
              Request multifamily quote <ArrowRight size={18} />
            </Link>
            <a href={telHref(phone)} className="sc-button sc-button--outline">
              <Phone size={18} /> Call {phone}
            </a>
          </div>
        </div>
      </section>

      <nav aria-label="Multifamily electrical resources" className={s.jump}>
        <div className="sc-shell">
          <Link prefetch={false} href="/tools/hoa-ev-charging/">HOA EV planner <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href="/tools/hazardous-panel-checker/">Hazardous panel checker <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href="/electrical-load-studies/hoa-multifamily-ev/">HOA load studies <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href="#timelines">Utility timelines</Link>
          <Link prefetch={false} href="#questions">Common questions</Link>
        </div>
      </nav>

      <section className="sc-section sc-shell">
        <p className="sc-eyebrow">Built for LA apartment buildings &amp; HOAs</p>
        <h2 className="sc-heading">Three ways we protect building budgets &amp; tenant uptime</h2>
        <div className={s.grid3}>
          {scopes.map((item) => (
            <article key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="timelines" className={`sc-section ${s.band}`}>
        <div className="sc-shell">
          <p className="sc-eyebrow">Permits &amp; scheduling</p>
          <h2 className="sc-heading">Los Angeles multi-meter &amp; HOA upgrade timelines</h2>
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Multifamily Scope</th>
                  <th>Utility &amp; Permitting Path</th>
                  <th>Typical Los Angeles Timeline</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([scope, path, time]) => (
                  <tr key={scope}>
                    <th scope="row">{scope}</th>
                    <td>{path}</td>
                    <td>{time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="sc-section sc-shell">
        <p className="sc-eyebrow">One-roof execution</p>
        <h2 className="sc-heading">What property managers &amp; HOA boards get</h2>
        <ul className={s.checklist}>
          {checklist.map((item) => (
            <li key={item.label}>
              <CheckCircle2 size={20} aria-hidden="true" />
              <div>
                <strong>{item.label}</strong>
                <p>{item.detail}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className={s.safetyNote}>
          <p>
            <ShieldCheck size={18} aria-hidden="true" />{" "}
            <strong>Verified Los Angeles contractor:</strong>{" "}
            <a href={CSLB_LOOKUP} target="_blank" rel="noopener noreferrer">CSLB #994593</a> (Class A, B &amp; C-10) ·
            DIR #1000065014 · See also{" "}
            <Link prefetch={false} href="/electrical-services/insurance-panel-replacement-los-angeles/">
              Los Angeles insurance panel clearance
            </Link>{" "}
            and{" "}
            <Link prefetch={false} href="/electrical-services/commercial-switchgear-upgrade-los-angeles/">
              commercial 400A–1200A switchgear upgrades
            </Link>.
          </p>
        </div>
      </section>

      <YouTubeVideoSection
        eyebrow="Watch · @shaffercon"
        heading="See how apartment EV load studies work before upgrading a meter bank"
        videos={[
          {
            id: "BkIzvO6PtMs",
            title: "What Is an Electrical Load Study? EV Chargers in Los Angeles Apartments",
            description:
              "Which panel feeds the garage? See how continuous 30-day load monitoring proves real capacity on Los Angeles apartment and HOA buildings before replacing main switchgear.",
            thumbnailUrl: "https://shaffercon.com/images/services/la-electrical-load-study.jpg",
            uploadDate: "2027-01-02T09:51:23+00:00",
            duration: "PT1M8S",
            durationLabel: "1:08 · Apartment EV load study",
          },
        ]}
      />

      <section id="questions" className={`sc-section ${s.band}`}>
        <div className={`sc-shell ${s.questions}`}>
          <div>
            <p className="sc-eyebrow">Common questions</p>
            <h2 className="sc-heading">Multifamily meter bank FAQ</h2>
            <div className="sc-actions">
              <Link href={quoteHref} prefetch={false} className="sc-button">Request a quote <ArrowRight size={17} /></Link>
              <a href={telHref(phone)} className="sc-button sc-button--outline"><Phone size={17} /> Call {phone}</a>
            </div>
          </div>
          <div>
            {faqs.map(({ question, answer }) => (
              <details key={question}>
                <summary>{question} <Plus size={20} aria-hidden="true" /></summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
