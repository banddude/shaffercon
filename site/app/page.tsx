import type { Metadata } from "next";
import Link from "next/link";
import { Activity, ArrowRight, ArrowUpRight, Building2, House, PlugZap, ShieldCheck } from "lucide-react";
import { ASSET_PATH, PLANNER_URL, COMPANY_SHARE_IMAGE, CSLB_LOOKUP, telHref } from "@/app/config";
import { getSiteConfig } from "@/lib/db";
import { DemandProfile } from "@/app/components/DemandProfile";
import styles from "./Home.module.css";

const title = "Los Angeles Electrical Contractor | Shaffer Construction";
const description = "Electrical load studies, EV charging and service upgrades in Los Angeles. Licensed C-10 contractor for businesses, industrial sites, HOAs and homes.";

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
  { title: "EV charger installation", Icon: PlugZap, href: "/commercial-electric-vehicle-chargers/" },
  { title: "Residential electrical", Icon: House, href: "#residential" },
];

const services = [
  {
    title: "Commercial & industrial",
    image: "commercial-power", alt: "A row of power inverters at a commercial site", height: 480,
    text: "Plan power for a tenant build-out, new equipment or a service upgrade. We also handle lighting and maintenance for existing facilities.",
    links: [
      ["/commercial-service/", "Commercial electrical"],
      ["/led-retrofit-services/", "LED retrofits"],
      ["/statewide-facilities-maintenance/", "Facilities maintenance"],
    ],
  },
  {
    title: "EV charging",
    image: "ev-canopy", alt: "Outdoor EV charging stations under a solar canopy", height: 540,
    text: "From a home charger to a fleet depot, we check available capacity, plan the wiring and install the charging equipment.",
    links: [
      ["/commercial-electric-vehicle-chargers/", "Commercial & HOA charging"],
      ["/residential-ev-charger/", "Home EV chargers"],
      ["/tools/", "Free electrical tools"],
      ["/electrical-load-studies/#projects", "Charger capacity studies"],
    ],
  },
  {
    title: "Residential electrical",
    id: "residential",
    image: "home-power", alt: "Wall-mounted home batteries and electrical equipment", height: 526,
    text: "Get help with a panel replacement, a dedicated circuit or a rebuild. Our Los Angeles team coordinates the electrical work and permits.",
    links: [
      ["/industry-insights/complete-guide-electrical-panel-upgrades-los-angeles/", "Panel upgrade guide"],
      ["/tools/panel-upgrade-checker/", "Check your panel"],
      ["/service-areas/", "Find your neighborhood"],
      ["/contact-us/", "Request a home estimate"],
    ],
  },
];

export default function Home() {
  const { contact } = getSiteConfig();
  const photo = ASSET_PATH("/images/services/los-angeles-electrical-contractor");
  return (
    <main className="sc-light">
      <section className={`sc-dark ${styles.hero}`}>
        <img className={styles.heroImage} alt="" width={1920} height={800} fetchPriority="high"
          src={`${photo}-1440.webp`}
          srcSet={`${photo}-960.webp 960w, ${photo}-1440.webp 1440w, ${photo}-1920.webp 1920w`}
          sizes="(max-width: 690px) 100vw, (max-width: 1100px) 125vw, 100vw" />
        <div className={`sc-shell ${styles.heroCopy}`}>
          <p className="sc-eyebrow">Licensed &amp; insured <span aria-hidden="true">/</span> CSLB #994593</p>
          <h1 className="sc-display">Los Angeles<br />Electrical Contractor</h1>
          <p className="sc-intro">
            Electrical load studies, EV charging and power upgrades for businesses, industrial facilities, HOAs and homes across Greater LA.
          </p>
          <div className="sc-actions">
            <Link className="sc-button" prefetch={false} href="/electrical-load-studies/">Explore load studies <ArrowRight size={19} /></Link>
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
          <DemandProfile />
        </div>
      </section>

      <section id="services" className="sc-shell sc-section">
        <p className="sc-eyebrow">Our services</p>
        <h2 className="sc-heading">Electrical work in Los Angeles</h2>
        <div className={styles.services}>
          {services.map(service => (
            <article key={service.title} id={service.id}>
              <img width={720} height={service.height} loading="lazy" decoding="async"
                sizes="(max-width: 720px) 92vw, (max-width: 1440px) 29vw, 420px"
                srcSet={`${ASSET_PATH(`/images/services/${service.image}-420.webp`)} 420w, ${ASSET_PATH(`/images/services/${service.image}-720.webp`)} 720w`}
                src={ASSET_PATH(`/images/services/${service.image}-720.webp`)} alt={service.alt} />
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

      <section className={`sc-dark ${styles.local}`}>
        <div className={`sc-shell ${styles.feature}`}>
          <img src={ASSET_PATH("/images/services/shaffer-van-800.webp")} width={800} height={500}
            sizes="(max-width: 900px) 92vw, (max-width: 1440px) 43vw, 620px"
            srcSet={`${ASSET_PATH("/images/services/shaffer-van-480.webp")} 480w, ${ASSET_PATH("/images/services/shaffer-van-800.webp")} 800w`}
            alt="Shaffer Construction service van outside a Los Angeles home" loading="lazy" decoding="async" />
          <div className="sc-section">
            <p className="sc-eyebrow">Shaffer Construction, Inc.</p>
            <h2 className="sc-heading">Talk to our LA office</h2>
            <p className="sc-intro">Tell us where the job is and what you’re adding or changing. We’ll help you decide whether to start with a load study, a site visit or an installation estimate.</p>
            <p className={styles.license}><ShieldCheck size={22} aria-hidden="true" /> <a className="text-inherit underline underline-offset-4" href={CSLB_LOOKUP}>CSLB #994593</a> · A, B &amp; C-10</p>
            <div className="sc-actions">
              <a className="sc-button" href={telHref(contact.phone)}>Call {contact.phone}</a>
              <Link href="/about-us/" prefetch={false} className="sc-link">About Shaffer <ArrowRight size={17} /></Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
