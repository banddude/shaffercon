import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, Phone, Plus, ShieldCheck } from "lucide-react";
import { ASSET_PATH, CSLB_LOOKUP, telHref } from "@/app/config";
import { getSiteConfig } from "@/lib/db";
import { BreadcrumbSchema } from "@/app/components/schemas/BreadcrumbSchema";
import { FAQPageSchema } from "@/app/components/schemas/FAQPageSchema";
import { ServiceSchema } from "@/app/components/schemas/ServiceSchema";
import s from "@/app/electrical-services/HazardousPanelPage.module.css";

const title = "CRE Pre-Purchase & Pre-Lease Electrical Due Diligence Studies California";
const description =
  "Statewide California C-10 AEMC PEL 103 electrical due diligence studies for commercial acquisitions and leases. Verify real switchboard headroom, phase balance and harmonics before closing.";
const canonicalUrl = "https://shaffercon.com/electrical-load-studies/cre-electrical-due-diligence-california/";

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
    images: [{ url: "https://shaffercon.com/images/field/service-960.webp", width: 960, height: 720, alt: "Commercial switchboard electrical due diligence inspection and load monitoring in California" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["https://shaffercon.com/images/field/service-960.webp"],
  },
};

const risks = [
  {
    title: "Hidden $150K–$350K switchgear capex",
    text: "A Property Condition Assessment (PCA) visually inspects panels for 20 minutes—it cannot tell you whether an 800A switchboard is running at 35% or 92% of rated capacity.",
  },
  {
    title: "Pre-lease tenant power verification",
    text: "Before signing a 5- or 10-year restaurant, medical imaging, EV fleet or manufacturing lease, verify real spare amperage under NEC 220.87 so your tenant improvement doesn't stall 12 months in utility queues.",
  },
  {
    title: "Obsolete gear, harmonics & phase imbalance",
    text: "Flag insurance-risk Zinsco/FPE switchgear, hot neutrals, low power-factor utility penalties and H1–H50 harmonics during your escrow contingency window—giving buyers concrete price-credit leverage.",
  },
];

const rows: Array<[string, string, string]> = [
  [
    "Short escrow contingency (7–14 day screening)",
    "PEL 103 peak demand, phase balance, neutral current, PF & H1–H50 harmonics + nameplate inventory",
    "Fast capex risk flag for buyers, lenders and PCA consultants before contingencies expire",
  ],
  [
    "Full permit-ready 30-day NEC 220.87 study",
    "2,880 continuous 15-minute intervals proving exact spare headroom for planned TI / EV / HVAC loads",
    "Transferable to your architect or electrical PE immediately after closing to fast-track permits",
  ],
  [
    "Multi-building portfolio screening (statewide CA)",
    "Coordinated PEL 103 deployments across SoCal, Central Coast, Central Valley & Bay Area assets",
    "Standardized CSV + executive PDF scorecard across every building in the acquisition",
  ],
];

const checklist = [
  {
    label: "Real measured spare amps — not seller assurances",
    detail: "Confirms exact main switchboard rating, actual measured peak load (125% NEC 220.87) and verified remaining capacity for EV chargers, kitchens, chillers or new tenants.",
  },
  {
    label: "Power quality & harmonic screening included",
    detail: "Captures L1/L2/L3 phase imbalance, neutral load, True Power Factor and IEEE 519 H1–H50 harmonics in the same PEL 103 deployment.",
  },
  {
    label: "Built for CRE brokers, buyers, lenders & PCA firms",
    detail: "Clear executive summary PDF suitable for investment committee memos, escrow credit negotiations and tenant lease exhibits.",
  },
  {
    label: "Statewide California 2-trip C-10 mobilization",
    detail: "Headquartered in Los Angeles, mobilizing strictly for calibrated PEL 103 electrical due diligence and load studies across all California markets.",
  },
];

const faqs = [
  {
    question: "How is an electrical due diligence load study different from a standard PCA inspection?",
    answer: "A standard Property Condition Assessment (PCA) only checks visual panel condition and nameplate ratings during a brief walkthrough. Our calibrated AEMC PEL 103 study records continuous 3-phase demand, phase balance, power factor and harmonics over 7 to 30 days to prove real electrical capacity.",
  },
  {
    question: "Can a 7- or 14-day study fit inside a commercial escrow contingency period?",
    answer: "Yes. While a full code-compliant NEC 220.87 permit submittal requires 30 continuous days, a 7- to 14-day PEL 103 deployment fits cleanly inside standard 30-day CRE due-diligence windows—and can continue through day 30 post-closing to become a permit-ready NEC 220.87 study.",
  },
  {
    question: "What types of California commercial properties benefit most from pre-purchase load logging?",
    answer: "Industrial warehouses, cold storage, shopping centers, medical/dental plazas, restaurants, hotels, EV-fleet yards and 10+ unit multifamily buildings—anywhere an unexpected switchgear upgrade would add $100K–$300K+ and 9–18 months of utility delay.",
  },
  {
    question: "Do you cover Northern California and San Diego commercial acquisitions too?",
    answer: "Yes. We mobilize licensed California C-10 technicians (CSLB #994593) statewide—LA, Orange County, Inland Empire, San Diego, Ventura, Santa Barbara, Bakersfield, Bay Area and Sacramento—strictly for calibrated PEL 103 load and due-diligence studies.",
  },
];

