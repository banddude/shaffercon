import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, Phone, Plus, ShieldCheck } from "lucide-react";
import { ASSET_PATH, CSLB_LOOKUP, telHref } from "@/app/config";
import { getSiteConfig } from "@/lib/db";
import { BreadcrumbSchema } from "@/app/components/schemas/BreadcrumbSchema";
import { FAQPageSchema } from "@/app/components/schemas/FAQPageSchema";
import { ServiceSchema } from "@/app/components/schemas/ServiceSchema";
import s from "@/app/electrical-services/HazardousPanelPage.module.css";

const title = "DIR Prevailing Wage & Public Works Electrical Contractor Los Angeles";
const description =
  "California DIR #1000065014 & CSLB #994593 (Class A, B & C-10) prevailing-wage electrical & EV infrastructure subcontractor in Greater Los Angeles. Licensed, insured & bonded.";
const canonicalUrl = "https://shaffercon.com/public-works-prevailing-wage-electrical-los-angeles/";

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
    images: [{ url: "https://shaffercon.com/images/field/service-960.webp", width: 960, height: 720, alt: "Commercial and public works electrical switchgear installation in Los Angeles" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["https://shaffercon.com/images/field/service-960.webp"],
  },
};

const capabilities = [
  {
    title: "Active DIR #1000065014 & certified payroll",
    text: "Registered California Public Works Contractor with active DIR compliance, certified payroll reporting (eCPR / LCPtracker) and licensed self-performed C-10 crews.",
  },
  {
    title: "Triple license: Class A, Class B & Class C-10",
    text: "One bonded Los Angeles subcontractor capable of underground civil duct banks, concrete pads, switchgear, commercial EV fleet depots, LED site lighting and interior electrical rough-in.",
  },
  {
    title: "Pre-construction takeoffs, CAD & 30-day load studies",
    text: "Accurate Division 26 bid takeoffs, contractor CAD shop drawings, as-built record drawings and calibrated AEMC PEL 103 30-day load studies before mobilization.",
  },
];

const credentials: Array<[string, string]> = [
  ["Legal Business Name", "Shaffer Construction, Inc. (California Corporation, est. 2014 / inc. 2017)"],
  ["California CSLB License", "#994593 — Class A (General Engineering), Class B (General Building), Class C-10 (Electrical)"],
  ["California DIR Registration", "#1000065014 (Active Public Works Contractor)"],
  ["Insurance & Bonding", "Licensed, insured (GL & Workers' Comp) and bonded — COI & surety bonding letter provided upon bid invitation"],
  ["Headquarters & Bid Desk", "325 N. Larchmont Blvd. #202, Los Angeles, CA 90004 · (323) 642-8509 · hello@shaffercon.com"],
  ["Geographic Scope", "Greater Los Angeles public works & electrical construction; statewide California 30-day NEC 220.87 load studies & power quality monitoring"],
];

const checklist = [
  {
    label: "Municipal facilities, parks, yards & fleet EV depots",
    detail: "Switchgear replacements, Level 2 & DCFC EV make-ready (Tesla, ChargePoint, BTC Power, Autel), site lighting, trenching and utility coordination for LA-area city and county facilities.",
  },
  {
    label: "Transit, aviation, port & LA28-adjacent commercial builds",
    detail: "Division 26 electrical scopes, tenant improvements, emergency lighting, power quality monitoring and record drawings delivered on strict general contractor schedules.",
  },
  {
    label: "School, healthcare & institutional retrofits",
    detail: "30-day baseline NEC 220.87 load studies, LED retrofits, distribution upgrades and phased off-hours shutdowns with clean closeout submittals.",
  },
  {
    label: "Responsive estimating & Division 26 bid coverage",
    detail: "Send ITBs, drawings and addenda directly to hello@shaffercon.com for itemized, scope-clear Division 26 proposals.",
  },
];

const faqs = [
  {
    question: "Is Shaffer Construction registered with the California DIR for prevailing-wage projects?",
    answer: "Yes. Shaffer Construction, Inc. maintains active California DIR Public Works Contractor registration (#1000065014) alongside active CSLB License #994593 (Class A, Class B and Class C-10).",
  },
  {
    question: "Can prime GCs request a Certificate of Insurance, W-9 and bonding letter for prequalification?",
    answer: "Yes. Email your prequalification packet or ITB to hello@shaffercon.com or call (323) 642-8509 and we will return our current W-9, Certificate of Insurance, DIR verification and surety bonding letter promptly.",
  },
  {
    question: "Do you self-perform both electrical and underground civil duct-bank trenching?",
    answer: "Yes. Because we hold Class A General Engineering, Class B General Building and Class C-10 Electrical classifications under CSLB #994593, we self-perform underground electrical trenching, concrete pads and Division 26 electrical installations in Greater Los Angeles.",
  },
  {
    question: "Can you provide Division 26 pre-construction estimating, CAD shop drawings or 30-day load studies?",
    answer: "Yes. Visit /precon/ for contractor electrical takeoffs and CAD drafting, or /electrical-load-studies/for-engineers/ for calibrated 30-day NEC 220.87 AEMC PEL 103 field metering available statewide across California.",
  },
  {
    question: "Where do you bid public works electrical construction?",
    answer: "We bid public works and commercial electrical construction across Greater Los Angeles. For 30-day NEC 220.87 electrical load studies and power quality monitoring, we mobilize statewide across California.",
  },
];

