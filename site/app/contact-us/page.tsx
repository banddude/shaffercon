import type { Metadata } from "next";
import Link from "next/link";
import { Mail, Phone, ArrowUpRight } from "lucide-react";
import { getSiteConfig } from "@/lib/db";
import ContactForm from "@/app/components/ContactForm";
import catalog from "@/app/tools/catalog.json";
import { BreadcrumbSchema } from "@/app/components/schemas/BreadcrumbSchema";
import { COMPANY_SHARE_IMAGE, CSLB_LOOKUP, ENGINEER_URL, PRECON_URL, STUDY_URL, telHref } from "@/app/config";
import styles from "./Contact.module.css";

const title = "Request an Electrical Quote | Shaffer Construction";
// Pass only the public labels and slugs needed for a quote. Keep tool logic,
// entries, PDFs and the full catalog out of the contact form client bundle.
const tools = catalog.map(({ slug, title, service }) => ({ slug, title, service }));
const description = "Call (323) 642-8509 or send project details for a Los Angeles load study, EV installation, panel upgrade or commercial electrical estimate.";
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/contact-us/" },
  openGraph: {
    title, description, url: "/contact-us/", siteName: "Shaffer Construction",
    locale: "en_US", type: "website", images: [COMPANY_SHARE_IMAGE],
  },
  twitter: { card: "summary_large_image", title, description, images: [COMPANY_SHARE_IMAGE] },
};

export default function ContactPage() {
  const siteConfig = getSiteConfig();
  const { phone, email, workingHours, address } = siteConfig.contact;
  const office = `${address.street}, ${address.city}, ${address.state} ${address.zip}`;

  return (
    <main className="sc-light">
      <BreadcrumbSchema items={[{ label: "Home", href: "/" }, { label: "Contact us" }]} />
      <div className={styles.background}>
        <div className={`sc-shell ${styles.layout}`}>
          <div className={styles.intro}>
            <p className="sc-eyebrow">Los Angeles · CSLB #994593</p>
            <h1 className="sc-display">Request a quote</h1>
            <p className="sc-intro">Tell us what you need. Our Los Angeles office will follow up about your project.</p>
            <div className={styles.direct}>
              <a href={telHref(phone)}><Phone size={20} aria-hidden="true" /> {phone}</a>
              <a href={`mailto:${email}`}><Mail size={20} aria-hidden="true" /> {email}</a>
            </div>
            <p className={styles.hours}>{workingHours} Pacific</p>
          </div>
          <div className={styles.form}>
            <ContactForm siteConfig={siteConfig} tools={tools} />
          </div>
          <div className={styles.more}>
            <h2>Sending plans or photos?</h2>
            <p>Email existing drawings, equipment specs or plan check comments to <a href={`mailto:${email}?subject=Project%20documents`}>{email}</a> with the site address. Leave electrical covers closed.</p>
            <Link prefetch={false} href={ENGINEER_URL} className="sc-link">Load study resources for engineers <ArrowUpRight size={16} /></Link>
            <h2>Los Angeles office</h2>
            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(office)}`}>{office}</a>
            <p><a href={CSLB_LOOKUP}>CSLB #994593</a> · A, B &amp; C-10</p>
          </div>
        </div>
      </div>
      <nav className={`sc-shell ${styles.links}`} aria-label="Project resources">
        <Link prefetch={false} href={STUDY_URL}>Electrical load studies</Link>
        <Link prefetch={false} href={PRECON_URL}>Pre-construction &amp; CAD</Link>
        <Link prefetch={false} href="/commercial-service/">Commercial services</Link>
        <Link prefetch={false} href="/service-areas/">Service areas</Link>
        <Link prefetch={false} href="/realtors/">For realtors</Link>
      </nav>
    </main>
  );
}
