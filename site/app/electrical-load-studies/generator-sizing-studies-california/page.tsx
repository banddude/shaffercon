import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, Phone, Plus, ShieldCheck } from "lucide-react";
import { ASSET_PATH, CSLB_LOOKUP, telHref } from "@/app/config";
import { getSiteConfig } from "@/lib/db";
import { BreadcrumbSchema } from "@/app/components/schemas/BreadcrumbSchema";
import { FAQPageSchema } from "@/app/components/schemas/FAQPageSchema";
import { ServiceSchema } from "@/app/components/schemas/ServiceSchema";
import s from "@/app/electrical-services/HazardousPanelPage.module.css";

const title = "Standby Generator & Microgrid Sizing Studies California | NEC 702 PEL 103";
const description =
  "Statewide California C-10 7-to-30-day AEMC PEL 103 load studies for NEC 702 standby generator and commercial battery microgrid sizing. Avoid 2x oversizing and chiller startup stalls.";
const canonicalUrl = "https://shaffercon.com/electrical-load-studies/generator-sizing-studies-california/";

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
    images: [{ url: "https://shaffercon.com/images/field/recorder-960.webp", width: 960, height: 720, alt: "AEMC PEL 103 power logger recording commercial peak kW and kVA for NEC 702 generator sizing" }],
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
    title: "Medical clinics, surgery centers & labs",
    text: "Document real continuous kW, kVA and power factor before sizing NEC 700/701/702 standby generators or commercial battery microgrids across California.",
  },
  {
    title: "Cold storage, wineries & food processing",
    text: "Capture compressor cycling peaks and multi-motor starting surges across Central Coast, Inland Empire, Central Valley and Napa/Sonoma facilities.",
  },
  {
    title: "Estates, commercial offices & PSPS sites",
    text: "Verify exact whole-building vs. critical-load demand before spending $50K–$300K on a Generac, Kohler or Caterpillar generator package.",
  },
];

const rows: Array<[string, string, string]> = [
  [
    "Paper nameplate guesswork",
    "Assumes every chiller, oven, elevator and HVAC unit runs simultaneously at 100% nameplate",
    "Frequently oversizes generators by 40%–100%, wasting $30K–$150K+ plus causing wet-stacking on lightly loaded diesels",
  ],
  [
    "Monthly utility bill only",
    "Shows monthly kWh energy — completely hides 15-minute peak kVA, power factor and phase imbalance",
    "Risks undersizing the alternator or stalling the generator when large HVAC compressors start",
  ],
  [
    "Calibrated 14–30 day AEMC PEL 103 study",
    "Logs continuous 3-phase kW, kVA, kVAR, PF, phase imbalance and peak timestamps",
    "Delivers exact NEC 702 sizing proof ready for generator dealers, AQMD/air permits and electrical PEs",
  ],
];

const checklist = [
  {
    label: "True 3-phase kW, kVA & Power Factor — not just Amps",
    detail: "Generators are limited by both engine kW and alternator kVA (typically rated at 0.8 PF). Our AEMC PEL 103 loggers record both continuously across all three phases.",
  },
  {
    label: "Whole-building or critical-loads subpanel isolation",
    detail: "Monitor the main service plus up to multiple critical feeders so you can compare full-facility backup vs. essential-loads generator sizing side by side.",
  },
  {
    label: "Statewide California 2-trip C-10 mobilization",
    detail: "Based in Los Angeles, our licensed C-10 team (CSLB #994593) mobilizes statewide—LA, OC, IE, San Diego, Ventura, Santa Barbara, Bakersfield, Central Coast, Bay Area & Sacramento—strictly for calibrated field metering.",
  },
  {
    label: "Clean handoff to your generator dealer or PE",
    detail: "Non-competing field data partner: we deliver gap-checked CSVs and executive PDF sizing packets directly to your generator distributor or engineer of record.",
  },
];

const faqs = [
  {
    question: "Why does NEC 702 allow using a 30-day load study to size an optional standby generator?",
    answer: "Just like NEC 220.87 for service capacity, measured 30-day maximum demand data proves actual peak facility loading rather than inflated nameplate calculations—allowing engineers and generator dealers to right-size standby generators without unnecessary oversizing or diesel wet-stacking.",
  },
  {
    question: "Do you sell or install generators outside Los Angeles?",
    answer: "No—electrical construction and transfer switch installations are strictly local to Greater Los Angeles. Outside Greater Los Angeles, we partner strictly as a statewide California C-10 field-metering team delivering calibrated PEL 103 sizing data to your dealer, contractor or PE.",
  },
  {
    question: "Can a PEL 103 study size both a standby generator AND a commercial battery microgrid (BESS)?",
    answer: "Yes. Because our 15-minute CSV includes continuous kW, kVA, kWh energy profile and peak duration, your engineer or BESS vendor can size both standby generator kW/kVA and battery energy storage capacity (kWh) from the same dataset.",
  },
  {
    question: "How long does a California generator sizing study take?",
    answer: "Most commercial generator sizing deployments run 14 to 30 continuous days (30 days when full NEC 220.87 / 702 permit documentation is required), with clean CSV and PDF reports delivered promptly after logger retrieval.",
  },
];

