import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, Phone, Plus, ShieldCheck } from "lucide-react";
import { ASSET_PATH, CSLB_LOOKUP, telHref } from "@/app/config";
import { getSiteConfig } from "@/lib/db";
import { BreadcrumbSchema } from "@/app/components/schemas/BreadcrumbSchema";
import { FAQPageSchema } from "@/app/components/schemas/FAQPageSchema";
import { ServiceSchema } from "@/app/components/schemas/ServiceSchema";
import s from "@/app/electrical-services/HazardousPanelPage.module.css";

const title = "Pre & Post Energy Audit M&V Electrical Logging California | ASHRAE & Rebates";
const description =
  "Licensed California C-10 pre- and post-retrofit electrical Measurement & Verification (M&V) logging with calibrated AEMC PEL 103 meters for ESCOs, ASHRAE Level 2 audits & utility rebates.";
const canonicalUrl = "https://shaffercon.com/electrical-load-studies/energy-audit-mv-logging-california/";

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
    images: [{ url: "https://shaffercon.com/images/field/livetest-960.webp", width: 960, height: 720, alt: "Licensed California C-10 technician installing calibrated electrical M&V data logger" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["https://shaffercon.com/images/field/livetest-960.webp"],
  },
};

const applications = [
  {
    title: "Chiller, VFD & HVAC retrofit M&V",
    text: "Capture calibrated 7-to-14-day pre- and post-installation kW, kWh and power factor on chillers, cooling towers, air handlers and VFD conversions to prove savings for California utility incentives.",
  },
  {
    title: "ASHRAE Level 2 / 3 & Title 24 benchmarking",
    text: "Give energy engineers real sub-metered equipment load shapes (not whole-building estimates) when utility Green Button portals cannot isolate individual mechanical panels.",
  },
  {
    title: "Commercial LED, refrigeration & heat-pump rebates",
    text: "Support ESCOs, mechanical contractors and sustainability consultants with clean 1-min or 15-min CSV datasets for LADWP, SCE, SDG&E, PG&E, SoCalREN and 3C-REN incentive verification.",
  },
];

const rows: Array<[string, string, string]> = [
  [
    "Pre-retrofit baseline logging (7–14 days)",
    "Calibrated AEMC PEL 103 installed on target chiller, compressor, lighting or mechanical feeder",
    "Establishes verified baseline kW, kWh, load factor & operating schedule before retrofit work",
  ],
  [
    "Post-retrofit verification logging (7–14 days)",
    "Matching calibrated PEL 103 deployment on identical feeder post-commissioning",
    "Proves realized kW demand reduction & kWh savings for IPMVP Option A/B & utility rebate checks",
  ],
  [
    "White-label C-10 electrical room access (statewide CA)",
    "Licensed California C-10 technicians (CSLB #994593) handle live panel PPE, CT clamping & retrieval",
    "Energy consultants and ESCOs never have to send non-C-10 staff into live 480V switchboards",
  ],
];

const checklist = [
  {
    label: "Licensed C-10 live-panel safety for non-electrical audit firms",
    detail: "ASHRAE auditors, ESCOs and mechanical engineers rely on our C-10 technicians to safely open energized 208V/480V panels, verify CT polarity live with PEL Control, and pull clean CSVs.",
  },
  {
    label: "Calibrated kW, kVA, kWh, PF & H1–H50 harmonics in one log",
    detail: "Captures both energy savings and VFD power-factor/harmonic side effects simultaneously.",
  },
  {
    label: "Non-competing statewide California field partner",
    detail: "We deliver raw 1-minute or 15-minute CSVs and executive PDF summaries directly to your engineering team—never competing for your audit, mechanical or out-of-LA construction scope.",
  },
  {
    label: "Fast scheduling across SoCal, Central CA & Bay Area",
    detail: "Standard 2-trip mobilization per logging phase across LADWP, SCE, SDG&E, PG&E and SMUD territories.",
  },
];

const faqs = [
  {
    question: "Why do California ESCOs and energy auditors hire a C-10 contractor for M&V logging?",
    answer: "Opening energized 208V or 480V commercial panels and clamping current transformers inside live switchgear requires licensed California C-10 electrical qualifications and arc-flash safety protocols. Partnering with Shaffer Construction (CSLB #994593) keeps your audit team safe, compliant and focused on engineering analysis.",
  },
  {
    question: "What interval formats do you deliver for IPMVP Option A/B or utility incentive submittals?",
    answer: "We export clean, gap-checked 1-minute or 15-minute CSV/Excel datasets (kW, kVA, kVAR, kWh, PF, phase currents and voltages) plus panel/CT installation photos and calibration details ready for utility reviewers.",
  },
  {
    question: "Can you log multiple mechanical feeders simultaneously for a multi-measure retrofit?",
    answer: "Yes. We can deploy multiple calibrated AEMC PEL 103 loggers concurrently across chillers, air handlers, lighting panels and main switchboards to keep pre- and post-retrofit schedules tight.",
  },
  {
    question: "Where in California do you provide M&V electrical logging?",
    answer: "Statewide across California—Los Angeles, Orange County, Inland Empire, San Diego, Ventura, Santa Barbara, Bakersfield, Central Coast, Central Valley, Bay Area and Sacramento.",
  },
];

