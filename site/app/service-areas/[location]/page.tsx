import Rebuild, { rebuildFor } from '@/app/_work/Rebuild';
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "@/lib/db";
import { getLocalSeoFacts, serviceDisplayFromSlug } from "@/lib/local-seo";
import { isPriorityService } from "@/lib/seo-priority";

// Show ALL services on the hub (not just priority) so every nested service
// page gets at least one internal link from its city hub. Priority services
// are ordered first for emphasis.
function sortPriorityFirst<T extends { service_type: string; service_name: string }>(services: T[]): T[] {
  return [...services].sort(
    (a, b) =>
      Number(isPriorityService(b.service_type, b.service_name)) -
      Number(isPriorityService(a.service_type, a.service_name))
  );
}
import type { Metadata } from "next";
import { ASSET_PATH, COMPANY_SHARE_IMAGE } from "@/app/config";
import CTA from "@/app/components/CTA";
import ServiceHero from "@/app/components/ServiceHero";
import LinkCardGrid from "@/app/components/LinkCardGrid";
import LocalProofSection from "@/app/components/LocalProofSection";
import { LocalBusinessSchema } from "@/app/components/schemas/LocalBusinessSchema";
import { BreadcrumbSchema } from "@/app/components/schemas/BreadcrumbSchema";
import { Zap, MapPin } from "lucide-react";

// Helper function to decode HTML entities
function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&#038;/g, '&')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'");
}

interface PageProps {
  params: Promise<{
    location: string;
  }>;
}

// Generate static params for all location pages
export async function generateStaticParams() {
  const db = getDb();
  const locations = db.prepare(`
    SELECT DISTINCT location_slug
    FROM location_pages
  `).all() as Array<{ location_slug: string }>;

  return locations.map(({ location_slug }) => ({
    location: location_slug,
  }));
}

