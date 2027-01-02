import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, Phone, Plus, ShieldCheck } from "lucide-react";
import { ASSET_PATH, CSLB_LOOKUP, telHref } from "@/app/config";
import { getSiteConfig } from "@/lib/db";
import { BreadcrumbSchema } from "@/app/components/schemas/BreadcrumbSchema";
import { FAQPageSchema } from "@/app/components/schemas/FAQPageSchema";
import { ServiceSchema } from "@/app/components/schemas/ServiceSchema";
import s from "../HazardousPanelPage.module.css";

const title = "Whole-Home Battery Backup & Transfer Switch Installation Los Angeles | C-10";
const description =
  "Licensed C-10 whole-home battery backup, smart load-shedding panels & generator transfer switch installations across Los Angeles, Malibu, Pacific Palisades, Pasadena & LA Hills.";
const canonicalUrl = "https://shaffercon.com/electrical-services/battery-backup-transfer-switch-los-angeles/";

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
    images: [{ url: "https://shaffercon.com/images/field/panel-960.webp", width: 960, height: 720, alt: "Whole-home electrical panel and backup power transfer switch installation in Los Angeles" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["https://shaffercon.com/images/field/panel-960.webp"],
  },
};

const options = [
  {
    title: "Whole-home battery backup & gateways",
    text: "Permitted battery energy storage systems and automatic backup gateways sized from real 30-day load data so refrigeration, Wi-Fi, gates, well pumps and HVAC keep running through SCE PSPS shutoffs.",
  },
  {
    title: "Smart load-shedding panels",
    text: "Replace legacy breaker panels with intelligent circuit-level load management that automatically sheds heavy EV or HVAC loads during grid outages—often extending battery runtime without a 400A upgrade.",
  },
  {
    title: "Generator automatic & manual transfer switches",
    text: "Code-compliant interlock kits, 50A exterior power inlets and whole-home automatic transfer switches (ATS) with proper neutral-ground bonding and LADBS/city electrical permits.",
  },
];

const rows: Array<[string, string, string]> = [
  [
    "Manual transfer switch / 50A generator inlet + interlock",
    "Fastest, lowest-cost resilience for essential circuits (fridge, Wi-Fi, gates, lighting)",
    "LADBS / city electrical permit; typically completed in 1 day",
  ],
  [
    "Smart panel + whole-home battery backup gateway",
    "Silent automatic switchover during SCE PSPS shutoffs & grid outages; circuit-level control",
    "City electrical/ESS permit, setback compliance & LADWP/SCE interconnection",
  ],
  [
    "Standby generator automatic transfer switch (ATS) + load study",
    "Extended multi-day outage coverage for large estates, clinics & commercial buildings",
    "30-day NEC 220.87 load study verifies exact generator kW sizing before purchase",
  ],
];

const checklist = [
  {
    label: "Real load sizing before buying batteries or generators",
    detail: "Guessing battery or generator kW size wastes tens of thousands of dollars—or trips the backup inverter the first time A/C starts. We verify actual peak demand and locked-rotor starting amps first.",
  },
  {
    label: "Built for Los Angeles hillside & PSPS communities",
    detail: "Serving Malibu, Topanga, Pacific Palisades, Brentwood, Beverly Hills, Hollywood Hills, Pasadena, Altadena, La Cañada Flintridge and Greater Los Angeles.",
  },
  {
    label: "Full fire-code clearances & UL 9540 / NEC 706 compliance",
    detail: "Clean exterior/garage spacing, bollard vehicle protection where required, rapid-shutdown labeling and signed-off city final inspection.",
  },
  {
    label: "Pair with hazardous panel replacement in one permit",
    detail: "If your home still has an older 100A, Zinsco, Federal Pacific or Challenger panel, upgrading to a modern 200A or smart panel alongside backup gear avoids double labor.",
  },
];

const faqs = [
  {
    question: "Can I install whole-home battery backup in Los Angeles without solar panels?",
    answer: "Yes. Standalone battery storage charges directly from the LADWP or SCE grid (often during lower off-peak TOU windows) and switches over automatically during Public Safety Power Shutoffs (PSPS) or storm outages—with the option to add solar later.",
  },
  {
    question: "How do I know whether I need a 200A panel upgrade to add battery backup or a transfer switch?",
    answer: "We inspect your existing main panel rating, busbar size and meter clearances—and can run a 30-day NEC 220.87 load study or install a smart load-shedding panel so you only upgrade the main service if truly required.",
  },
  {
    question: "Why can't I backfeed a portable generator into a dryer outlet during a PSPS shutoff?",
    answer: "Backfeeding without a listed transfer switch or mechanical main-breaker interlock is illegal under the California Electrical Code and can energize utility lines, endangering lineworkers and damaging your home's wiring. A permitted 50A inlet and transfer switch/interlock makes portable backup completely safe.",
  },
  {
    question: "Do you handle commercial battery backup (BESS) load studies too?",
    answer: "Yes. For commercial buildings, medical offices and industrial facilities across California, we run 30-day NEC 220.87 AEMC PEL 103 load studies to right-size commercial BESS and solar microgrids (/electrical-load-studies/commercial-solar-battery-bess/).",
  },
  {
    question: "What area do you cover for battery backup and transfer switch installation?",
    answer: "Physical battery backup, smart panel and transfer switch installations are performed strictly across Greater Los Angeles. Outside Greater Los Angeles, we mobilize statewide across California strictly for 30-day NEC 220.87 load studies and power quality monitoring.",
  },
];

