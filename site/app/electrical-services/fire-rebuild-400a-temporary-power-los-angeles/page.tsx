import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, Phone, Plus, ShieldCheck } from "lucide-react";
import { ASSET_PATH, CSLB_LOOKUP, telHref } from "@/app/config";
import { getSiteConfig } from "@/lib/db";
import { BreadcrumbSchema } from "@/app/components/schemas/BreadcrumbSchema";
import { FAQPageSchema } from "@/app/components/schemas/FAQPageSchema";
import { ServiceSchema } from "@/app/components/schemas/ServiceSchema";
import s from "../HazardousPanelPage.module.css";

const title = "Altadena & Pacific Palisades Fire Rebuild Electrical | Temp Power & 400A";
const description =
  "Licensed Class A, B & C-10 electrical contractor for 2027 Altadena (SCE) & Pacific Palisades (LADWP) fire rebuilds: temporary power poles, underground 400A Class 320 & all-electric rough-ins.";
const canonicalUrl = "https://shaffercon.com/electrical-services/fire-rebuild-400a-temporary-power-los-angeles/";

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
    images: [{ url: "https://shaffercon.com/images/field/conduit-960.webp", width: 960, height: 720, alt: "Underground electrical conduit and 400A fire rebuild service installation in Los Angeles" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["https://shaffercon.com/images/field/conduit-960.webp"],
  },
};

const phases = [
  {
    title: "1. Temporary power poles & construction power",
    text: "Fast permitted T-pole installation, grounding and LADWP or SCE energization so your Altadena or Pacific Palisades framing and concrete crews have job-site power immediately.",
  },
  {
    title: "2. Underground 400A (Class 320) service & trenching",
    text: "LADWP-approved Class 320 meter-main selection, SCE Green Book underground conduit trenching (self-performed under our Class A license), Ufer grounding and utility spot coordination.",
  },
  {
    title: "3. Full all-electric Title 24 rough-in & backup power",
    text: "Complete custom-home wiring for heat-pump HVAC, induction kitchens, solar/battery-ready subpanels, dual EV chargers and whole-home outage backup.",
  },
];

const rows: Array<[string, string, string]> = [
  [
    "Pacific Palisades (LADWP / LADBS)",
    "LADWP Class 320 (400A) approved meter-main, underground/overhead service spot & LADBS permit",
    "Order LADWP-approved 400A gear early — check all 69 approved models in our free LADWP Panel Finder",
  ],
  [
    "Altadena / Eaton Fire (SCE / LA County)",
    "SCE Green Book undergrounding requirements, temporary power pole & LA County Building & Safety permit",
    "Coordinate SCE underground conduit trenching and meter location before foundation/retaining wall pours",
  ],
  [
    "Malibu / Topanga / Hillside Rebuilds",
    "Underground service protection, PSPS whole-home battery backup & transfer switch readiness",
    "Design critical-loads subpanel and solar/BESS conduit paths at rough-in to avoid drywall rework",
  ],
];

const checklist = [
  {
    label: "Free LADWP 400A Class 320 Meter Panel Finder",
    detail: "Verify exact LADWP-approved 400A meter-main model numbers before your builder places long-lead switchgear orders (/tools/ladwp-panel-finder/).",
  },
  {
    label: "Free Altadena & Palisades Electrical Bid Comparison Tool",
    detail: "Compare electrical rebuild quotes apples-to-apples—catching hidden fixture allowances, missing trenching, temp power exclusions and utility fees (/tools/compare-electrical-rebuild-bids/).",
  },
  {
    label: "Class A trenching + C-10 electrical under one contract",
    detail: "We handle underground service conduit trenching, pull boxes, Ufer bonding, temporary power and complete house wiring without split-trade scheduling delays.",
  },
  {
    label: "Direct builder & homeowner coordination",
    detail: "Experienced working directly with Los Angeles custom home GCs, architects, Title 24 consultants and homeowners rebuilding in Altadena, Pasadena, Pacific Palisades and Malibu.",
  },
];

const faqs = [
  {
    question: "How early should we order a 400A Class 320 panel for a Pacific Palisades or Altadena rebuild?",
    answer: "Order as soon as your electrical single-line and utility spot approval confirm the exact utility-approved model. Certain LADWP-approved 400A Class 320 underground meter-mains carry multi-month factory lead times, so verifying model approval early protects your energization schedule.",
  },
  {
    question: "Do you install temporary power poles for Altadena (SCE) and Pacific Palisades (LADWP) lots?",
    answer: "Yes. We pull the temporary power permit, set the permitted T-pole or temporary construction service with GFCI protection and grounding, and coordinate LADWP or SCE inspection and connection.",
  },
  {
    question: "Why do most 2027 fire rebuilds need a 400A service instead of 200A?",
    answer: "Modern all-electric California Title 24 rebuilds combining heat-pump HVAC, heat-pump water heaters, induction ranges, pool/spa equipment, ADUs and two Level 2 EV chargers routinely exceed 200A on new-construction NEC calculations—making 400A Class 320 (or solar/battery-paired load management) the standard choice.",
  },
  {
    question: "Can you pre-wire our rebuild for whole-home battery backup and PSPS outages?",
    answer: "Yes. Roughing in dedicated backup subpanel feeders, generator/battery transfer switch clearances and solar conduit during framing costs a fraction of retrofitting after stucco and drywall go up.",
  },
  {
    question: "Where do you perform fire-rebuild electrical construction?",
    answer: "We perform fire-rebuild electrical construction, temporary power and 400A service installations strictly across Greater Los Angeles (Altadena, Pasadena, Pacific Palisades, Malibu, Topanga and LA County).",
  },
];