export default function CreElectricalDueDiligencePage() {
  const { phone } = getSiteConfig().contact;
  const quoteHref = "/contact-us/?service=load-study";

  return (
    <main className="sc-light">
      <ServiceSchema
        serviceName="CRE Pre-Purchase & Pre-Lease Electrical Due Diligence Studies (California)"
        description={description}
        areaServed="California"
        url={canonicalUrl}
      />
      <FAQPageSchema faqs={faqs} />
      <BreadcrumbSchema
        items={[
          { label: "Home", href: "/" },
          { label: "Electrical load studies", href: "/electrical-load-studies/" },
          { label: "CRE electrical due diligence" },
        ]}
      />

      <section className={`sc-dark ${s.hero}`}>
        <img
          src={ASSET_PATH("/images/field/service-960.webp")}
          alt="Commercial switchboard electrical due diligence inspection and load monitoring in California"
          fetchPriority="high"
        />
        <div className={`sc-shell ${s.heroInner}`}>
          <p className="sc-eyebrow">Statewide California CRE Due Diligence · CSLB #994593</p>
          <h1 className="sc-display">CRE pre-purchase &amp; pre-lease electrical due diligence across California</h1>
          <aside className={s.capsule} aria-label="Quick answer">
            <p className={s.capsuleLabel}>California Commercial Acquisition &amp; Lease Diligence</p>
            <p>
              Before closing on a commercial building or signing a heavy-power lease in California, a 7- to 30-day
              calibrated AEMC PEL 103 electrical due diligence study verifies actual switchboard spare capacity, phase
              balance, power factor and H1–H50 harmonics—preventing surprise $100K–$300K+ LADWP, SCE, SDG&amp;E or
              PG&amp;E switchgear upgrades. Shaffer Construction (CSLB #994593) mobilizes statewide.
            </p>
          </aside>
          <p className="sc-intro">
            Give your investment committee, tenant rep or PCA consultant hard 3-phase capacity proof before
            contingencies expire.
          </p>
          <div className="sc-actions">
            <Link href={quoteHref} prefetch={false} className="sc-button">
              Request due diligence quote <ArrowRight size={18} />
            </Link>
            <a href={telHref(phone)} className="sc-button sc-button--outline">
              <Phone size={18} /> Call {phone}
            </a>
          </div>
        </div>
      </section>

      <nav aria-label="CRE due diligence resources" className={s.jump}>
        <div className="sc-shell">
          <Link prefetch={false} href="/tools/nec-220-87-checker/">NEC 220.87 checker <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href="/electrical-load-studies/tenant-submetering-bill-audit-california/">Tenant bill audits <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href="/downloads/shaffer-sample-30-day-nec-220-87-load-study-report.pdf">Sample report PDF <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href="#questions">Common questions</Link>
        </div>
      </nav>

      <section className="sc-section sc-shell">
        <p className="sc-eyebrow">What visual inspections miss</p>
        <h2 className="sc-heading">Three six-figure surprises caught before closing</h2>
        <div className={s.grid3}>
          {risks.map((item) => (
            <article key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={`sc-section ${s.band}`}>
        <div className="sc-shell">
          <p className="sc-eyebrow">Flexible escrow timelines</p>
          <h2 className="sc-heading">CRE electrical due-diligence study tiers</h2>
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Deal Window</th>
                  <th>PEL 103 Monitoring Scope</th>
                  <th>Decision &amp; Permit Value</th>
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
        <p className="sc-eyebrow">Executive deliverables</p>
        <h2 className="sc-heading">What buyers, brokers &amp; PCA firms receive</h2>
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
            Statewide California calibrated PEL 103 field metering · Call (323) 642-8509 or email hello@shaffercon.com.
          </p>
        </div>
      </section>

      <section id="questions" className={`sc-section ${s.band}`}>
        <div className={`sc-shell ${s.questions}`}>
          <div>
            <p className="sc-eyebrow">Common questions</p>
            <h2 className="sc-heading">CRE electrical due diligence FAQ</h2>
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