export default function GeneratorSizingStudiesPage() {
  const { phone } = getSiteConfig().contact;
  const quoteHref = "/contact-us/?service=load-study";

  return (
    <main className="sc-light">
      <ServiceSchema
        serviceName="Standby Generator & Microgrid Sizing Studies (California)"
        description={description}
        areaServed="California"
        url={canonicalUrl}
      />
      <FAQPageSchema faqs={faqs} />
      <BreadcrumbSchema
        items={[
          { label: "Home", href: "/" },
          { label: "Electrical load studies", href: "/electrical-load-studies/" },
          { label: "Generator sizing studies" },
        ]}
      />

      <section className={`sc-dark ${s.hero}`}>
        <img
          src={ASSET_PATH("/images/field/recorder-960.webp")}
          alt="AEMC PEL 103 power logger recording commercial peak kW and kVA for NEC 702 generator sizing"
          fetchPriority="high"
        />
        <div className={`sc-shell ${s.heroInner}`}>
          <p className="sc-eyebrow">Statewide California PEL 103 Metering · CSLB #994593</p>
          <h1 className="sc-display">Standby generator &amp; microgrid sizing studies across California</h1>
          <aside className={s.capsule} aria-label="Quick answer">
            <p className={s.capsuleLabel}>California NEC 702 Generator Sizing</p>
            <p>
              Right-sizing a commercial standby generator or battery microgrid in California requires real 3-phase peak
              kW, kVA, power factor and phase-balance data—not nameplate guesswork or monthly kWh bills. Shaffer
              Construction (CSLB #994593) mobilizes calibrated AEMC PEL 103 loggers statewide across California for
              14-to-30-day NEC 702 / NEC 220.87 sizing studies handed cleanly to your generator dealer or PE.
            </p>
          </aside>
          <p className="sc-intro">
            Avoid $50K+ generator oversizing, diesel wet-stacking or A/C startup stalls with calibrated 3-phase PEL 103
            demand logging anywhere in California.
          </p>
          <div className="sc-actions">
            <Link href={quoteHref} prefetch={false} className="sc-button">
              Request generator study quote <ArrowRight size={18} />
            </Link>
            <a href={telHref(phone)} className="sc-button sc-button--outline">
              <Phone size={18} /> Call {phone}
            </a>
          </div>
        </div>
      </section>

      <nav aria-label="Generator sizing resources" className={s.jump}>
        <div className="sc-shell">
          <Link prefetch={false} href="/tools/generator-demand-sizing-calculator/">Free generator sizing calculator <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href="/electrical-load-studies/for-engineers/">White-label C-10 metering <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href="/power-quality-harmonic-studies/">Power quality &amp; harmonics <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href="#questions">Common questions</Link>
        </div>
      </nav>

      <section className="sc-section sc-shell">
        <p className="sc-eyebrow">Statewide California coverage</p>
        <h2 className="sc-heading">Who uses PEL 103 generator sizing studies</h2>
        <div className={s.grid3}>
          {sectors.map((item) => (
            <article key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={`sc-section ${s.band}`}>
        <div className="sc-shell">
          <p className="sc-eyebrow">Why measured logging wins</p>
          <h2 className="sc-heading">Nameplate math vs. calibrated PEL 103 sizing</h2>
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Sizing Method</th>
                  <th>What It Sees</th>
                  <th>Real-World Risk or Advantage</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([m, sText, rText]) => (
                  <tr key={m}>
                    <th scope="row">{m}</th>
                    <td>{sText}</td>
                    <td>{rText}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="sc-section sc-shell">
        <p className="sc-eyebrow">Clean dealer &amp; PE handoff</p>
        <h2 className="sc-heading">What is included in your sizing package</h2>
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
            Statewide California PEL 103 metering · Need local LA transfer switch installation? See{" "}
            <Link prefetch={false} href="/electrical-services/battery-backup-transfer-switch-los-angeles/">
              Los Angeles backup power &amp; transfer switches
            </Link>.
          </p>
        </div>
      </section>

      <section id="questions" className={`sc-section ${s.band}`}>
        <div className={`sc-shell ${s.questions}`}>
          <div>
            <p className="sc-eyebrow">Common questions</p>
            <h2 className="sc-heading">Generator sizing study FAQ</h2>
            <div className="sc-actions">
              <Link href={quoteHref} prefetch={false} className="sc-button">Request study quote <ArrowRight size={17} /></Link>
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