// Get location page data
async function getLocationPage(locationSlug: string) {
  const db = getDb();
  const page = db.prepare(`
    SELECT p.id, p.slug, p.title, p.date, p.meta_title, p.meta_description, p.canonical_url, p.og_image,
           lp.id as location_id, lp.location_name, lp.location_slug, lp.tagline,
           lp.about_paragraph_1, lp.about_paragraph_2,
           lp.residential_intro, lp.commercial_intro, lp.closing_cta,
           lp.city, lp.zip_code, lp.latitude, lp.longitude
    FROM pages_all p
    JOIN location_pages lp ON p.id = lp.page_id
    WHERE lp.location_slug = ?
  `).get(locationSlug) as any;

  if (!page) return null;

  // Get related services
  const relatedServices = db.prepare(`
    SELECT service_name FROM location_related_services
    WHERE location_page_id = ?
    ORDER BY display_order
  `).all(page.location_id) as Array<{ service_name: string }>;

  // Get nearby areas
  const nearbyAreas = db.prepare(`
    SELECT area_name, area_slug FROM location_nearby_areas
    WHERE location_page_id = ?
    ORDER BY display_order
  `).all(page.location_id) as Array<{ area_name: string; area_slug: string }>;

  // Hardcoded list of all residential services
  const residentialServices = [
    { service_name: 'backup-generator-installation', service_type: 'residential' },
    { service_name: 'breaker-panel-service-maintenance', service_type: 'residential' },
    { service_name: 'ceiling-fan-fixture-installation', service_type: 'residential' },
    { service_name: 'complete-electrical-rewiring', service_type: 'residential' },
    { service_name: 'data-network-av-wiring', service_type: 'residential' },
    { service_name: 'dedicated-equipment-circuits', service_type: 'residential' },
    { service_name: 'electrical-code-compliance-corrections', service_type: 'residential' },
    { service_name: 'electrical-panel-upgrades', service_type: 'residential' },
    { service_name: 'electrical-safety-inspections', service_type: 'residential' },
    { service_name: 'electrical-troubleshooting-repairs', service_type: 'residential' },
    { service_name: 'energy-efficiency-upgrades', service_type: 'residential' },
    { service_name: 'ev-charger-installation', service_type: 'residential' },
    { service_name: 'exhaust-fan-ventilation-wiring', service_type: 'residential' },
    { service_name: 'landscape-outdoor-lighting', service_type: 'residential' },
    { service_name: 'lighting-installation-retrofitting', service_type: 'residential' },
    { service_name: 'outlet-switch-dimmer-services', service_type: 'residential' },
    { service_name: 'pool-hot-tub-spa-electrical', service_type: 'residential' },
    { service_name: 'security-motion-lighting', service_type: 'residential' },
    { service_name: 'smart-automation-systems', service_type: 'residential' },
    { service_name: 'whole-building-surge-protection', service_type: 'residential' },
  ];

  // Hardcoded list of all commercial services
  const commercialServices = [
    { service_name: 'backup-generator-installation', service_type: 'commercial' },
    { service_name: 'breaker-panel-service-maintenance', service_type: 'commercial' },
    { service_name: 'ceiling-fan-fixture-installation', service_type: 'commercial' },
    { service_name: 'complete-electrical-rewiring', service_type: 'commercial' },
    { service_name: 'data-network-av-wiring', service_type: 'commercial' },
    { service_name: 'dedicated-equipment-circuits', service_type: 'commercial' },
    { service_name: 'electrical-code-compliance-corrections', service_type: 'commercial' },
    { service_name: 'electrical-panel-upgrades', service_type: 'commercial' },
    { service_name: 'electrical-safety-inspections', service_type: 'commercial' },
    { service_name: 'electrical-troubleshooting-repairs', service_type: 'commercial' },
    { service_name: 'energy-efficiency-upgrades', service_type: 'commercial' },
    { service_name: 'ev-charger-installation', service_type: 'commercial' },
    { service_name: 'exhaust-fan-ventilation-wiring', service_type: 'commercial' },
    { service_name: 'landscape-outdoor-lighting', service_type: 'commercial' },
    { service_name: 'lighting-installation-retrofitting', service_type: 'commercial' },
    { service_name: 'outlet-switch-dimmer-services', service_type: 'commercial' },
    { service_name: 'pool-hot-tub-spa-electrical', service_type: 'commercial' },
    { service_name: 'security-motion-lighting', service_type: 'commercial' },
    { service_name: 'smart-automation-systems', service_type: 'commercial' },
    { service_name: 'whole-building-surge-protection', service_type: 'commercial' },
  ];

  return {
    ...page,
    relatedServices: relatedServices.map(s => s.service_name),
    nearbyAreas,
    localSeoFacts: getLocalSeoFacts(db, page.location_slug, page.location_name),
    residentialServices: sortPriorityFirst(residentialServices),
    commercialServices: sortPriorityFirst(commercialServices),
  };
}

// Generate metadata
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { location } = await params;
  const page = await getLocationPage(location);

  if (!page) {
    return {
      title: "Location Not Found",
    };
  }

  const baseUrl = 'https://shaffercon.com';
  const url = `${baseUrl}/service-areas/${location}/`;
  const recovery = rebuildFor(location);
  const title = recovery?.title || page.meta_title || page.title;
  const description = recovery?.description || page.meta_description || page.tagline || '';

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url: url,
      siteName: 'Shaffer Construction',
      locale: 'en_US',
      type: 'website',
      images: page.og_image && !page.og_image.includes('/wp-content/') ? [page.og_image] : [COMPANY_SHARE_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: page.og_image && !page.og_image.includes('/wp-content/') ? [page.og_image] : [COMPANY_SHARE_IMAGE],
    },
  };
}