export default function BatteryBackupTransferSwitchPage() {
  const { phone } = getSiteConfig().contact;
  const quoteHref = "/contact-us/?service=panel_upgrades";

  return (
    <main className="sc-light">
      <ServiceSchema
        serviceName="Whole-Home Battery Backup & Transfer Switch Installation in Los Angeles"
        description={description}
        areaServed="Los Angeles"
        url={canonicalUrl}
      />
      <FAQPageSchema faqs={faqs} />
      <BreadcrumbSchema
        items={[
          { label: "Home", href: "/" },
          { label: "Panel upgrades", href: "/electrical-services/panel-upgrades/" },
          { label: "Battery backup & transfer switches" },
        ]}
      />

      <section className={`sc-dark ${s.hero}`}>
        <img
          src={ASSET_PATH("/images/field/panel-960.webp")}
          alt="Whole-home electrical panel and backup power transfer switch installation in Los Angeles"
          fetchPriority="high"
        />
        <div className={`sc-shell ${s.heroInner}`}>
          <p className="sc-eyebrow">Los Angeles PSPS &amp; Outage Resilience · CSLB #994593</p>
          <h1 className="sc-display">Whole-home battery backup &amp; transfer switches in Los Angeles</h1>
          <aside className={s.capsule} aria-label="Quick answer">
            <p className={s.capsuleLabel}>Los Angeles Backup Power Quick Reference</p>
            <p>
              Preparing a Los Angeles, Malibu, Pasadena or hillside home for SCE Public Safety Power Shutoffs (PSPS)
              and grid outages requires proper load sizing, UL-listed transfer switches or automatic backup gateways,
              and permitted installation. Shaffer Construction (CSLB #994593 — Class A, B &amp; C-10) installs permitted
              whole-home battery backup, smart load-shedding panels and generator transfer switches across Greater Los
              Angeles.
            </p>
          </aside>
          <p className="sc-intro">
            Keep refrigeration, medical devices, security gates, Wi-Fi and HVAC online through Los Angeles windstorms
            and PSPS shutoffs with clean, permitted backup power engineering.
          </p>
          <div className="sc-actions">
            <Link href={quoteHref} prefetch={false} className="sc-button">
              Request backup power quote <ArrowRight size={18} />
            </Link>
            <a href={telHref(phone)} className="sc-button sc-button--outline">
              <Phone size={18} /> Call {phone}
            </a>
          </div>
        </div>
      </section>

      <nav aria-label="Backup power resources" className={s.jump}>
        <div className="sc-shell">
          <Link prefetch={false} href="/tools/panel-upgrade-checker/">Panel upgrade checker <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href="/electrical-load-studies/commercial-solar-battery-bess/">Commercial solar &amp; BESS studies <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href="/electrical-services/fire-rebuild-400a-temporary-power-los-angeles/">Fire rebuild electrical <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href="#options">Compare backup options</Link>
          <Link prefetch={false} href="#questions">Common questions</Link>
        </div>
      </nav>

      <section className="sc-section sc-shell">
        <p className="sc-eyebrow">Permitted outage protection</p>
        <h2 className="sc-heading">Three code-compliant backup power architectures</h2>
        <div className={s.grid3}>
          {options.map((item) => (
            <article key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="options" className={`sc-section ${s.band}`}>
        <div className="sc-shell">
          <p className="sc-eyebrow">Side-by-side comparison</p>
          <h2 className="sc-heading">Choosing the right Los Angeles backup system</h2>
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Backup Option</th>
                  <th>Best Fit</th>
                  <th>Permitting &amp; Sizing Notes</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([opt, fit, note]) => (
                  <tr key={opt}>
                    <th scope="row">{opt}</th>
                    <td>{fit}</td>
                    <td>{note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="sc-section sc-shell">
        <p className="sc-eyebrow">Done right by a licensed C-10</p>
        <h2 className="sc-heading">Why hillside &amp; LA homeowners hire Shaffer Construction</h2>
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
            See also{" "}
            <Link prefetch={false} href="/electrical-services/panel-upgrades/">
              Los Angeles electrical panel upgrades
            </Link>.
          </p>
        </div>
      </section>

      <section id="questions" className={`sc-section ${s.band}`}>
        <div className={`sc-shell ${s.questions}`}>
          <div>
            <p className="sc-eyebrow">Common questions</p>
            <h2 className="sc-heading">Battery backup &amp; transfer switch FAQ</h2>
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
