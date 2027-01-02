import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, Phone, Plus, ShieldCheck } from "lucide-react";
import { ASSET_PATH, CSLB_LOOKUP, telHref } from "@/app/config";
import { getSiteConfig } from "@/lib/db";
import { BreadcrumbSchema } from "@/app/components/schemas/BreadcrumbSchema";
import { FAQPageSchema } from "@/app/components/schemas/FAQPageSchema";
import { ServiceSchema } from "@/app/components/schemas/ServiceSchema";
import s from "@/app/electrical-services/HazardousPanelPage.module.css";

const title = "Power Quality Analysis & Harmonic Studies California | C-10 PEL 103 Monitoring";
const description =
  "Licensed C-10 power quality & IEEE 519 harmonic monitoring statewide across California. Diagnose nuisance breaker trips, voltage sags, hot neutrals & power-factor penalties with AEMC PEL 103.";
const canonicalUrl = "https://shaffercon.com/power-quality-harmonic-studies/";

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
    images: [{ url: "https://shaffercon.com/images/field/recorder-960.webp", width: 960, height: 720, alt: "Calibrated 3-phase power quality and harmonic logger installed on a California commercial switchboard" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["https://shaffercon.com/images/field/recorder-960.webp"],
  },
};

const sectors = [
  {
    title: "Film, soundstage & post-production studios",
    text: "Diagnose LED wall and stage dimmer triplen harmonics (3rd/9th/15th), neutral overheating, studio voltage sags and equipment resets across Burbank, Hollywood, Culver City and Santa Monica.",
  },
  {
    title: "CNC shops, aerospace & VFD manufacturing",
    text: "Isolate 6-pulse VFD 5th/7th harmonic distortion, nuisance main/feeder breaker trips, phase imbalance and utility low power-factor penalties across SoCal, Inland Empire, Central Valley and Bay Area plants.",
  },
  {
    title: "Medical & dental imaging suites (MRI / CT / CBCT)",
    text: "Capture multi-day baseline RMS voltage stability, phase balance and H1–H50 harmonics required before OEM imaging commissioning or to trace intermittent scanner faults.",
  },
  {
    title: "Commercial EV fast chargers & solar / BESS",
    text: "Verify inverter and DC fast charger harmonic profiles, phase symmetry and continuous NEC 220.87 demand headroom across LADWP, SCE, SDG&E, PG&E and SMUD.",
  },
  {
    title: "Commercial kitchens & cold storage",
    text: "Pinpoint compressor start sags, reactive kVAR utility surcharges and asymmetric 208V/480V panel loading before replacing switchgear or breakers.",
  },
  {
    title: "Server rooms, offices & UPS systems",
    text: "Track unexpected UPS battery transfers, high neutral currents from switch-mode power supplies and intermittent utility sags with timestamped 3-phase logs.",
  },
];

const matrixRows: Array<[string, string, string]> = [
  [
    "Nuisance breaker trips or VFD faults",
    "Unbalanced phases, harmonic current distortion, loose lugs or momentary bus voltage sags",
    "7–14 day continuous L1/L2/L3 RMS current, voltage & H1–H50 THD logging correlated to exact trip timestamps",
  ],
  [
    "Hot neutral conductor or humming transformer",
    "Triplen harmonics (3rd, 9th, 15th) from LED drivers, dimmers & server power supplies stacking on shared neutral",
    "Direct neutral RMS current measurement + individual H1–H50 harmonic spectrum breakdown for K-factor or filter sizing",
  ],
  [
    "Utility low power-factor surcharge / kVA limit",
    "Inductive motor lag (compressors/chillers) or harmonic distortion depressing True Power Factor below 0.85–0.90",
    "14–30 day True PF vs. Displacement PF, kW, kVA & reactive kVAR profile separating capacitor vs. harmonic-filter solutions",
  ],
  [
    "Voltage sags / flickering / UPS transfers",
    "Upstream utility grid dips during CA heatwaves vs. internal chiller, elevator or CNC motor inrush",
    "Continuous L-L & L-N RMS voltage vs. current correlation proving whether the disturbance originates utility-side or inside your building",
  ],
  [
    "Pre-commissioning IEEE 519 & NEC 220.87 check",
    "OEM imaging/VFD/EV warranty requirements or utility interconnection harmonic thresholds at PCC",
    "Calibrated AEMC PEL 103 7–30 day CSV/PDF dataset handed directly to your electrical PE for ETAP/SKM modeling or stamped review",
  ],
];

