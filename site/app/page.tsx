import type { Metadata } from "next";
import Link from "next/link";
import { Activity, ArrowRight, ArrowUpRight, Building2, House, PlugZap, ShieldCheck } from "lucide-react";
import { ASSET_PATH, PLANNER_URL, COMPANY_SHARE_IMAGE, CSLB_LOOKUP, telHref } from "@/app/config";
import { getSiteConfig } from "@/lib/db";
import { DemandProfile } from "@/app/components/DemandProfile";
import styles from "./Home.module.css";

const title = "Los Angeles Electrician & Electrical Contractor | Shaffer Construction";
const description = "Los Angeles electricians for load studies, EV chargers, electrical panel upgrades, rewiring and fire rebuilds. Request an estimate from Shaffer Construction.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title, description, url: "/", siteName: "Shaffer Construction",
    type: "website", locale: "en_US", images: [COMPANY_SHARE_IMAGE],
  },
  twitter: { card: "summary_large_image", title, description, images: [COMPANY_SHARE_IMAGE] },
};

const shortcuts = [
  { title: "Electrical load studies", Icon: Activity, href: "/electrical-load-studies/" },
  { title: "Commercial electrical", Icon: Building2, href: "/commercial-service/" },
  { title: "EV charger installation", Icon: PlugZap, href: "#charging" },
  { title: "Residential electrical", Icon: House, href: "#residential" },
];

const loadStudyRegions = [
  { label: "Los Angeles", href: "/electrical-load-studies/" },
  { label: "Orange County", href: "/electrical-load-studies/orange-county/" },
  { label: "Inland Empire", href: "/electrical-load-studies/inland-empire/" },
  { label: "San Diego", href: "/electrical-load-studies/san-diego/" },
  { label: "Ventura County", href: "/electrical-load-studies/ventura-county/" },
  { label: "Palm Springs", href: "/electrical-load-studies/palm-springs/" },
  { label: "Santa Barbara", href: "/electrical-load-studies/santa-barbara/" },
  { label: "Bakersfield", href: "/electrical-load-studies/bakersfield/" },
];

const planning = [
  {
    question: "Will your existing service pass NEC 220.87?",
    answer: "Check whether a 30-day load study or 12-month utility demand history can prove headroom before paying for a switchgear upgrade in LADWP, SCE, SDG&E or PG&E territory.",
    label: "Check NEC 220.87 eligibility", href: "/tools/nec-220-87-checker/",
  },
  {
    question: "Is a Zinsco or Federal Pacific panel blocking insurance?",
    answer: "Identify high-risk Zinsco, GTE Sylvania and FPE Stab-Lok panels safely without removing the cover, and download a California underwriting and escrow checklist.",
    label: "Check hazardous panel risk", href: "/tools/hazardous-panel-checker/",
  },
  {
    question: "Can I use a power bill for a load study?",
    answer: "A monthly kWh total shows energy use. Look for peak demand in kW or a download of readings with dates and times. Check which meter covers the equipment you want to add.",
    label: "Check my utility records", href: "/tools/load-study-checker/",
  },
  {
    question: "Why are my panel upgrade quotes so different?",
    answer: "Check whether each bid includes the same meter location, trenching, permit fees and wall repairs. Ask who pays for work left out of the price.",
    label: "Compare panel quotes", href: "/tools/los-angeles-electrical-cost-report/",
  },
];

