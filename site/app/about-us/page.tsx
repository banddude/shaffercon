import { COMPANY_SHARE_IMAGE, CSLB_LOOKUP, ENGINEER_URL, STUDY_URL, STUDY_VCARD, telHref, withBasePath } from "@/app/config";
import Link from "next/link";
import type { Metadata } from "next";
import CTA from "@/app/components/CTA";
import ServiceHero from "@/app/components/ServiceHero";
import { Section, Container, Paragraph } from "@/app/components/UI";
import { getSiteConfig } from "@/lib/db";
import { BreadcrumbSchema } from "@/app/components/schemas/BreadcrumbSchema";
import { ArrowRight, ArrowUpRight, ContactRound } from "lucide-react";

// Generate metadata
export async function generateMetadata(): Promise<Metadata> {
  const baseUrl = 'https://shaffercon.com';
  const url = `${baseUrl}/about-us/`;
  const title = "About Our LA Electrical Team";
  const description = "Meet Shaffer Construction, a licensed Los Angeles electrical and general contractor for load studies, EV charging, service upgrades and rebuilds. CSLB #994593.";

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: 'Shaffer Construction',
      locale: 'en_US',
      type: 'website',
      images: [COMPANY_SHARE_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [COMPANY_SHARE_IMAGE],
    },
  };
}

// Page component
export default function AboutPage() {
  const { siteName, contact: { phone, email, address } } = getSiteConfig();

  return (
    <main className="sc-light sc-legacy w-full">
      <BreadcrumbSchema
        items={[
          { label: "Home", href: "/" },
          { label: "About Us" }
        ]}
      />
      <ServiceHero heading="About Shaffer Construction" intro="Los Angeles electrical and general contractors. We measure demand, plan power upgrades and install electrical systems for businesses, industrial facilities, HOAs and homes." />

      {/* Who We Are Section */}
      <Section padding="lg">
        <Container maxWidth="lg">
          <h2 className="sc-heading text-center mb-8">Who we are</h2>
          <div className="max-w-4xl mx-auto space-y-6">
            <Paragraph className="text-center text-lg">
              Mike Shaffer leads Shaffer Construction, Inc. from our Los Angeles office. Our team works with owners, electrical engineers, general contractors and property managers on <Link href="/commercial-service/" prefetch={false} className="underline">commercial electrical work</Link>, <Link href="/commercial-electric-vehicle-chargers/" prefetch={false} className="underline">EV charging</Link> and home service upgrades.
            </Paragraph>
            <Paragraph className="text-center text-lg">
              When a project depends on available power, we can start with an <Link href={STUDY_URL} prefetch={false} className="underline">electrical load study</Link>. We coordinate site access, record demand and share the findings with the people planning the installation.
            </Paragraph>
          </div>
        </Container>
      </Section>

      <section className="sc-section" id="contractor-details" style={{ background: "var(--sc-pale)" }}>
        <div className="sc-shell grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="sc-eyebrow">Contractor information</p>
            <h2 className="sc-heading">Add Shaffer to your bid list</h2>
            <p className="sc-intro">Save our office contact for your next load study. You can also share the scope sheet and sample data with your design team.</p>
            <div className="sc-actions">
              <a className="sc-button" href={withBasePath(STUDY_VCARD)} download>
                <ContactRound size={19} aria-hidden="true" /> Save load study contact
              </a>
              <Link href={ENGINEER_URL} prefetch={false} className="sc-link">
                Resources for engineers <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </div>
          <div className="rounded-md p-6 sm:p-9" style={{ background: "var(--background)" }}>
            <h3 className="text-xl font-extrabold sm:text-2xl">{siteName}</h3>
            <address className="mt-3 not-italic">
              {address.street}<br />{address.city}, {address.state} {address.zip}
              <div className="mt-2 flex flex-wrap gap-x-5">
                <a className="sc-link" href={telHref(phone)}>{phone}</a>
                <a className="sc-link" href={`mailto:${email}`}>{email}</a>
              </div>
            </address>
            <div className="mt-5 border-t pt-5" style={{ borderColor: "var(--sc-border)" }}>
              <p className="font-extrabold">California contractor license #994593</p>
              <p className="mt-2">C-10 Electrical, A General Engineering and B General Building</p>
              <p className="mt-3">Enter our license number on the Contractors State License Board website.</p>
              <a className="sc-link mt-1" href={CSLB_LOOKUP}>
                Check license status <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <CTA />
    </main>
  );
}
