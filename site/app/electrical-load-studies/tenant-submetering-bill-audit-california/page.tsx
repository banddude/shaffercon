import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, Phone, Plus, ShieldCheck } from "lucide-react";
import { ASSET_PATH, CSLB_LOOKUP, telHref } from "@/app/config";
import { getSiteConfig } from "@/lib/db";
import { BreadcrumbSchema } from "@/app/components/schemas/BreadcrumbSchema";
import { FAQPageSchema } from "@/app/components/schemas/FAQPageSchema";
import { ServiceSchema } from "@/app/components/schemas/ServiceSchema";
import s from "@/app/electrical-services/HazardousPanelPage.module.css";

const title = "Commercial Utility Bill Dispute & Tenant Cost Allocation Audits California";
const description =
  "Statewide California C-10 AEMC PEL 103 multi-feeder electrical logging for master-metered tenant cost allocation, commercial utility bill spike audits and overnight waste detection.";
const canonicalUrl = "https://shaffercon.com/electrical-load-studies/tenant-submetering-bill-audit-california/";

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
    images: [{ url: "https://shaffercon.com/images/field/metermain-960.webp", width: 960, height: 720, alt: "Commercial multi-feeder electrical metering for utility bill disputes and tenant cost allocation" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["https://shaffercon.com/images/field/metermain-960.webp"],
  },
};

const useCases = [
  {
    title: "Master-metered tenant cost allocation",
    text: "Measure exact kWh and coincident peak kW shares across retail suites, ghost kitchens, shared industrial bays and creative offices so NNN/CAM utility splits are backed by hard data.",
  },
  {
    title: "Unexplained utility bill spikes (LADWP / SCE / PG&E)",
    text: "Verify whether a sudden $3,000–$15,000/mo electric bill jump came from a utility meter/rate error, a stuck HVAC economizer/compressor, or a specific tenant's new equipment.",
  },
  {
    title: "Overnight & weekend baseload waste",
    text: "15-minute 24/7 PEL 103 traces instantly expose rooftop chillers, ovens, air compressors or parking-garage lighting burning thousands of dollars while the building is closed.",
  },
];

const rows: Array<[string, string, string]> = [
  [
    "Multi-tenant retail / strip mall / office dispute",
    "Synchronized 14–30 day PEL 103 logging on 1–3+ tenant sub-feeders",
    "Exact % of total kWh + coincident TOU peak kW per tenant for fair CAM allocation",
  ],
  [
    "Utility bill spike or suspected meter inaccuracy",
    "Independent calibrated PEL 103 check on main service entrance alongside billing cycle",
    "Independent licensed California C-10 kWh/kW dataset to validate or challenge utility billing",
  ],
  [
    "High commercial demand charges ($20–$45/kW)",
    "15-minute peak-window profiling across TOU on-peak hours",
    "Identifies the exact 15-minute equipment overlap setting your monthly demand ratchet",
  ],
];

const checklist = [
  {
    label: "Independent third-party California C-10 verification",
    detail: "Calibrated AEMC PEL 103 metering performed by licensed CSLB #994593 technicians gives landlords, tenants and property managers neutral, timestamped proof.",
  },
  {
    label: "Zero permanent submeter installation required first",
    detail: "Before spending $15,000–$50,000 installing permanent revenue-grade submeters, a 14-to-30-day temporary PEL 103 audit resolves immediate disputes and verifies ROI.",
  },
  {
    label: "Clear kWh + TOU peak kW breakdown in Excel/CSV & PDF",
    detail: "Easy-to-read executive summary plus raw 15-minute CSV intervals so accounting and property teams can verify every kilowatt-hour.",
  },
  {
    label: "Statewide California 2-trip mobilization",
    detail: "Serving Los Angeles, Orange County, Inland Empire, San Diego, Ventura, Santa Barbara, Bakersfield, Bay Area and Sacramento strictly for calibrated electrical metering.",
  },
];