const services = [
  {
    title: "Commercial & industrial",
    image: "cabinets", alt: "Outdoor electrical cabinets at a charging site", height: 707,
    text: "Plan power for a tenant build-out, new equipment or a service upgrade. We also handle lighting and maintenance for existing facilities.",
    links: [
      ["/commercial-service/", "Commercial electrical"],
      ["/precon/", "Estimating, takeoffs & drafting"],
      ["/led-retrofit-services/", "LED retrofits"],
      ["/statewide-facilities-maintenance/", "Facilities maintenance"],
    ],
  },
  {
    title: "EV charging",
    id: "charging",
    image: "stalls", alt: "Canopy covering several fast charging stations", height: 707,
    text: "From a home charger to a fleet depot, we check available capacity, plan the wiring and install the charging equipment.",
    links: [
      ["/residential-ev-charger/", "Home EV chargers"],
      ["/commercial-electric-vehicle-chargers/", "Commercial & HOA charging"],
      ["/tools/", "Free electrical tools"],
      ["/electrical-load-studies/#projects", "Charger capacity studies"],
    ],
  },
  {
    title: "Residential electrical",
    id: "residential",
    image: "panel", alt: "New residential meter and circuit breaker panel", height: 1280,
    text: "Get help with a panel replacement, a dedicated circuit or a rebuild. Our Los Angeles team coordinates the electrical work and permits.",
    links: [
      ["/electrical-services/panel-upgrades/", "Panel & service upgrades"],
      ["/electrical-services/zinsco-panel-replacement-los-angeles/", "Zinsco panel replacement"],
      ["/electrical-services/federal-pacific-panel-replacement-los-angeles/", "Federal Pacific (Stab-Lok) replacement"],
      ["/house-rewiring/", "House rewiring"],
      ["/tools/hazardous-panel-checker/", "Hazardous panel & insurance checker"],
      ["/service-areas/", "Find your neighborhood"],
      ["/contact-us/", "Request a home estimate"],
    ],
  },
];

