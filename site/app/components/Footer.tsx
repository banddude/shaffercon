import Link from "next/link";
import { CSLB_LOOKUP, ENGINEER_URL, PRECON_URL, STUDY_URL, telHref } from "@/app/config";
import type { SiteConfig } from "@/lib/db";
import { FooterGroup } from "./FooterControls";
import QuoteLink from "./QuoteLink";
import { ArrowUp, ArrowUpRight, ChevronDown, Mail, Phone, ShieldCheck } from "lucide-react";
import styles from "./Footer.module.css";

const services = [
  { label: "Electrical load studies", href: STUDY_URL },
  { label: "Commercial electrical", href: "/commercial-service/" },
  { label: "Panel upgrades", href: "/electrical-services/panel-upgrades/" },
  { label: "Zinsco panel replacement", href: "/electrical-services/zinsco-panel-replacement-los-angeles/" },
  { label: "Federal Pacific (Stab-Lok)", href: "/electrical-services/federal-pacific-panel-replacement-los-angeles/" },
  { label: "Challenger panel replacement", href: "/electrical-services/challenger-panel-replacement-los-angeles/" },
  { label: "Pushmatic & split-bus panels", href: "/electrical-services/pushmatic-split-bus-panel-replacement-los-angeles/" },
  { label: "Insurance panel replacement", href: "/electrical-services/insurance-panel-replacement-los-angeles/" },
  { label: "Commercial switchgear upgrades", href: "/electrical-services/commercial-switchgear-upgrade-los-angeles/" },
  { label: "House rewiring", href: "/house-rewiring/" },
  { label: "Estimating, takeoffs & CAD", href: PRECON_URL },
  { label: "Commercial EV charging", href: "/commercial-electric-vehicle-chargers/" },
  { label: "Home EV charging", href: "/residential-ev-charger/" },
  { label: "LED retrofits", href: "/led-retrofit-services/" },
  { label: "Facilities maintenance", href: "/statewide-facilities-maintenance/" },
  { label: "Venetian plaster", href: "/venetian-plaster-los-angeles/" },
];

const resources = [
  { label: "Free electrical tools", href: "/tools/" },
  { label: "NEC 220.87 load study checker", href: "/tools/nec-220-87-checker/" },
  { label: "Green Button NEC 220.87 calculator", href: "/tools/green-button-load-study-calculator/" },
  { label: "Hazardous panel checker", href: "/tools/hazardous-panel-checker/" },
  { label: "Electrician arcade", href: "/games/" },
  { label: "Load study case studies", href: "/electrical-load-studies/case-studies/" },
  { label: "Altadena rebuilds", href: "/service-areas/altadena/#rebuild" },
  { label: "Pacific Palisades rebuilds", href: "/service-areas/pacific-palisades/#rebuild" },
  { label: "For engineers", href: ENGINEER_URL },
  { label: "For realtors", href: "/realtors/" },
  { label: "Service areas", href: "/service-areas/" },
  { label: "Industry insights", href: "/industry-insights/" },
  { label: "About Shaffer", href: "/about-us/" },
  { label: "Request a quote", href: "/contact-us/" },
];

