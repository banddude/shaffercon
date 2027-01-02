import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, Phone, Plus, ShieldCheck } from "lucide-react";
import { ASSET_PATH, CSLB_LOOKUP, telHref } from "@/app/config";
import { getSiteConfig } from "@/lib/db";
import { BreadcrumbSchema } from "@/app/components/schemas/BreadcrumbSchema";
import { FAQPageSchema } from "@/app/components/schemas/FAQPageSchema";
import { ServiceSchema } from "@/app/components/schemas/ServiceSchema";
import s from "@/app/electrical-services/HazardousPanelPage.module.css";

const title = "Turnkey Commercial EV Make-Ready Los Angeles | Class A Civil + C-10";
const description =
  "One-contract turnkey commercial & multifamily EV charging make-ready in Los Angeles. Class A trenching, concrete pads & ADA civil + C-10 load studies, switchgear & charger installs.";
const canonicalUrl = "https://shaffercon.com/commercial-ev-make-ready-los-angeles/";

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
    images: [{ url: "https://shaffercon.com/images/field/trench-960.webp", width: 960, height: 720, alt: "Commercial EV charging make-ready trenching, conduit and concrete pad work in Los Angeles" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["https://shaffercon.com/images/field/trench-960.webp"],
  },
};

const pillars = [
  {
    title: "1. 30-day NEC 220.87 load study first",
    text: "Before trenching a new utility transformer or upgrading a 400A–800A switchboard, we measure actual 30-day 15-minute demand with AEMC PEL 103 loggers to maximize charger count on existing gear.",
  },
  {
    title: "2. Class A civil, trenching, pads & ADA",
    text: "Unlike electrical-only subs who hand off civil work, our Class A General Engineering & Class B General Building licenses self-perform asphalt sawcutting, underground conduit trenching, charger pads, bollards, paving restore and ADA van-accessible stalls.",
  },
  {
    title: "3. C-10 switchgear & charger commissioning",
    text: "Complete subpanels, NEC 625.42 load management, pedestals and commissioning for Tesla, ChargePoint, BTC Power and Autel commercial stations—plus EVgo and Volta site work experience.",
  },
];

const rows: Array<[string, string, string]> = [
  [
    "Office, retail & HOA Level 2 make-ready (4–24 ports)",
    "30-day load study, conduit/trenching, NEC 625.42 load management, pedestals & ADA stalls",
    "LADWP CLIP / SCE Charge Ready / Title 24 EV-ready compliance",
  ],
  [
    "Commercial fleet & depot charging make-ready",
    "480V distribution, trenching, concrete pads, protective bollards, switchgear & commissioning",
    "Single Class A + C-10 contract + DIR #1000065014 prevailing-wage ready",
  ],
  [
    "Public DC fast charging (DCFC) site work",
    "Underground primary/secondary conduit, transformer pads, switchgear & station civil/electrical",
    "Experienced on EVgo, Volta, BTC Power, ChargePoint & Tesla commercial sites",
  ],
];

const checklist = [
  {
    label: "One contract, zero finger-pointing between civil and electrical",
    detail: "Holding Class A, Class B and Class C-10 under CSLB #994593 eliminates change-order gaps between trenching, concrete pads, electrical feeders, asphalt patching and ADA striping.",
  },
  {
    label: "Proven hardware & network field experience",
    detail: "Our Los Angeles crew has direct field installation experience with Tesla, ChargePoint, BTC Power and Autel chargers as well as EVgo and Volta commercial site builds.",
  },
  {
    label: "LADBS, LADWP CLIP & SCE Charge Ready documentation",
    detail: "We coordinate utility spot approvals, CALGreen / Title 24 accessibility paths of travel, final city electrical inspections and utility rebate closeout packets.",
  },
  {
    label: "Statewide California 30-day load studies for multi-site portfolios",
    detail: "While physical EV make-ready construction stays focused on Greater Los Angeles, our C-10 metering team mobilizes statewide across California for 30-day NEC 220.87 load studies on every property in your portfolio.",
  },
];

const faqs = [
  {
    question: "Why hire a Class A + C-10 contractor instead of a standard electrician for commercial EV charging?",
    answer: "Commercial parking-lot EV projects are half civil work—asphalt sawcutting, trenching, backfill, compaction, concrete equipment pads, protective bollards, striping and ADA slope compliance. Because Shaffer Construction holds Class A General Engineering, Class B General Building and Class C-10 Electrical under CSLB #994593, you sign one turnkey contract instead of coordinating separate civil and electrical bids.",
  },
  {
    question: "Which commercial EV charger brands have you installed in Los Angeles?",
    answer: "Our C-10 crew has verified field installation experience with Tesla, ChargePoint, BTC Power and Autel EV chargers, as well as commercial site work for EVgo and Volta charging deployments.",
  },
  {
    question: "Can you check whether our existing 400A or 800A switchboard can handle EV chargers before we design?",
    answer: "Yes. We start with a 30-day NEC 220.87 AEMC PEL 103 load study (or test your existing 15-minute utility CSV in our free Green Button calculator) so you know exact spare capacity and whether NEC 625.42 load management avoids a $100K+ utility upgrade.",
  },
  {
    question: "Do you handle California ADA accessible EV stall requirements under Title 24?",
    answer: "Yes. We coordinate accessible stall dimensions, path-of-travel slopes, curb ramps, signage and charger reach-range mounting heights required by LADBS and local Southern California building departments.",
  },
  {
    question: "Where do you perform turnkey commercial EV make-ready construction?",
    answer: "Physical EV make-ready construction, civil trenching and charger installations are performed across Greater Los Angeles. Outside Greater Los Angeles, we mobilize statewide across California strictly for 30-day NEC 220.87 electrical load studies and power quality diagnostics.",
  },
];

