import { COMPANY_SHARE_IMAGE } from "@/app/config";
import { getDb } from "@/lib/db";
import type { Metadata } from "next";
import Link from "next/link";
import LinkCardGrid from "@/app/components/LinkCardGrid";
import { BreadcrumbSchema } from "@/app/components/schemas/BreadcrumbSchema";
import CTA from "@/app/components/CTA";
import ServiceHero from "@/app/components/ServiceHero";
import ServiceAreasMapWrapper from "@/app/components/ServiceAreasMapWrapper";
import { ArrowRight } from "lucide-react";

type ServiceLocation = {
  location_name: string;
  location_slug: string;
};

// Get all location pages from database
async function getLocations(): Promise<ServiceLocation[]> {
  const db = getDb();
  const locations = db.prepare(`
    SELECT location_name, location_slug
    FROM location_pages
    ORDER BY location_name
  `).all() as ServiceLocation[];

  return locations;
}

// Generate metadata
export async function generateMetadata(): Promise<Metadata> {
  const baseUrl = 'https://shaffercon.com';
  const url = `${baseUrl}/service-areas/`;
  const title = "Los Angeles Electrical Service Areas";
  const description = "Find electrical services in Greater Los Angeles, including load studies, EV charging, commercial electrical work, panel upgrades and home repairs.";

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
export default async function ServiceAreasPage() {
  const locations = await getLocations();

  return (
    <main className="sc-light sc-legacy w-full">
      <BreadcrumbSchema
        items={[
          { label: "Home", href: "/" },
          { label: "Service Areas" }
        ]}
      />
      <ServiceHero heading="Electrical service areas" intro="Find local electrical services across Los Angeles County or ask about facilities maintenance for multiple California locations." />

      <section className="sc-shell sc-section">
        <p className="sc-eyebrow">Service areas</p>
        <h2 className="sc-heading">Find your city or neighborhood</h2>
        <ServiceAreasMapWrapper locations={locations} />
        <LinkCardGrid columns={4} items={locations.map(location => ({
          label: location.location_name,
          href: `/service-areas/${location.location_slug}/`,
        }))} />
        <p className="mt-7">Don’t see your location? <Link prefetch={false} className="sc-link" href="/contact-us/">Check your address with us <ArrowRight size={17} /></Link></p>
      </section>
      <section className="sc-section" style={{ background: "var(--sc-pale)" }}>
        <div className="sc-shell grid gap-10 md:grid-cols-2 md:gap-16">
          <div>
            <h2 className="text-2xl font-extrabold">Electrical load studies in Greater LA</h2>
            <p className="sc-intro">Planning a new tenant space, production equipment or EV charging? Ask about field monitoring and reports for your engineer.</p>
            <Link prefetch={false} href="/electrical-load-studies/" className="sc-link mt-3">Explore load studies <ArrowRight size={17} /></Link>
          </div>
          <div>
            <h2 className="text-2xl font-extrabold">Multi-site work across California</h2>
            <p className="sc-intro">For retail chains, warehouses and facilities teams, we coordinate electrical work across multiple locations. Send a list of sites and the scope at each one.</p>
            <Link prefetch={false} href="/statewide-facilities-maintenance/" className="sc-link mt-3">Facilities maintenance <ArrowRight size={17} /></Link>
          </div>
        </div>
      </section>
      <CTA />
    </main>
  );
}