// Page component
export default async function LocationPage({ params }: PageProps) {
  const { location } = await params;
  const page = await getLocationPage(location);

  if (!page) {
    notFound();
  }

  const baseUrl = 'https://shaffercon.com';
  const pageUrl = `${baseUrl}/service-areas/${location}/`;

  const recovery = rebuildFor(location);
  const quote = recovery ? '/contact-us/?service=general_construction&scope='+location : '/contact-us/';
  // Get all service names for this location
  const allServices = [
    "Electrical load studies",
    ...[...page.commercialServices, ...page.residentialServices].map(service =>
      `${service.service_type === "commercial" ? "Commercial" : "Residential"} ${serviceDisplayFromSlug(service.service_name)}`),
  ];

  return (
    <main className="sc-light sc-legacy w-full">
      {/* LocalBusiness Schema */}
      <LocalBusinessSchema
        areaServed={page.location_name}
        serviceUrl={pageUrl}
        services={allServices}
        city={page.city}
        zipCode={page.zip_code}
        latitude={page.latitude}
        longitude={page.longitude}
        utilityName={page.localSeoFacts.utilityName}
        permitOffice={page.localSeoFacts.permitOffice}
      />

      {/* Breadcrumb Schema */}
      <BreadcrumbSchema
        items={[
          { label: "Service Areas", href: "/service-areas" },
          { label: page.location_name }
        ]}
      />

      <ServiceHero quoteHref={quote} photo={recovery ? "trench" : "crew"} heading={recovery ? recovery.name+" electrician & fire rebuilds" : `Electrical services in ${page.location_name}`}
        intro={recovery?.intro || `Plan a tenant improvement, EV installation, service upgrade or repair with a licensed contractor serving ${page.location_name}.`} />
      <nav className="sc-shell py-6 flex flex-wrap gap-x-8 gap-y-1" aria-label="Find electrical services">
        <Link prefetch={false} href="/electrical-load-studies/" className="sc-link">Electrical load studies</Link>
        <Link prefetch={false} href="#commercial" className="sc-link">Commercial services</Link>
        <Link prefetch={false} href="#residential" className="sc-link">Residential services</Link>
        <Link prefetch={false} href="/electrical-load-studies/for-engineers/" className="sc-link">For engineers</Link>
      </nav>

      <Rebuild slug={location}/>
      <LocalProofSection
        locationName={page.location_name}
        locationSlug={page.location_slug}
        facts={page.localSeoFacts}
      />

      {(["commercial", "residential"] as const).map(type => {
        const services = type === "commercial" ? page.commercialServices : page.residentialServices;
        if (!services?.length) return null;
        return (
          <section id={type} key={type} className="sc-shell py-10 md:py-14">
            <h2 className="sc-heading">{type} electrical services</h2>
            <LinkCardGrid
              items={services.map((service: { service_name: string }) => ({
                label: serviceDisplayFromSlug(service.service_name),
                href: `/service-areas/${location}/${type}-${service.service_name}/`,
              }))}
              columns={4}
            />
          </section>
        );
      })}

      {/* Project Gallery */}
      <section className="py-10 md:py-14" style={{ background: "var(--section-gray)" }}>
        <div className="sc-shell">
          <h2 className="sc-heading mb-8">From the project archive</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <img
              src={ASSET_PATH("/images/field/canopy-960.webp")}
              loading="lazy" decoding="async" width={960} height={697}
              alt="EV charging stations under a solar canopy"
              className="w-full h-64 object-cover rounded-lg"
              style={{ border: "1px solid var(--section-border)" }}
            />
            <img
              src={ASSET_PATH("/images/field/equipment-960.webp")}
              loading="lazy" decoding="async" width={960} height={1277}
              alt="Outdoor electrical equipment on a concrete pad"
              className="w-full h-64 object-cover rounded-lg"
              style={{ border: "1px solid var(--section-border)" }}
            />
            <img
              src={ASSET_PATH("/images/field/wall-960.webp")}
              loading="lazy" decoding="async" width={960} height={1280}
              alt="Wall-mounted EV charger near a residential electric meter"
              className="w-full h-64 object-cover rounded-lg"
              style={{ border: "1px solid var(--section-border)" }}
            />
          </div>
        </div>
      </section>

      {/* Featured Services & Nearby Areas - Side by Side */}
      {(page.relatedServices?.length > 0 || page.nearbyAreas?.length > 0) && (
        <section className="py-10 md:py-14">
          <div className="sc-shell">
            <div className="grid md:grid-cols-2 gap-12">

              {/* Featured Services */}
              {page.relatedServices && page.relatedServices.length > 0 && (
                <div>
                  <h2 className="sc-heading mb-6">
                    Featured services in {page.location_name}
                  </h2>
                  <ul className="space-y-3">
                    {page.relatedServices.map((service: string, index: number) => {
                      // Extract service type and name from format like "Residential Outlet Switch Dimmer Services"
                      const parts = service.split(' ');
                      const serviceType = parts[0].toLowerCase();

                      // Create a mapping of display names to actual slugs
                      const displayNameToSlug: { [key: string]: string } = {
                        'Backup Generator Installation': 'backup-generator-installation',
                        'Breaker Panel Service Maintenance': 'breaker-panel-service-maintenance',
                        'Ceiling Fan Fixture Installation': 'ceiling-fan-fixture-installation',
                        'Complete Electrical Rewiring': 'complete-electrical-rewiring',
                        'Data Network Av Wiring': 'data-network-av-wiring',
                        'Data Network AV Wiring': 'data-network-av-wiring',
                        'Dedicated Equipment Circuits': 'dedicated-equipment-circuits',
                        'Electrical Code Compliance Corrections': 'electrical-code-compliance-corrections',
                        'Electrical Panel Upgrades': 'electrical-panel-upgrades',
                        'Electrical Safety Inspections': 'electrical-safety-inspections',
                        'Electrical Troubleshooting Repairs': 'electrical-troubleshooting-repairs',
                        'Energy Efficiency Upgrades': 'energy-efficiency-upgrades',
                        'Ev Charger Installation': 'ev-charger-installation',
                        'EV Charger Installation': 'ev-charger-installation',
                        'Exhaust Fan Ventilation Wiring': 'exhaust-fan-ventilation-wiring',
                        'Landscape Outdoor Lighting': 'landscape-outdoor-lighting',
                        'Lighting Installation Retrofitting': 'lighting-installation-retrofitting',
                        'Outlet Switch Dimmer Services': 'outlet-switch-dimmer-services',
                        'Pool Hot Tub Spa Electrical': 'pool-hot-tub-spa-electrical',
                        'Security Motion Lighting': 'security-motion-lighting',
                        'Smart Automation Systems': 'smart-automation-systems',
                        'Whole Building Surge Protection': 'whole-building-surge-protection',
                      };

                      const displayName = parts.slice(1).join(' ');
                      const serviceName = displayNameToSlug[displayName] || parts.slice(1).join(' ').toLowerCase().replace(/\s+/g, '-');

                      return (
                        <li key={index}>
                          <Link prefetch={false}
                            href={`/service-areas/${location}/${serviceType}-${serviceName}/`}
                            className="flex items-center gap-3 p-4 rounded-lg transition-all hover:translate-x-1"
                            style={{
                              background: "var(--background)",
                              border: "1px solid var(--section-border)",
                              textDecoration: "none"
                            }}
                          >
                            <Zap className="w-5 h-5 flex-shrink-0" style={{ color: "var(--sc-blue)" }} />
                            <span className="text-base font-medium" style={{ color: "var(--text)" }}>
                              {`${serviceType === "commercial" ? "Commercial" : "Residential"} ${serviceDisplayFromSlug(serviceName)}`}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {/* Nearby Areas */}
              {page.nearbyAreas && page.nearbyAreas.length > 0 && (
                <div>
                  <h2 className="sc-heading mb-6">
                    We also serve
                  </h2>
                  <ul className="space-y-3">
                    {page.nearbyAreas.map((area: any, index: number) => (
                      <li key={index}>
                        <Link prefetch={false}
                          href={`/service-areas/${area.area_slug}/`}
                          className="flex items-center gap-3 p-4 rounded-lg transition-all hover:translate-x-1"
                          style={{
                            background: "var(--background)",
                            border: "1px solid var(--section-border)",
                            textDecoration: "none"
                          }}
                        >
                          <MapPin className="w-5 h-5 flex-shrink-0" style={{ color: "var(--sc-blue)" }} />
                          <span className="text-base font-medium" style={{ color: "var(--text)" }}>
                            {area.area_name}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

            </div>
          </div>
        </section>
      )}

      {/* Contact CTA */}
      <CTA
        heading={`Need electrical services in ${page.location_name}?`}
        text="Share the job location, scope and timing with our Los Angeles office."
        buttonText="Get a free estimate"
        buttonHref={quote}
      />
    </main>
  );
}