const faqs = [
  {
    question: "Can temporary PEL 103 logging tell us exactly what percentage of a master electric bill each tenant uses?",
    answer: "Yes. By installing calibrated AEMC PEL 103 loggers on individual tenant feeders simultaneously for 14 to 30 days, we measure each tenant's exact kWh share and coincident 15-minute peak kW demand—giving landlords and tenants transparent data for CAM or sub-billing reconciliation.",
  },
  {
    question: "Our LADWP, SCE or PG&E commercial bill doubled—can a PEL 103 study find out why?",
    answer: "Yes. Continuous 15-minute logging compares real site consumption against your utility bill and immediately flags stuck overnight HVAC/refrigeration loads, new high-demand equipment overlaps, or utility metering discrepancies.",
  },
  {
    question: "Does installing the loggers require shutting down tenants?",
    answer: "In most commercial switchboards with accessible feeder conductors, flexible Rogowski current sensors clamp on with minimal or zero disruption during a brief coordinated electrical-room visit.",
  },
  {
    question: "Do you mobilize statewide across California for tenant and bill-dispute audits?",
    answer: "Yes. Because a 14-to-30-day audit requires just an install visit and a removal visit, we mobilize statewide across California strictly for calibrated PEL 103 metering and load studies.",
  },
];

export default function TenantBillAuditPage() {
  const { phone } = getSiteConfig().contact;
  const quoteHref = "/contact-us/?service=load-study";

  return (
    <main className="sc-light">
      <ServiceSchema
        serviceName="Commercial Utility Bill Dispute & Tenant Cost Allocation Audits (California)"
        description={description}
        areaServed="California"
        url={canonicalUrl}
      />
      <FAQPageSchema faqs={faqs} />
      <BreadcrumbSchema
        items={[
          { label: "Home", href: "/" },
          { label: "Electrical load studies", href: "/electrical-load-studies/" },
          { label: "Tenant & bill dispute audits" },
        ]}
      />

      <section className={`sc-dark ${s.hero}`}>
        <img
          src={ASSET_PATH("/images/field/metermain-960.webp")}
          alt="Commercial multi-feeder electrical metering for utility bill disputes and tenant cost allocation"
          fetchPriority="high"
        />
        <div className={`sc-shell ${s.heroInner}`}>
          <p className="sc-eyebrow">Statewide California PEL 103 Metering · CSLB #994593</p>
          <h1 className="sc-display">Commercial utility bill &amp; tenant cost-allocation audits across California</h1>
          <aside className={s.capsule} aria-label="Quick answer">
            <p className={s.capsuleLabel}>California Master-Meter &amp; Bill-Spike Audits</p>
            <p>
              When a master-metered commercial building faces a tenant cost-split dispute or sudden LADWP, SCE, SDG&amp;E
              or PG&amp;E bill spike, temporary 14-to-30-day calibrated AEMC PEL 103 logging delivers timestamped 15-minute
              kWh and peak kW proof per feeder without installing permanent submeters. Shaffer Construction (CSLB
              #994593) mobilizes licensed C-10 technicians statewide across California.
            </p>
          </aside>
          <p className="sc-intro">
            End landlord-tenant utility disputes and find stuck overnight equipment burning thousands per month with
            independent California C-10 multi-feeder logging.
          </p>
          <div className="sc-actions">
            <Link href={quoteHref} prefetch={false} className="sc-button">
              Request bill audit quote <ArrowRight size={18} />
            </Link>
            <a href={telHref(phone)} className="sc-button sc-button--outline">
              <Phone size={18} /> Call {phone}
            </a>
          </div>
        </div>
      </section>

      <nav aria-label="Bill audit resources" className={s.jump}>
        <div className="sc-shell">
          <Link prefetch={false} href="/tools/generator-demand-sizing-calculator/">Demand-charge calculator <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href="/electrical-load-studies/cre-electrical-due-diligence-california/">CRE due diligence <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href="/power-quality-harmonic-studies/">Power quality &amp; PF penalties <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href="#questions">Common questions</Link>
        </div>
      </nav>

      <section className="sc-section sc-shell">
        <p className="sc-eyebrow">Commercial real estate &amp; facilities</p>
        <h2 className="sc-heading">Three costly mysteries solved in 14–30 days</h2>
        <div className={s.grid3}>
          {useCases.map((item) => (
            <article key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={`sc-section ${s.band}`}>
        <div className="sc-shell">
          <p className="sc-eyebrow">Audit designs</p>
          <h2 className="sc-heading">Choosing the right temporary metering plan</h2>
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Dispute or Billing Issue</th>
                  <th>PEL 103 Deployment</th>
                  <th>Actionable Output</th>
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
        <p className="sc-eyebrow">Independent C-10 evidence</p>
        <h2 className="sc-heading">What is included in your audit package</h2>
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
            <h2 className="sc-heading">Tenant &amp; bill audit FAQ</h2>
            <div className="sc-actions">
              <Link href={quoteHref} prefetch={false} className="sc-button">Request audit quote <ArrowRight size={17} /></Link>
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