export default function FireRebuildElectricalPage() {
  const { phone } = getSiteConfig().contact;
  const quoteHref = "/contact-us/?service=general_construction";

  return (
    <main className="sc-light">
      <ServiceSchema
        serviceName="Altadena & Pacific Palisades Fire Rebuild Electrical (Temp Power & 400A)"
        description={description}
        areaServed="Los Angeles"
        url={canonicalUrl}
      />
      <FAQPageSchema faqs={faqs} />
      <BreadcrumbSchema
        items={[
          { label: "Home", href: "/" },
          { label: "Panel upgrades", href: "/electrical-services/panel-upgrades/" },
          { label: "Fire rebuild temp power & 400A" },
        ]}
      />

      <section className={`sc-dark ${s.hero}`}>
        <img
          src={ASSET_PATH("/images/field/conduit-960.webp")}
          alt="Underground electrical conduit and 400A fire rebuild service installation in Los Angeles"
          fetchPriority="high"
        />
        <div className={`sc-shell ${s.heroInner}`}>
          <p className="sc-eyebrow">Eaton &amp; Palisades Rebuilds · CSLB #994593 (A, B &amp; C-10)</p>
          <h1 className="sc-display">Altadena &amp; Pacific Palisades fire rebuild electrical: temp power &amp; 400A</h1>
          <aside className={s.capsule} aria-label="Quick answer">
            <p className={s.capsuleLabel}>2027 LA Fire Rebuild Electrical Quick Reference</p>
            <p>
              Rebuilding in Altadena (SCE / LA County) or Pacific Palisades (LADWP / LADBS) requires fast temporary
              construction power, utility-approved underground 400A (Class 320) service trenching and all-electric Title
              24 wiring. Shaffer Construction (CSLB #994593 — Class A, B &amp; C-10) self-performs temporary power poles,
              underground 400A conduit, custom-home rough-in and battery-backup prep across Greater Los Angeles.
            </p>
          </aside>
          <p className="sc-intro">
            Dedicated Los Angeles Class A + C-10 electrical partner for homeowners and custom-home builders breaking
            ground in Altadena, Pacific Palisades and Malibu.
          </p>
          <div className="sc-actions">
            <Link href={quoteHref} prefetch={false} className="sc-button">
              Request fire rebuild electrical bid <ArrowRight size={18} />
            </Link>
            <a href={telHref(phone)} className="sc-button sc-button--outline">
              <Phone size={18} /> Call {phone}
            </a>
          </div>
        </div>
      </section>

      <nav aria-label="Fire rebuild electrical tools" className={s.jump}>
        <div className="sc-shell">
          <Link prefetch={false} href="/tools/ladwp-panel-finder/">LADWP 400A panel finder <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href="/tools/compare-electrical-rebuild-bids/">Compare rebuild bids <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href="/electrical-services/battery-backup-transfer-switch-los-angeles/">Battery backup &amp; PSPS <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href="#utilities">LADWP vs. SCE</Link>
          <Link prefetch={false} href="#questions">Common questions</Link>
        </div>
      </nav>

      <section className="sc-section sc-shell">
        <p className="sc-eyebrow">From bare lot to certificate of occupancy</p>
        <h2 className="sc-heading">Three critical rebuild electrical phases</h2>
        <div className={s.grid3}>
          {phases.map((item) => (
            <article key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="utilities" className={`sc-section ${s.band}`}>
        <div className="sc-shell">
          <p className="sc-eyebrow">Utility &amp; AHJ coordination</p>
          <h2 className="sc-heading">Pacific Palisades (LADWP) vs. Altadena (SCE) rebuild checkpoints</h2>
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Rebuild Zone</th>
                  <th>Utility &amp; Permitting Requirements</th>
                  <th>Key Schedule-Protection Tip</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([zone, req, tip]) => (
                  <tr key={zone}>
                    <th scope="row">{zone}</th>
                    <td>{req}</td>
                    <td>{tip}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="sc-section sc-shell">
        <p className="sc-eyebrow">Built for builders &amp; homeowners</p>
        <h2 className="sc-heading">Free LA rebuild tools &amp; turnkey C-10 support</h2>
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
            See our local rebuild guides for{" "}
            <Link prefetch={false} href="/service-areas/altadena/">Altadena</Link> and{" "}
            <Link prefetch={false} href="/service-areas/pacific-palisades/">Pacific Palisades</Link>.
          </p>
        </div>
      </section>

      <section id="questions" className={`sc-section ${s.band}`}>
        <div className={`sc-shell ${s.questions}`}>
          <div>
            <p className="sc-eyebrow">Common questions</p>
            <h2 className="sc-heading">LA fire rebuild electrical FAQ</h2>
            <div className="sc-actions">
              <Link href={quoteHref} prefetch={false} className="sc-button">Request rebuild bid <ArrowRight size={17} /></Link>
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