export default function EnergyAuditMvLoggingPage() {
  const { phone } = getSiteConfig().contact;
  const quoteHref = "/contact-us/?service=load-study";

  return (
    <main className="sc-light">
      <ServiceSchema
        serviceName="Pre & Post Energy Audit M&V Electrical Logging (California)"
        description={description}
        areaServed="California"
        url={canonicalUrl}
      />
      <FAQPageSchema faqs={faqs} />
      <BreadcrumbSchema
        items={[
          { label: "Home", href: "/" },
          { label: "Electrical load studies", href: "/electrical-load-studies/" },
          { label: "Energy audit M&V logging" },
        ]}
      />

      <section className={`sc-dark ${s.hero}`}>
        <img
          src={ASSET_PATH("/images/field/livetest-960.webp")}
          alt="Licensed California C-10 technician installing calibrated electrical M&V data logger"
          fetchPriority="high"
        />
        <div className={`sc-shell ${s.heroInner}`}>
          <p className="sc-eyebrow">Statewide California ESCO &amp; M&amp;V Support · CSLB #994593</p>
          <h1 className="sc-display">Pre &amp; post energy audit M&amp;V electrical logging across California</h1>
          <aside className={s.capsule} aria-label="Quick answer">
            <p className={s.capsuleLabel}>California ASHRAE &amp; Rebate M&amp;V Field Partner</p>
            <p>
              California ESCOs, ASHRAE Level 2 energy auditors and mechanical contractors need calibrated pre- and
              post-retrofit kW/kWh logging to verify chiller, VFD, heat-pump and LED savings for utility rebates.
              Shaffer Construction (CSLB #994593) mobilizes licensed C-10 technicians statewide with calibrated AEMC PEL
              103 loggers to safely capture live-panel M&amp;V datasets and hand clean CSVs straight to your engineers.
            </p>
          </aside>
          <p className="sc-intro">
            Your non-competing statewide California C-10 field-metering partner for safe 480V live-panel M&amp;V logging
            and utility rebate verification.
          </p>
          <div className="sc-actions">
            <Link href={quoteHref} prefetch={false} className="sc-button">
              Request M&amp;V logging quote <ArrowRight size={18} />
            </Link>
            <a href={telHref(phone)} className="sc-button sc-button--outline">
              <Phone size={18} /> Call {phone}
            </a>
          </div>
        </div>
      </section>

      <nav aria-label="M&V logging resources" className={s.jump}>
        <div className="sc-shell">
          <Link prefetch={false} href="/electrical-load-studies/for-engineers/">White-label C-10 partner spec <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href="/power-quality-harmonic-studies/">VFD harmonics &amp; power quality <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href="/tools/green-button-load-study-calculator/">Green Button CSV calculator <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href="#questions">Common questions</Link>
        </div>
      </nav>

      <section className="sc-section sc-shell">
        <p className="sc-eyebrow">Built for ESCOs &amp; energy engineers</p>
        <h2 className="sc-heading">Where calibrated C-10 M&amp;V logging unlocks incentives</h2>
        <div className={s.grid3}>
          {applications.map((item) => (
            <article key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={`sc-section ${s.band}`}>
        <div className="sc-shell">
          <p className="sc-eyebrow">IPMVP &amp; rebate workflow</p>
          <h2 className="sc-heading">Pre- and post-retrofit logging structure</h2>
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>M&amp;V Phase</th>
                  <th>Field Execution</th>
                  <th>Deliverable Value</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([a, b, c]) => (
                  <tr key={a}>
                    <th scope="row">{a}</th>
                    <td>{b}</td>
                    <td>{c}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="sc-section sc-shell">
        <p className="sc-eyebrow">Zero-friction partner</p>
        <h2 className="sc-heading">Why California audit firms partner with Shaffer Construction</h2>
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
            <a href={CSLB_LOOKUP} target="_blank" rel="noopener noreferrer">CSLB #994593</a> (Class A, B &amp; C-10) ·
            DIR #1000065014 · Download our{" "}
            <a href="/downloads/shaffer-c10-field-metering-partner-spec-sheet.pdf" download>
              C-10 Field Metering Partner Spec Sheet (PDF)
            </a>.
          </p>
        </div>
      </section>

      <section id="questions" className={`sc-section ${s.band}`}>
        <div className={`sc-shell ${s.questions}`}>
          <div>
            <p className="sc-eyebrow">Common questions</p>
            <h2 className="sc-heading">Energy audit M&amp;V FAQ</h2>
            <div className="sc-actions">
              <Link href={quoteHref} prefetch={false} className="sc-button">Request M&amp;V quote <ArrowRight size={17} /></Link>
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