const deliverables = [
  {
    label: "Calibrated AEMC PEL 103 3-phase field deployment (statewide CA)",
    detail: "Licensed California C-10 technicians (CSLB #994593) safely clamp flexible Rogowski current sensors and voltage leads on 120/208V or 277/480V switchboards up to 2000A+.",
  },
  {
    label: "Live on-site phasor & CT polarity verification (PEL Control)",
    detail: "Verified on day one with our in-house PEL Control iOS app—confirming live 3-phase phasor rotation, real-time H1–H50 harmonics and zero reversed CTs before leaving the electrical room.",
  },
  {
    label: "H1–H50 harmonics, True PF / DPF, kW, kVA, kVAR & neutral current",
    detail: "Logs continuous 1-minute or 15-minute intervals over 7 to 30 days so intermittent shift-dependent problems never hide from a 10-minute clamp-meter visit.",
  },
  {
    label: "Clean CSV + executive PDF diagnostic summary",
    detail: "Includes peak timestamps, voltage min/max bands, phase-imbalance summary, IEEE 519 voltage THD reference comparison and raw interval CSV ready for your PE, equipment vendor or utility rep.",
  },
  {
    label: "Honest scope boundary (no unnecessary construction upsells)",
    detail: "Outside Greater Los Angeles, we mobilize statewide strictly for power quality monitoring and 30-day load studies—giving your local electrician or PE clean, unbiased field data. Inside Greater LA, our Class A, B & C-10 crew can also execute remediation if requested.",
  },
];

const faqs = [
  {
    question: "What does an AEMC PEL 103 power quality and harmonic study actually measure?",
    answer: "Our calibrated AEMC PEL 103 3-phase power quality loggers continuously record L-L and L-N RMS voltage, L1/L2/L3 and neutral current, H1–H50 voltage and current harmonics (THD-F, THD-R and individual harmonic orders), live 3-phase phasors, True and Displacement Power Factor, and kW/kVA/kVAR demand across 7 to 30 continuous days.",
  },
  {
    question: "Does Shaffer Construction travel statewide across California for power quality monitoring?",
    answer: "Yes. Just like our 30-day NEC 220.87 load studies, power quality monitoring requires only two scheduled site trips (day-one logger installation and end-of-study removal), making it straightforward to mobilize statewide across Los Angeles, Orange County, Inland Empire, San Diego, Ventura, Santa Barbara, Bakersfield, Bay Area and Sacramento. Physical electrical repairs stay local to Greater Los Angeles.",
  },
  {
    question: "How is a power quality study different from an NEC 220.87 electrical load study?",
    answer: "An NEC 220.87 load study focuses on 30-day maximum 15-minute demand to prove spare service amperage for new permits. A power quality study adds H1–H50 harmonic analysis, power-factor/kVAR auditing, neutral current tracking and continuous RMS voltage monitoring to diagnose nuisance trips, hot transformers, equipment resets and utility power-factor penalties—and we can capture both in a single 30-day deployment.",
  },
  {
    question: "Can you prove whether our voltage sags are caused by LADWP, SCE, PG&E or our own building?",
    answer: "Yes. By logging 3-phase RMS voltage simultaneously with main-service current over 7 to 14 days, we can see whether voltage drops coincide with your own internal motor/chiller surges or occur with flat internal current—giving you timestamped CSV/PDF evidence to hand to your utility.",
  },
  {
    question: "Do you provide PE-stamped IEEE 519 ETAP modeling or high-speed microsecond transient capture?",
    answer: "Our C-10 field team provides calibrated multi-day continuous RMS, power-factor, phase-imbalance and H1–H50 harmonic monitoring using AEMC PEL 103 loggers. When a project requires PE-stamped IEEE 519 ETAP/SKM computer modeling or sub-cycle microsecond transient oscilloscope capture, we hand our clean field dataset directly to your electrical PE or NETA testing partner.",
  },
  {
    question: "How much does a 7- to 30-day power quality study cost in California?",
    answer: "Single-point monitoring in Los Angeles typically starts around $2,100, with statewide California mobilization quoted transparently upfront based on distance, number of monitored switchboards/feeders and duration (7, 14 or 30 days).",
  },
];