export default function CommercialEvMakeReadyPage() {
  const { phone } = getSiteConfig().contact;
  const quoteHref = "/contact-us/?service=commercial_ev_charging";

  return (
    <main className="sc-light">
      <ServiceSchema
        serviceName="Turnkey Commercial EV Make-Ready in Los Angeles (Class A + C-10)"
        description={description}
        areaServed="Los Angeles"
        url={canonicalUrl}
      />
      <FAQPageSchema faqs={faqs} />
      <BreadcrumbSchema
        items={[
          { label: "Home", href: "/" },
          { label: "Commercial EV charging", href: "/commercial-electric-vehicle-chargers/" },
          { label: "Turnkey EV make-ready" },
        ]}
      />

      <section className={`sc-dark ${s.hero}`}>
        <img
          src={ASSET_PATH("/images/field/trench-960.webp")}
          alt="Commercial EV charging make-ready trenching, conduit and concrete pad work in Los Angeles"
          fetchPriority="high"
        />
        <div className={`sc-shell ${s.heroInner}`}>
          <p className="sc-eyebrow">Class A Civil + C-10 Electrical · CSLB #994593 · DIR #1000065014</p>
          <h1 className="sc-display">Turnkey commercial EV make-ready in Los Angeles</h1>
          <aside className={s.capsule} aria-label="Quick answer">
            <p className={s.capsuleLabel}>Los Angeles Turnkey EV Make-Ready</p>
            <p>
              Commercial EV make-ready in Los Angeles combines NEC 220.87 load verification, underground parking-lot
              trenching, concrete pads, ADA striping, switchgear and charger commissioning. Because Shaffer Construction
              holds California Class A General Engineering, Class B General Building and Class C-10 Electrical licenses
              (CSLB #994593, DIR #1000065014), commercial owners and EV developers execute the entire make-ready scope
              under one local contract.
            </p>
          </aside>
          <p className="sc-intro">
            One local Los Angeles contractor from day-one 30-day load study through asphalt trenching, concrete
            bollards, switchgear and Tesla, ChargePoint, BTC Power or Autel commissioning.
          </p>
          <div className="sc-actions">
            <Link href={quoteHref} prefetch={false} className="sc-button">
              Request EV make-ready bid <ArrowRight size={18} />
            </Link>
            <a href={telHref(phone)} className="sc-button sc-button--outline">
              <Phone size={18} /> Call {phone}
            </a>
          </div>
        </div>
      </section>

      <nav aria-label="Commercial EV make-ready resources" className={s.jump}>
        <div className="sc-shell">
          <Link prefetch={false} href="/tools/ev-charger-capacity/">EV capacity calculator <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href="/tools/nec-220-87-checker/">NEC 220.87 checker <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href="/electrical-load-studies/commercial-ev-fleets/">EV fleet load studies <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href="#scopes">Make-ready scopes</Link>
          <Link prefetch={false} href="#questions">Common questions</Link>
        </div>
      </nav>

      <section className="sc-section sc-shell">
        <p className="sc-eyebrow">End-to-end delivery</p>
        <h2 className="sc-heading">Load study + Class A civil + C-10 electrical under one roof</h2>
        <div className={s.grid3}>
          {pillars.map((item) => (
            <article key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="scopes" className={`sc-section ${s.band}`}>
        <div className="sc-shell">
          <p className="sc-eyebrow">Commercial &amp; fleet builds</p>
          <h2 className="sc-heading">Turnkey Los Angeles EV make-ready project types</h2>
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Project Type</th>
                  <th>Self-Performed Class A + C-10 Scope</th>
                  <th>Utility &amp; Compliance Focus</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([type, scope, focus]) => (
                  <tr key={type}>
                    <th scope="row">{type}</th>
                    <td>{scope}</td>
                    <td>{focus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="sc-section sc-shell">
        <p className="sc-eyebrow">Why CRE owners &amp; EV developers choose Shaffer</p>
        <h2 className="sc-heading">Built to eliminate multi-trade change orders</h2>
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
            <strong>Verified California licenses:</strong>{" "}
            <a href={CSLB_LOOKUP} target="_blank" rel="noopener noreferrer">CSLB #994593</a> (Class A, B &amp; C-10) ·
            DIR #1000065014 · See also{" "}
            <Link prefetch={false} href="/public-works-prevailing-wage-electrical-los-angeles/">
              DIR prevailing-wage public works electrical
            </Link>.
          </p>
        </div>
      </section>

      <section id="questions" className={`sc-section ${s.band}`}>
        <div className={`sc-shell ${s.questions}`}>
          <div>
            <p className="sc-eyebrow">Common questions</p>
            <h2 className="sc-heading">Commercial EV make-ready FAQ</h2>
            <div className="sc-actions">
              <Link href={quoteHref} prefetch={false} className="sc-button">Request EV bid <ArrowRight size={17} /></Link>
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