export default function PublicWorksElectricalPage() {
  const { phone } = getSiteConfig().contact;
  const quoteHref = "/contact-us/?service=commercial_electrical";

  return (
    <main className="sc-light">
      <ServiceSchema
        serviceName="DIR Prevailing Wage & Public Works Electrical Contractor in Los Angeles"
        description={description}
        areaServed="Los Angeles"
        url={canonicalUrl}
      />
      <FAQPageSchema faqs={faqs} />
      <BreadcrumbSchema
        items={[
          { label: "Home", href: "/" },
          { label: "Commercial electrical", href: "/commercial-service/" },
          { label: "Public works & DIR electrical" },
        ]}
      />

      <section className={`sc-dark ${s.hero}`}>
        <img
          src={ASSET_PATH("/images/field/service-960.webp")}
          alt="Commercial and public works electrical switchgear installation in Los Angeles"
          fetchPriority="high"
        />
        <div className={`sc-shell ${s.heroInner}`}>
          <p className="sc-eyebrow">California DIR #1000065014 · CSLB #994593 (A, B &amp; C-10)</p>
          <h1 className="sc-display">DIR prevailing-wage &amp; public works electrical contractor in Los Angeles</h1>
          <aside className={s.capsule} aria-label="Quick answer">
            <p className={s.capsuleLabel}>Prime GC Prequalification Summary</p>
            <p>
              Shaffer Construction, Inc. is a licensed, insured and bonded Los Angeles public works electrical and
              general engineering contractor holding California CSLB #994593 (Class A, Class B &amp; Class C-10) and
              active DIR Registration #1000065014. We self-perform Division 26 electrical, commercial switchgear,
              prevailing-wage EV fleet make-ready and underground civil scopes across Greater Los Angeles.
            </p>
          </aside>
          <p className="sc-intro">
            Add a responsive, DIR-registered Class A, B &amp; C-10 electrical subcontractor to your Los Angeles
            prevailing-wage bid list. Send ITBs and prequalification packets to hello@shaffercon.com.
          </p>
          <div className="sc-actions">
            <Link href={quoteHref} prefetch={false} className="sc-button">
              Send ITB or prequal request <ArrowRight size={18} />
            </Link>
            <a href={telHref(phone)} className="sc-button sc-button--outline">
              <Phone size={18} /> Call {phone}
            </a>
          </div>
        </div>
      </section>

      <nav aria-label="Public works contractor resources" className={s.jump}>
        <div className="sc-shell">
          <Link prefetch={false} href="#credentials">Credentials &amp; DIR #</Link>
          <Link prefetch={false} href="#scopes">Public works scopes</Link>
          <Link prefetch={false} href="/precon/">Estimating &amp; CAD <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href="/commercial-ev-make-ready-los-angeles/">Turnkey EV make-ready <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href="#questions">Common questions</Link>
        </div>
      </nav>

      <section className="sc-section sc-shell">
        <p className="sc-eyebrow">Built for prime GCs &amp; agencies</p>
        <h2 className="sc-heading">Core public works &amp; prevailing-wage capabilities</h2>
        <div className={s.grid3}>
          {capabilities.map((item) => (
            <article key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="credentials" className={`sc-section ${s.band}`}>
        <div className="sc-shell">
          <p className="sc-eyebrow">Verified contractor data</p>
          <h2 className="sc-heading">Contractor prequalification snapshot</h2>
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Credential / Field</th>
                  <th>Verified Information</th>
                </tr>
              </thead>
              <tbody>
                {credentials.map(([field, val]) => (
                  <tr key={field}>
                    <th scope="row">{field}</th>
                    <td>{val}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section id="scopes" className="sc-section sc-shell">
        <p className="sc-eyebrow">Division 26 &amp; civil support</p>
        <h2 className="sc-heading">Public works scopes we bid in Greater Los Angeles</h2>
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
            <strong>Verify license directly:</strong>{" "}
            <a href={CSLB_LOOKUP} target="_blank" rel="noopener noreferrer">California CSLB #994593</a> · Active DIR
            Public Works Registration #1000065014 · Bid desk: hello@shaffercon.com · (323) 642-8509.
          </p>
        </div>
      </section>

      <section id="questions" className={`sc-section ${s.band}`}>
        <div className={`sc-shell ${s.questions}`}>
          <div>
            <p className="sc-eyebrow">Common questions</p>
            <h2 className="sc-heading">Public works &amp; DIR FAQ</h2>
            <div className="sc-actions">
              <Link href={quoteHref} prefetch={false} className="sc-button">Send ITB / prequal <ArrowRight size={17} /></Link>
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