export default function Home() {
  const { contact } = getSiteConfig();
  const photo = ASSET_PATH("/images/field/crew");
  return (
    <main className="sc-light">
      <section className={`sc-dark ${styles.hero}`}>
        <img className={styles.heroImage} alt="Crews placing concrete around electrical conduit at a charging site" width={1278} height={960} fetchPriority="high"
          src={`${photo}-1278.webp`} srcSet={`${photo}-760.webp 760w, ${photo}-1278.webp 1278w`}
          sizes="(max-width: 690px) 100vw, 62vw" />
        <div className={`sc-shell ${styles.heroCopy}`}>
          <p className="sc-eyebrow">Licensed &amp; insured <span aria-hidden="true">/</span> CSLB #994593</p>
          <h1 className="sc-display">Los Angeles <br />Electricians</h1>
          <p className="sc-intro">
            Electrical load studies, EV charger installation, panel upgrades and rewiring for homes and commercial buildings across Greater LA.
          </p>
          <div className="sc-actions">
            <Link className="sc-button" prefetch={false} href="/electrical-load-studies/">Load studies <ArrowRight size={19} /></Link>
            <Link className="sc-button sc-button--outline" prefetch={false} href="/contact-us/">Get a quote <ArrowUpRight size={18} /></Link>
          </div>
        </div>
      </section>

      <nav className={`sc-shell ${styles.shortcuts}`} aria-label="Popular electrical services">
        {shortcuts.map(({ title, Icon, href }) => (
          <Link key={href} href={href} prefetch={false}>
            <Icon size={40} strokeWidth={1.65} aria-hidden="true" />
            <span>{title}</span>
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        ))}
      </nav>

      <section className={`sc-section ${styles.study}`}>
        <div className={`sc-shell ${styles.feature}`}>
          <div>
            <p className="sc-eyebrow">Electrical load studies</p>
            <h2 className="sc-heading">Can your building handle the new load?</h2>
            <p className="sc-intro">We measure demand at your service, feeder or panel before you add EV chargers, HVAC or new equipment. See how a <Link className="underline underline-offset-4" prefetch={false} href={PLANNER_URL}>30-day load study</Link> fits your project schedule.</p>
            <div className="sc-actions">
              <Link className="sc-button" prefetch={false} href="/contact-us/?service=load-study">Request a load study <ArrowRight size={18} /></Link>
              <Link className="sc-link" prefetch={false} href="/electrical-load-studies/for-engineers/">For engineers <ArrowUpRight size={17} /></Link>
            </div>
          </div>
          <div><DemandProfile />
            <Link className="sc-link mt-4" prefetch={false} href="/electrical-load-studies/case-studies/">Compare two real load studies <ArrowUpRight size={17}/></Link>
          </div>
        </div>
        <nav className={`sc-shell ${styles.regionBar}`} aria-label="California electrical load study regions">
          <span>30-day load studies across California:</span>
          {loadStudyRegions.map(({ label, href }) => (
            <Link key={href} href={href} prefetch={false}>{label}</Link>
          ))}
        </nav>
      </section>

      <section id="planning" className={`sc-shell sc-section ${styles.planning}`}>
        <div>
          <p className="sc-eyebrow">Free electrical tools</p>
          <h2 className="sc-heading">Before you get a quote</h2>
          <p>Work through the numbers and save a PDF. No sign-up required.</p>
          <Link href="/tools/" prefetch={false} className="sc-link">Find all electrical tools <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
        <div>
          {planning.map(item => (
            <article key={item.href}>
              <h3>{item.question}</h3>
              <p>{item.answer}</p>
              <Link className="sc-link" prefetch={false} href={item.href}>{item.label} <ArrowUpRight size={17} aria-hidden="true" /></Link>
            </article>
          ))}
        </div>
      </section>

      <section id="services" className="sc-shell sc-section">
        <p className="sc-eyebrow">Our services</p>
        <h2 className="sc-heading">Electrical work in Los Angeles</h2>
        <div className={styles.services}>
          {services.map(service => (
            <article key={service.title} id={service.id}>
              <img width={960} height={service.height} loading="lazy" decoding="async"
                sizes="(max-width: 720px) 92vw, (max-width: 1440px) 29vw, 420px"
                srcSet={`${ASSET_PATH(`/images/field/${service.image}-480.webp`)} 480w, ${ASSET_PATH(`/images/field/${service.image}-960.webp` )} 960w`}
                src={ASSET_PATH(`/images/field/${service.image}-960.webp`)} alt={service.alt} />
              <h3>{service.title}</h3>
              <p>{service.text}</p>
              <ul>
                {service.links.map(([href, label]) => (
                  <li key={href}><Link href={href} prefetch={false}>{label} <ArrowUpRight size={17} /></Link></li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.study}>
        <div className="sc-shell sc-section">
          <p className="sc-eyebrow">Reconstruction</p>
          <h2 className="sc-heading">Planning a fire rebuild?</h2>
          <p className="sc-intro max-w-3xl">Start with the right permit office and utility. Compare temporary power, permanent service, wiring and restoration as separate parts of your bid.</p>
          <div className="sc-actions">
            <Link prefetch={false} href="/service-areas/altadena/#rebuild" className="sc-link">Altadena · Eaton Fire <ArrowRight size={17}/></Link>
            <Link prefetch={false} href="/service-areas/pacific-palisades/#rebuild" className="sc-link">Pacific Palisades · Palisades Fire <ArrowRight size={17}/></Link>
            <Link prefetch={false} href="/tools/electrical-bid-checklist/?project=rebuild" className="sc-link">Check a rebuild bid <ArrowRight size={17}/></Link>
            <Link prefetch={false} href="/tools/compare-electrical-rebuild-bids/" className="sc-link">Compare rebuild prices <ArrowRight size={17}/></Link>
          </div>
        </div>
      </section>

      <section className={`sc-dark ${styles.local}`}>
        <div className={`sc-shell ${styles.feature}`}>
          <img src={ASSET_PATH("/images/field/canopy-960.webp")} width={960} height={697}
            sizes="(max-width: 900px) 92vw, (max-width: 1440px) 43vw, 620px"
            srcSet={`${ASSET_PATH("/images/field/canopy-480.webp")} 480w, ${ASSET_PATH("/images/field/canopy-960.webp")} 960w`}
            alt="Rows of outdoor EV chargers under solar canopies" loading="lazy" decoding="async" />
          <div className="sc-section">
            <p className="sc-eyebrow">Shaffer Construction, Inc.</p>
            <h2 className="sc-heading">Talk to our LA office</h2>
            <p className="sc-intro">Tell us where the job is and what you’re adding or changing. We’ll help you decide whether to start with a load study, a site visit or an installation estimate.</p>
            <p className={styles.license}><ShieldCheck size={22} aria-hidden="true" /> <a className="text-inherit underline underline-offset-4" href={CSLB_LOOKUP}>CSLB #994593</a> · A, B &amp; C-10</p>
            <div className="sc-actions">
              <a className="sc-button" href={telHref(contact.phone)}>Call {contact.phone}</a>
              <Link href="/contact-us/" prefetch={false} className="sc-button sc-button--outline">Get a quote <ArrowRight size={17} /></Link>
            </div>
            <div className={styles.officeLinks}>
              <a href={`mailto:${contact.email}`}>{contact.email}</a>
              <Link href="/about-us/" prefetch={false}>About Shaffer <ArrowUpRight size={16} /></Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
