import Link from "next/link";
import { CSLB_LOOKUP, ENGINEER_URL, PRECON_URL, STUDY_URL, telHref } from "@/app/config";
import type { SiteConfig } from "@/lib/db";
import { Mail, Phone } from "lucide-react";
import styles from "./Footer.module.css";

const services = [
  { label: "Electrical load studies", href: STUDY_URL },
  { label: "Commercial electrical", href: "/commercial-service/" },
  { label: "Panel upgrades", href: "/electrical-services/panel-upgrades/" },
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
        <li key={item.href}><Link prefetch={false} href={item.href}>{item.label}</Link></li>
      ))}
    </ul>
  );
}

export default function Footer({ siteConfig }: { siteConfig: SiteConfig }) {
  const { siteName, contact, business, social } = siteConfig;
  const { phone, email, address, workingHours } = contact;
  return (
    <footer className={`sc-light sc-dark ${styles.footer}`}>
      <div className="sc-shell">
        <div className={styles.grid}>
          <div className={styles.office}>
            <Link prefetch={false} href="/" className={styles.name}>{siteName}</Link>
            <a href={telHref(phone)}><Phone size={17} />{phone}</a>
            <a href={`mailto:${email}`}><Mail size={17} />{email}</a>
            <p>{workingHours}</p>
            <address>{address.street}<br />{address.city}, {address.state} {address.zip}</address>
          </div>
          <div><h2>Services</h2><FooterLinks items={services} /></div>
          <div><h2>Company</h2><FooterLinks items={resources} /></div>
          <div>
            <h2>Licenses</h2>
            {business.licenses.map(license => <p key={license}>{license}</p>)}
            <a className="underline underline-offset-4" href={CSLB_LOOKUP}>Look up CSLB #994593</a>
          </div>
        </div>
        <details className={styles.areas}>
          <summary>Popular services by neighborhood</summary>
          <FooterLinks items={POPULAR_AREA_SERVICES} />
        </details>
        <div className={styles.legal}>
          <span>© {new Date().getFullYear()} {siteName}</span>
          {social.facebook && <a href={social.facebook} rel="me">Facebook</a>}
          {social.instagram && <a href={social.instagram} rel="me">Instagram</a>}
        </div>
      </div>
    </footer>
  );
}