export default function PowerQualityHarmonicStudiesPage() {
  const { phone } = getSiteConfig().contact;
  const quoteHref = "/contact-us/?service=load-study";

  return (
    <main className="sc-light">
      <ServiceSchema
        serviceName="Power Quality Analysis & Harmonic Studies (California)"
        description={description}
        areaServed="California"
        url={canonicalUrl}
      />
      <FAQPageSchema faqs={faqs} />
      <BreadcrumbSchema
        items={[
          { label: "Home", href: "/" },
          { label: "Electrical load studies", href: "/electrical-load-studies/" },
          { label: "Power quality & harmonic studies" },
        ]}
      />

      <section className={`sc-dark ${s.hero}`}>
        <img
          src={ASSET_PATH("/images/field/recorder-960.webp")}
          alt="Calibrated 3-phase power quality and harmonic data logger installed on a California commercial switchboard"
          fetchPriority="high"
        />
        <div className={`sc-shell ${s.heroInner}`}>
          <p className="sc-eyebrow">Statewide California Monitoring · CSLB #994593 (A, B &amp; C-10)</p>
          <h1 className="sc-display">Power quality &amp; harmonic studies across California</h1>
          <aside className={s.capsule} aria-label="Quick answer">
            <p className={s.capsuleLabel}>California C-10 Power Quality Quick Reference</p>
            <p>
              A calibrated 7- to 30-day AEMC PEL 103 power quality study isolates nuisance breaker trips, voltage sags,
              overheating neutrals, IEEE 519 H1–H50 harmonics and LADWP/SCE/PG&amp;E/SDG&amp;E/SMUD power-factor
              penalties. Shaffer Construction (CSLB #994593) mobilizes licensed C-10 technicians statewide across
              California for 2-trip continuous 3-phase logging and delivers clean CSV/PDF diagnostic reports.
            </p>
          </aside>
          <p className="sc-intro">
            Stop guessing at intermittent breaker trips, hot transformers, VFD faults or utility power-factor
            surcharges. We record 7 to 30 continuous days of 3-phase RMS voltage, current, neutral load, power factor and
            H1–H50 harmonics anywhere in California.
          </p>
          <div className="sc-actions">
            <Link href={quoteHref} prefetch={false} className="sc-button">
              Request power quality study quote <ArrowRight size={18} />
            </Link>
            <a href={telHref(phone)} className="sc-button sc-button--outline">
              <Phone size={18} /> Call {phone}
            </a>
          </div>
        </div>
      </section>

      <nav aria-label="Power quality resources" className={s.jump}>
        <div className="sc-shell">
          <Link prefetch={false} href="/tools/power-quality-harmonics-checker/">
            Free IEEE 519 &amp; PF checker <ArrowUpRight size={16} />
          </Link>
          <Link prefetch={false} href="#sectors">California facilities</Link>
          <Link prefetch={false} href="#diagnostics">Symptom matrix</Link>
          <Link prefetch={false} href="#deliverables">PEL 103 deliverables</Link>
          <Link prefetch={false} href="/pel-control/">
            PEL Control iOS app <ArrowUpRight size={16} />
          </Link>
          <Link prefetch={false} href="#questions">Common questions</Link>
        </div>
      </nav>

      <section id="sectors" className="sc-section sc-shell">
        <p className="sc-eyebrow">Where we deploy statewide</p>
        <h2 className="sc-heading">California facilities that rely on PEL 103 diagnostics</h2>
        <p className="sc-intro">
          A 10-minute handheld meter check misses shift-dependent harmonics and intermittent dips. Continuous 7- to
          30-day logging captures the exact failure window across commercial, industrial and studio environments.
        </p>
        <div className={s.grid3}>
          {sectors.map((item) => (
            <article key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="diagnostics" className={`sc-section ${s.band}`}>
        <div className="sc-shell">
          <p className="sc-eyebrow">Symptom to root cause</p>
          <h2 className="sc-heading">What our 7–30 day power quality logs isolate</h2>
          <p className="sc-intro">
            Not sure whether your issue is utility-side, harmonic distortion or poor power factor? Run your numbers in
            our free{" "}
            <Link prefetch={false} href="/tools/power-quality-harmonics-checker/" className="sc-link">
              IEEE 519 &amp; Power Factor Checker
            </Link>{" "}
            or review the diagnostic matrix below.
          </p>
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Facility Symptom</th>
                  <th>Common Underlying Culprit</th>
                  <th>AEMC PEL 103 Diagnostic Proof</th>
                </tr>
              </thead>
              <tbody>
                {matrixRows.map(([symptom, culprit, proof]) => (
                  <tr key={symptom}>
                    <th scope="row">{symptom}</th>
                    <td>{culprit}</td>
                    <td>{proof}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section id="deliverables" className="sc-section sc-shell">
        <p className="sc-eyebrow">Licensed C-10 field data</p>
        <h2 className="sc-heading">What is included in every California power quality study</h2>
        <ul className={s.checklist}>
          {deliverables.map((item) => (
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
            <strong>Verified California contractor:</strong>{" "}
            <a href={CSLB_LOOKUP} target="_blank" rel="noopener noreferrer">
              CSLB #994593
            </a>{" "}
            (Class A, B &amp; C-10) · DIR #1000065014 · Statewide California monitoring &amp;{" "}
            <Link prefetch={false} href="/electrical-load-studies/">
              30-day NEC 220.87 load studies
            </Link>
            .
          </p>
        </div>
      </section>

      <section id="questions" className={`sc-section ${s.band}`}>
        <div className={`sc-shell ${s.questions}`}>
          <div>
            <p className="sc-eyebrow">Common questions</p>
            <h2 className="sc-heading">Power quality &amp; harmonics FAQ</h2>
            <p className="sc-intro">
              Need both a 30-day NEC 220.87 load study and H1–H50 harmonic check? We capture both in one deployment.
            </p>
            <div className="sc-actions">
              <Link href={quoteHref} prefetch={false} className="sc-button">
                Request study quote <ArrowRight size={17} />
              </Link>
              <a href={telHref(phone)} className="sc-button sc-button--outline">
                <Phone size={17} /> Call {phone}
              </a>
            </div>
          </div>
          <div>
            {faqs.map(({ question, answer }) => (
              <details key={question}>
                <summary>
                  {question} <Plus size={20} aria-hidden="true" />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