const POPULAR_AREA_SERVICES: { href: string; label: string }[] = [
  { href: "/electrical-load-studies/", label: "Los Angeles Electrical Load Studies" },
  { href: "/electrical-load-studies/orange-county/", label: "Orange County Electrical Load Studies" },
  { href: "/electrical-load-studies/inland-empire/", label: "Inland Empire & San Bernardino Load Studies" },
  { href: "/electrical-load-studies/san-diego/", label: "San Diego Electrical Load Studies" },
  { href: "/electrical-load-studies/ventura-county/", label: "Ventura County Electrical Load Studies" },
  { href: "/electrical-load-studies/palm-springs/", label: "Palm Springs & Coachella Valley Load Studies" },
  { href: "/electrical-load-studies/santa-barbara/", label: "Santa Barbara Electrical Load Studies" },
  { href: "/electrical-load-studies/bakersfield/", label: "Bakersfield & Kern County Load Studies" },
  { href: "/electrical-load-studies/bay-area/", label: "Bay Area & San Jose PG&E Load Studies" },
  { href: "/electrical-load-studies/sacramento/", label: "Sacramento & SMUD Load Studies" },
  { href: "/service-areas/silver-lake/residential-ev-charger-installation/", label: "EV Charger Installation in Silver Lake" },
  { href: "/service-areas/los-feliz/residential-electrical-panel-upgrades/", label: "Panel Upgrades in Los Feliz" },
  { href: "/service-areas/pasadena/residential-ev-charger-installation/", label: "EV Charger Installation in Pasadena" },
  { href: "/service-areas/beverly-hills/residential-electrical-panel-upgrades/", label: "Panel Upgrades in Beverly Hills" },
  { href: "/service-areas/santa-monica/residential-lighting-installation-retrofitting/", label: "Lighting Installation in Santa Monica" },
  { href: "/service-areas/long-beach/residential-ev-charger-installation/", label: "EV Charger Installation in Long Beach" },
  { href: "/service-areas/west-hollywood/residential-ev-charger-installation/", label: "EV Charger Installation in West Hollywood" },
  { href: "/service-areas/glendale/residential-electrical-panel-upgrades/", label: "Panel Upgrades in Glendale" },
  { href: "/service-areas/culver-city/residential-ev-charger-installation/", label: "EV Charger Installation in Culver City" },
  { href: "/service-areas/sherman-oaks/", label: "Electrician in Sherman Oaks" },
  { href: "/service-areas/highland-park/residential-electrical-safety-inspections/", label: "Safety Inspections in Highland Park" },
  { href: "/service-areas/venice/residential-lighting-installation-retrofitting/", label: "Lighting Installation in Venice" },
];

function FooterLinks({ items }: { items: { label: string, href: string }[] }) {
  return (
    <ul>
      {items.map(item => (
        <li key={item.href}>{item.href === "/contact-us/"
          ? <QuoteLink>{item.label}</QuoteLink>
          : <Link prefetch={false} href={item.href}>{item.label}</Link>}</li>
      ))}
    </ul>
  );
}

export default function Footer({ siteConfig }: { siteConfig: SiteConfig }) {
  const { siteName, contact, business, social } = siteConfig;
  const { phone, email, address, workingHours } = contact;
  return (
    <footer id="site-footer" className={`sc-light ${styles.footer}`} aria-label="Shaffer Construction">
      <div className="sc-shell">
        <div className={styles.grid}>
          <div className={styles.office}>
            <Link prefetch={false} href="/" className={styles.name}>{siteName}</Link>
            <div className={styles.actions}>
              <a className={styles.phone} href={telHref(phone)}><Phone size={17} aria-hidden="true"/>{phone}</a>
              <QuoteLink className={styles.quote}>Get a quote <ArrowUpRight size={17} aria-hidden="true" /></QuoteLink>
            </div>
            <a href={`mailto:${email}`} className={styles.email}><Mail size={17} aria-hidden="true"/>{email}</a>
            <p>{workingHours} Pacific</p>
            <address>{address.street}<br/>{address.city}, {address.state} {address.zip}</address>
          </div>
          <FooterGroup title="Electrical services"><FooterLinks items={services} /></FooterGroup>
          <FooterGroup title="Resources & company"><FooterLinks items={resources} /></FooterGroup>
          <div className={styles.credentials}>
            <a href={CSLB_LOOKUP}><ShieldCheck size={19} aria-hidden="true"/>CSLB #994593</a>
            <ul>{business.licenses.map(license => <li key={license}>{license}</li>)}</ul>
          </div>
        </div>
        <details className={styles.areas}>
          <summary>California load studies &amp; LA neighborhoods<ChevronDown size={18} aria-hidden="true"/></summary>
          <FooterLinks items={POPULAR_AREA_SERVICES} />
        </details>
        <div className={styles.legal}>
          <span>© {new Date().getFullYear()} {siteName}</span>
          {social.facebook && <a href={social.facebook} rel="me">Facebook</a>}
          {social.instagram && <a href={social.instagram} rel="me">Instagram</a>}
          <a href="#top">Back to top <ArrowUp size={15} aria-hidden="true"/></a>
        </div>
      </div>
    </footer>
  );
}
