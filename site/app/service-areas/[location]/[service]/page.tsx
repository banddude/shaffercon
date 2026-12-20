import { serviceCategoryForPath } from '@/app/lib/analytics';
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "@/lib/db";
import serviceDescriptions from "../../descriptions.json";
import { isPriorityService } from "@/lib/seo-priority";
import { getLocalSeoFacts } from "@/lib/local-seo";
import type { Metadata } from "next";
import { Section, Container, SectionHeading, Paragraph } from "@/app/components/UI";
import { ASSET_PATH, COMPANY_SHARE_IMAGE } from "@/app/config";
import CTA from "@/app/components/CTA";
import ServiceHero from "@/app/components/ServiceHero";
import LinkCardGrid from "@/app/components/LinkCardGrid";
import LocalProofSection from "@/app/components/LocalProofSection";
import { FAQPageSchema } from "@/app/components/schemas/FAQPageSchema";
import { ServiceSchema } from "@/app/components/schemas/ServiceSchema";
import { LocalBusinessSchema } from "@/app/components/schemas/LocalBusinessSchema";
import { BreadcrumbSchema } from "@/app/components/schemas/BreadcrumbSchema";
import { Zap, Shield, Award, CheckCircle, MapPin, Wrench } from "lucide-react";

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

interface ServiceHubLink {
  href: string;
  label: string;
}

function getServiceHubLinks(serviceType: string, serviceName: string): ServiceHubLink[] {
  if (serviceName === "complete-electrical-rewiring") {
    return [
      serviceType==="residential" ? {href:"/house-rewiring/",label:"Whole-house or partial rewiring?"} : {href:"/precon/electrical-takeoffs/",label:"Measure electrical work from plans"},
      {href:"/tools/electrical-bid-checklist/?project="+(serviceType==="residential"?"rewire":"bid"),label:"Check for missing bid items"},
      {href:"/tools/panel-directory/",label:"Make a circuit directory"},
      {href:"/electrical-services/panel-upgrades/",label:"Panel and service upgrades"},
    ];
  }
  if (["electrical-panel-upgrades", "dedicated-equipment-circuits"].includes(serviceName)) {
    return [
      { href: "/electrical-load-studies/", label: "Electrical load studies for new equipment" },
      { href: "/electrical-services/panel-upgrades/", label: "Panel replacement or service upgrade?" },
      { href: "/tools/panel-upgrade-checker/", label: "Panel upgrade checklist" },
      { href: "/tools/los-angeles-electrical-cost-report/", label: "Compare panel upgrade quotes" },
      { href: "/tools/panel-directory/", label: "Free circuit directory maker" },
      { href: serviceType === "commercial" ? "/electrical-load-studies/for-engineers/" : "/industry-insights/electrical-load-study-cost-los-angeles/",
        label: serviceType === "commercial" ? "Monitoring scope for engineers" : "What affects load study cost" },
    ];
  }
  if (serviceName !== "ev-charger-installation") return [];

  const hub = serviceType === "commercial"
    ? { href: "/commercial-electric-vehicle-chargers/", label: "Commercial EV charger installation in Los Angeles" }
    : { href: "/residential-ev-charger/", label: "Home EV charger installation in Los Angeles" };

  return [
    hub,
    serviceType==="commercial" ? {href:"/tools/hoa-ev-charging/",label:"Plan shared charging"} : {href:"/tools/ev-charger-speed/",label:"Compare overnight charging speeds"},
    { href: "/tools/ev-site-planner/", label: "Plan a charger location" },
    serviceType === "commercial" ? {href: "/tools/electrical-load-letter-template/", label: "Prepare a load letter worksheet"} : {href: "/industry-insights/ev-charger-installation-guide/", label: "View four EV charging layouts"},
    serviceType === "commercial"
      ? { href: "/tools/ev-charger-capacity/", label: "Compare EV charging scenarios" }
      : { href: "/tools/ev-charger-installation-cost/", label: "Estimate your EV installation budget" },
    { href: "/electrical-load-studies/", label: "Electrical load studies for EV charging" },
  ];
}

interface PageProps {
  params: Promise<{
    location: string;
    service: string;
  }>;
}

interface PriorityServiceDetail {
  eyebrow: string;
  heading: string;
  body: string;
  points: Array<{
    title: string;
    text: string;
  }>;
}

function getPriorityServiceDetail(
  serviceType: string,
  serviceName: string,
  locationName: string,
  serviceDisplayName: string
): PriorityServiceDetail | null {
  if (!isPriorityService(serviceType, serviceName)) {
    return null;
  }

  const audience = serviceType === "commercial" ? "businesses and property teams" : "homeowners";
  const localContext = `in ${locationName}`;

  const details: Record<string, Omit<PriorityServiceDetail, "heading">> = {
    "complete-electrical-rewiring": {
      eyebrow: "Rewiring scope",
      body: `For ${audience} ${localContext}, the first step is to identify which circuits serve the spaces being changed and what else shares those circuits. We compare targeted replacement with a larger rewire before planning access and outages.`,
      points: serviceType==="residential" ? [
        {title:"Existing wiring",text:"Bring inspection notes or a room list. A site review can distinguish older wiring that is still live from abandoned runs."},
        {title:"Living through the work",text:"Agree on work areas, outage windows, access for the crew and which rooms need power at the end of each day."},
        {title:"Finish repairs",text:"Confirm which openings are needed, who patches drywall or plaster, and whether texture and paint are included."},
      ] : [
        {title:"Operating hours",text:"Identify equipment that must stay in service and arrange a shutdown sequence with the building and affected tenants."},
        {title:"Work boundaries",text:"Mark circuits to remove, extend or retain. Confirm responsibility for controls, low voltage, access and firestopping."},
        {title:"Closeout",text:"Define the test plan, inspection coordination, label updates and any record drawings before the work begins."},
      ],
    },
    "ev-charger-installation": {
      eyebrow: "EV charging scope",
      body: `A good EV charger installation ${localContext} starts with load capacity, charger placement, conduit routing, breaker sizing, and inspection requirements. We plan the electrical path before installation so the charger is reliable, serviceable, and ready for daily use.`,
      points: [
        {
          title: "Load and panel review",
          text: `We check available capacity, panel condition, feeder limits, and whether the project needs a load study or panel upgrade before quoting the final path.`,
        },
        {
          title: "Charger location planning",
          text: `We plan wall mounted chargers, pedestals, parking clearances, conduit runs, and weather exposure so the finished installation fits the property.`,
        },
        {
          title: "Permits and inspection",
          text: `We prepare the electrical scope for permit review, installation, labeling, and inspection so the work is documented correctly.`,
        },
      ],
    },
    "electrical-panel-upgrades": {
      eyebrow: "Panel upgrade planning",
      body: `Panel upgrade work ${localContext} depends on load calculations, service capacity, meter equipment, utility requirements, and inspection timing. We look at the whole electrical system before replacing equipment.`,
      points: [
        {
          title: "Service capacity",
          text: `We review existing loads, future EV or HVAC needs, available service size, and whether utility coordination is needed before work starts.`,
        },
        {
          title: "Equipment layout",
          text: `We check panel clearances, grounding, bonding, labeling, breaker compatibility, and the best location for safe long term access.`,
        },
        {
          title: "Inspection path",
          text: `We plan the permit, shutdown window, utility release if needed, and final inspection so the upgrade does not turn into a drawn out project.`,
        },
      ],
    },
    "electrical-safety-inspections": {
      eyebrow: "Safety inspection scope",
      body: `Our electrical safety inspections ${localContext} identify hazards and document the repairs to consider. We look for overloaded circuits, unsafe panels, poor grounding, damaged wiring, improper devices, and code issues that can affect insurance, sale, occupancy, or tenant safety.`,
      points: [
        {
          title: "Panel and breaker review",
          text: `We check labeling, breaker fit, heat signs, corrosion, grounding, bonding, and known problem equipment where access allows.`,
        },
        {
          title: "Circuit and device checks",
          text: `We review GFCI and AFCI protection, exposed wiring, junction boxes, outdoor equipment, lighting, and common failure points.`,
        },
        {
          title: "Clear repair path",
          text: `We separate urgent safety items from recommended improvements so you can make practical decisions about the next step.`,
        },
      ],
    },
    "electrical-code-compliance-corrections": {
      eyebrow: "Code correction planning",
      body: `Code correction work ${localContext} needs a clear path from violation, inspection note, or property report to completed repair. We translate the issue into buildable electrical work and help close out the correction cleanly.`,
      points: [
        {
          title: "Correction review",
          text: `We review inspection notes, photos, panel schedules, and site conditions so the repair addresses the actual issue.`,
        },
        {
          title: "Compliant repair scope",
          text: `We plan wiring, boxes, protection, labeling, grounding, clearances, and device changes around the relevant code requirement.`,
        },
        {
          title: "Inspection support",
          text: `We help prepare the work for reinspection with practical documentation and a finished installation that is easy to verify.`,
        },
      ],
    },
    "lighting-installation-retrofitting": {
      eyebrow: "Lighting upgrade scope",
      body: `Lighting installation and retrofit work ${localContext} should improve visibility, maintenance, energy use, and control. We plan fixture selection, switching, dimming, access, and wiring before installation so the finished lighting works the way the space is used.`,
      points: [
        {
          title: "Fixture and control plan",
          text: `We review light levels, fixture spacing, dimming needs, switching zones, sensors, and operating hours before installation.`,
        },
        {
          title: "Wiring and access",
          text: `We plan attic, ceiling, exterior, or tenant space access so the wiring route is practical and clean.`,
        },
        {
          title: "Efficiency and maintenance",
          text: `We consider LED output, service life, driver access, replacement parts, and energy savings for the property.`,
        },
      ],
    },
    "breaker-panel-service-maintenance": {
      eyebrow: "Panel maintenance scope",
      body: `Breaker panel service ${localContext} is about finding weak connections, aging breakers, poor labeling, nuisance trips, heat marks, corrosion, and capacity issues before they become failures. We approach panel work as both troubleshooting and prevention.`,
      points: [
        {
          title: "Panel condition",
          text: `We review breaker fit, labeling, conductor condition, visible heat damage, grounding, bonding, and enclosure condition where access allows.`,
        },
        {
          title: "Load and circuit behavior",
          text: `We trace nuisance trips, overloaded circuits, equipment loads, and signs that the panel is no longer serving the property well.`,
        },
        {
          title: "Repair or upgrade path",
          text: `We identify when maintenance is enough and when replacement, new circuits, or a larger panel should be considered.`,
        },
      ],
    },
    "dedicated-equipment-circuits": {
      eyebrow: "Dedicated circuit planning",
      body: `Dedicated equipment circuits ${localContext} need correct amperage, conductor sizing, breaker selection, disconnects, routing, and equipment location. We build the circuit around the actual equipment requirements instead of guessing from the appliance name.`,
      points: [
        {
          title: "Equipment requirements",
          text: `We review nameplates, manufacturer instructions, amperage, voltage, plug type, disconnect needs, and startup loads.`,
        },
        {
          title: "Circuit route",
          text: `We plan the route through walls, ceiling, exterior areas, conduit, or crawl spaces so the finished work is durable and accessible.`,
        },
        {
          title: "Panel capacity",
          text: `We confirm available breaker space and capacity before installation, especially when the circuit supports EV, HVAC, kitchen, shop, or commercial equipment.`,
        },
      ],
    },
    "electrical-troubleshooting-repairs": {
      eyebrow: "Troubleshooting process",
      body: `Electrical troubleshooting ${localContext} is most useful when it isolates the source of the problem, explains the risk, and gives a practical repair path. We trace symptoms back to circuits, devices, panels, wiring, or equipment instead of only replacing visible parts.`,
      points: [
        {
          title: "Symptom review",
          text: `We start with outages, flickering lights, nuisance trips, hot devices, burning smells, dead outlets, or equipment issues and narrow the likely circuit.`,
        },
        {
          title: "Targeted testing",
          text: `We test safely at accessible devices, panels, breakers, junctions, and equipment to find the actual fault.`,
        },
        {
          title: "Repair priority",
          text: `We explain what needs immediate repair, what can be monitored, and what should be upgraded to prevent repeated failures.`,
        },
      ],
    },
    "energy-efficiency-upgrades": {
      eyebrow: "Efficiency upgrade scope",
      body: `Energy efficiency upgrades ${localContext} should reduce operating cost without creating maintenance issues. We focus on lighting, controls, equipment circuits, panel condition, and practical electrical upgrades for ${audience}.`,
      points: [
        {
          title: "Usage review",
          text: `We look at lighting schedules, common loads, tenant usage, equipment operation, and where electrical changes can make a measurable difference.`,
        },
        {
          title: "Controls and upgrades",
          text: `We plan LEDs, occupancy sensors, timers, dimming, exterior controls, and circuit improvements around how the property is used.`,
        },
        {
          title: "Long term maintenance",
          text: `We consider replacement access, driver locations, labeling, and fixture standardization so the upgrade remains easy to maintain.`,
        },
      ],
    },
    "backup-generator-installation": {
      eyebrow: "Generator installation scope",
      body: `Backup generator installation ${localContext} requires load planning, transfer equipment, location requirements, fuel coordination, grounding, and inspection. We plan the electrical side around the loads that actually need to stay on.`,
      points: [
        {
          title: "Critical load planning",
          text: `We identify which circuits or equipment need backup power, then size the electrical scope around realistic startup and running loads.`,
        },
        {
          title: "Transfer equipment",
          text: `We plan manual or automatic transfer equipment, panel connections, labeling, and safe separation from utility power.`,
        },
        {
          title: "Site coordination",
          text: `We review generator placement, electrical routing, clearances, fuel coordination, noise concerns, and inspection requirements.`,
        },
      ],
    },
  };

  const detail = details[serviceName];

  if (!detail) {
    return null;
  }

  return {
    ...detail,
    heading: `${serviceDisplayName} planning in ${locationName}`,
  };
}

// Generate static params for all service detail pages
export async function generateStaticParams() {
  const db = getDb();
  const services = db.prepare(`
    SELECT DISTINCT sp.location, sp.service_type, sp.service_name
    FROM service_pages sp
  `).all() as Array<{ location: string; service_type: string; service_name: string }>;

  return services.map(({ location, service_type, service_name }) => ({
    location: location.replace(/\s+/g, '-').toLowerCase(),
    service: `${service_type}-${service_name}`,
  }));
}

// Keep the search snippet and Service schema in sync with the public resource index.
const descriptions: Readonly<Record<string, string>> = serviceDescriptions;

// Get service page data
async function getServicePage(location: string, service: string) {
  const [serviceType, ...serviceNameParts] = service.split('-');
  const serviceName = serviceNameParts.join('-');

  // Convert location slug back to location name (e.g., "culver-city" -> "culver city")
  const locationDb = location.replace(/-/g, ' ');

  const db = getDb();

  // Get basic page data including hero_intro and closing_content
  const page = db.prepare(`
    SELECT sp.*, pa.slug, pa.meta_title, pa.meta_description, pa.canonical_url,
           lp.location_slug, lp.location_name, lp.city, lp.zip_code, lp.latitude, lp.longitude
    FROM service_pages sp
    LEFT JOIN pages_all pa ON sp.page_id = pa.id
    LEFT JOIN location_pages lp ON LOWER(lp.location_name) = LOWER(sp.location)
    WHERE sp.location = ? AND sp.service_type = ? AND sp.service_name = ?
  `).get(locationDb, serviceType, serviceName) as any;

  if (!page) return null;

  // Get benefits
  const benefits = db.prepare(`
    SELECT heading, content
    FROM service_benefits
    WHERE service_page_id = ?
    ORDER BY benefit_order
  `).all(page.id);

  // Get offerings
  const offerings = db.prepare(`
    SELECT offering
    FROM service_offerings
    WHERE service_page_id = ?
    ORDER BY offering_order
  `).all(page.id);

  // Get FAQs
  const faqs = db.prepare(`
    SELECT question, answer
    FROM service_faqs
    WHERE service_page_id = ?
    ORDER BY faq_order
  `).all(page.id);

  // A sale or the age of the property alone doesn't establish the required scope.
  const rewire = serviceName === "complete-electrical-rewiring";
  const home = serviceType === "residential";
  const rewireQuestions = [
    {question:home?"Does the entire house need rewiring?":"Can we rewire only the tenant space?",
     answer:"The boundary depends on circuit routing, equipment condition and the proposed changes. Document what will be disconnected, what remains in use and what needs inspection before choosing a scope."},
    {question:home?"Can the house stay occupied?":"Can we stay open during the work?",
     answer:home?"Plan room access and outages with the electrician before the job. If essential circuits or safe access cannot be maintained, plan for time away.":"Confirm after-hours access, affected systems and any temporary feeds with the building team before committing to a schedule."},
    {question:"Is panel replacement included in a rewire?",
     answer:"Check the written bid. Branch wiring, panel replacement and utility service changes are separate decisions and can be priced on separate lines."},
  ];
  // Get related services
  const relatedServices = db.prepare(`
    SELECT service_name
    FROM service_related_services
    WHERE service_page_id = ?
    ORDER BY display_order
  `).all(page.id);

  // Get nearby areas
  const nearbyAreas = db.prepare(`
    SELECT area_name
    FROM service_nearby_areas
    WHERE service_page_id = ?
    ORDER BY display_order
  `).all(page.id);

  return {
    ...page,
    closing_content: rewire ? "" : page.closing_content?.replace("guarantee insurance approval", "document the completed corrections for your insurer’s review"),
    ...(rewire ? {offerings_intro:""}:{}),
    meta_description: descriptions[`${location}/${service}`] ?? page.meta_description,
    localSeoFacts: getLocalSeoFacts(
      db,
      page.location_slug || location,
      page.location_name || locationDb.split(" ").map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(" "),
    ),
    benefits: benefits.map((b: any) => ({ heading: b.heading, content: b.content })),
    offerings: rewire ? [
      "Circuit tracing and scope review", home ? "Kitchen, laundry and bathroom circuits" : "Tenant distribution and equipment feeds",
      "Replacement of affected branch circuits", home ? "Lighting, outlets and switches" : "Lighting, receptacles and control connections",
      "Access and repair planning", "Testing, circuit labels and inspection coordination",
    ] : offerings.map((o: any) => o.offering),
    faqs: rewire ? rewireQuestions : faqs.map((f: any) => ({ question: f.question, answer: f.answer })),
    relatedServices: relatedServices.map((r: any) => r.service_name),
    nearbyAreas: nearbyAreas.map((a: any) => a.area_name),
  };
}

// Generate metadata
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { location, service } = await params;
  const page = await getServicePage(location, service);

  if (!page) {
    return {
      title: "Service Not Found",
    };
  }

  const baseUrl = 'https://shaffercon.com';
  const url = `${baseUrl}/service-areas/${location}/${service}/`;

  // Build proper display name (handle EV/AV/LED/GFCI/AFCI abbreviations)
  const locationDisplay = location.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  const [stype, ...snameParts] = service.split('-');
  const sdispName = snameParts
    .join('-')
    .split('-')
    .map(w => {
      if (w === 'ev') return 'EV';
      if (w === 'av') return 'AV';
      if (w === 'led') return 'LED';
      if (w === 'gfci') return 'GFCI';
      if (w === 'afci') return 'AFCI';
      return w.charAt(0).toUpperCase() + w.slice(1);
    })
    .join(' ')
    .replace('Data Network Av', 'Data, Network & AV')
    .replace('Data Network AV', 'Data, Network & AV')
    .replace('Pool Hot Tub Spa', 'Pool, Hot Tub & Spa')
    .replace('Troubleshooting Repairs', 'Troubleshooting & Repairs');
  const computedTitle = `${stype.charAt(0).toUpperCase() + stype.slice(1)} ${sdispName} in ${locationDisplay}`;

  const title = page.meta_title || computedTitle;
  const description = page.meta_description || page.hero_intro || "Professional electrical services";

  return {
    title: { absolute: title },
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
export default async function ServiceDetailPage({ params }: PageProps) {
  const { location, service } = await params;
  const page = await getServicePage(location, service);

  if (!page) {
    notFound();
  }

  const locationName = location.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

  // Generate service display name for breadcrumb
  const [serviceType, ...serviceNameParts] = service.split('-');
  const serviceName = serviceNameParts.join('-');
  const serviceDisplayName = serviceName
    .split('-')
    .map(w => {
      // Handle common abbreviations
      if (w === 'ev') return 'EV';
      if (w === 'av') return 'AV';
      if (w === 'led') return 'LED';
      if (w === 'gfci') return 'GFCI';
      if (w === 'afci') return 'AFCI';
      return w.charAt(0).toUpperCase() + w.slice(1);
    })
    .join(' ')
    .replace('Data Network Av', 'Data, Network & AV')
    .replace('Data Network AV', 'Data, Network & AV')
    .replace('Pool Hot Tub Spa', 'Pool, Hot Tub & Spa')
    .replace('Troubleshooting Repairs', 'Troubleshooting & Repairs');
  const fullServiceName = `${serviceType.charAt(0).toUpperCase() + serviceType.slice(1)} ${serviceDisplayName}`;

  const baseUrl = 'https://shaffercon.com';
  const pageUrl = `${baseUrl}/service-areas/${location}/${service}/`;

  // Get page title from database
  const db = getDb();
  const pageData = db.prepare(`
    SELECT pa.title
    FROM service_pages sp
    LEFT JOIN pages_all pa ON sp.page_id = pa.id
    WHERE sp.page_id = ?
  `).get(page.page_id) as any;

  const pageTitle = pageData?.title || fullServiceName;
  const priorityDetail = getPriorityServiceDetail(serviceType, serviceName, locationName, serviceDisplayName);
  const serviceHubLinks = getServiceHubLinks(serviceType, serviceName);
  const quote = "/contact-us/?service=" + serviceCategoryForPath("/service-areas/"+location+"/"+service+"/");
  const rewiring = serviceName==="complete-electrical-rewiring";

  return (
    <main className="sc-light sc-legacy w-full">
      {/* LocalBusiness Schema */}
      <LocalBusinessSchema
        areaServed={locationName}
        serviceUrl={pageUrl}
        services={[decodeHtmlEntities(pageTitle)]}
        city={page.city}
        zipCode={page.zip_code}
        latitude={page.latitude}
        longitude={page.longitude}
        utilityName={page.localSeoFacts.utilityName}
        permitOffice={page.localSeoFacts.permitOffice}
      />

      {/* Service Schema */}
      <ServiceSchema
        serviceName={decodeHtmlEntities(pageTitle)}
        description={decodeHtmlEntities(page.meta_description || pageTitle)}
        areaServed={locationName}
        url={pageUrl}
      />

      {/* FAQ Schema */}
      {page.faqs && page.faqs.length > 0 && (
        <FAQPageSchema
          faqs={page.faqs.map((faq: any) => ({
            question: decodeHtmlEntities(faq.question),
            answer: decodeHtmlEntities(faq.answer)
          }))}
        />
      )}

      {/* Breadcrumb Schema */}
      <BreadcrumbSchema
        items={[
          { label: "Service Areas", href: "/service-areas" },
          { label: locationName, href: `/service-areas/${location}/` },
          { label: fullServiceName }
        ]}
      />

      <ServiceHero heading={decodeHtmlEntities(pageTitle)} quoteHref={quote}
        intro={descriptions[`${location}/${service}`]}
        photo={serviceName==="ev-charger-installation" ? serviceType==="commercial"?"charging":"charger" :
          rewiring ? "wiring" : serviceType === "residential" ? "home" : "commercial"} />
      {(location==="altadena" || location==="pacific-palisades") && <div className="sc-shell pt-6">
        <Link className="sc-link" prefetch={false} href={"/service-areas/"+location+"/#rebuild"}>Planning a rebuild in {locationName}? See utility and permit resources →</Link>
      </div>}

      {serviceHubLinks.length > 0 && (
        <section className="sc-shell py-8 md:py-10">
          <h2 className="text-xl font-extrabold">{rewiring?"Which circuits and repairs are in the bid?":"Can the existing service support the new load?"}</h2>
          <p className="mt-2">{rewiring?"Identify existing wiring, access, outages and finish work before comparing prices.":"Check demand and available capacity before choosing an upgrade."}</p>
          <LinkCardGrid items={serviceHubLinks} columns={2} />
        </section>
      )}

      {!priorityDetail && page.hero_intro && (
        <section className="sc-shell py-8">
          <Paragraph className="text-lg max-w-4xl">
            {decodeHtmlEntities(page.hero_intro).split(/(?:did you know|fun fact:)/i)[0].trim() || page.meta_description}
          </Paragraph>
        </section>
      )}

      {/* Priority service detail */}
      {priorityDetail && (
        <section className="py-10 sm:py-14 lg:py-16 px-6 sm:px-8 lg:px-12">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-3xl mx-auto text-center mb-10">
              <p className="text-sm font-semibold uppercase tracking-wide mb-3" style={{ color: "var(--sc-blue)" }}>
                {priorityDetail.eyebrow}
              </p>
              <SectionHeading className="mb-5">{priorityDetail.heading}</SectionHeading>
              <Paragraph className="text-lg">
                {priorityDetail.body}
              </Paragraph>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {priorityDetail.points.map((point, index) => {
                const Icon = index === 0 ? Shield : index === 1 ? Wrench : CheckCircle;

                return (
                  <div
                    key={point.title}
                    className="rounded-lg p-6"
                    style={{
                      background: "var(--section-gray)",
                      border: "1px solid var(--section-border)",
                    }}
                  >
                    <Icon className="w-8 h-8 mb-4" style={{ color: "var(--sc-blue)" }} />
                    <h3 className="text-xl font-semibold mb-3" style={{ color: "var(--text)" }}>
                      {point.title}
                    </h3>
                    <p className="text-base leading-relaxed" style={{ color: "var(--secondary)" }}>
                      {point.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Offerings Section */}
      {page.offerings && page.offerings.length > 0 && (
        <section className="py-10 sm:py-14 lg:py-16 px-6 sm:px-8 lg:px-12" style={{ background: "var(--section-gray)" }}>
          <div className="max-w-7xl mx-auto">
            <SectionHeading className="text-center mb-8">What We Offer</SectionHeading>

            {/* Offerings Intro */}
            {page.offerings_intro && (
              <Paragraph className="text-center text-lg mb-8 max-w-3xl mx-auto">
                {decodeHtmlEntities(page.offerings_intro)}
              </Paragraph>
            )}

            <div className="grid md:grid-cols-2 gap-4 max-w-4xl mx-auto">
              {page.offerings.map((offering: string, index: number) => (
                <div key={index} className="flex items-start gap-3 p-4 rounded-lg" style={{ background: "var(--background)", border: "1px solid var(--section-border)" }}>
                  <Wrench className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: "var(--sc-blue)" }} />
                  <span className="text-base" style={{ color: "var(--text)" }}>
                    {decodeHtmlEntities(offering)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <LocalProofSection
        locationName={locationName}
        locationSlug={page.location_slug || location}
        facts={page.localSeoFacts}
        serviceType={serviceType}
        serviceName={serviceName}
        serviceDisplayName={serviceDisplayName}
      />

      {serviceName === "ev-charger-installation" && (
      <section className="py-10 sm:py-14 lg:py-16 px-6 sm:px-8 lg:px-12" style={{ background: "var(--section-gray)" }}>
        <div className="max-w-7xl mx-auto">
          <SectionHeading className="text-center mb-8">From the project archive</SectionHeading>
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

      )}

      {/* Benefits Section */}
      {!priorityDetail && page.benefits && page.benefits.length > 0 && (
        <Section padding="md">
          <Container maxWidth="lg">
            <SectionHeading className="text-center mb-8">Benefits</SectionHeading>
            <div className="grid md:grid-cols-2 gap-8">
              {page.benefits.map((benefit: any, index: number) => (
                <div key={index} className="flex gap-4">
                  <div className="flex-shrink-0">
                    <Award className="w-8 h-8" style={{ color: "var(--sc-blue)" }} />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2" style={{ color: "var(--text)" }}>
                      {decodeHtmlEntities(benefit.heading)}
                    </h3>
                    <p className="text-base leading-relaxed" style={{ color: "var(--secondary)" }}>
                      {decodeHtmlEntities(benefit.content)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Container>
        </Section>
      )}

      {/* FAQs Section */}
      {page.faqs && page.faqs.length > 0 && (
        <Section padding="md">
          <Container maxWidth="lg">
            <SectionHeading className="text-center mb-8">Frequently Asked Questions</SectionHeading>
            <div className="space-y-4 max-w-3xl mx-auto">
              {page.faqs.map((faq: any, index: number) => (
                <details
                  key={index}
                  className="p-6 rounded-lg cursor-pointer group"
                  style={{ background: "var(--background)", border: "1px solid var(--section-border)" }}
                >
                  <summary className="text-lg font-semibold list-none flex justify-between items-center" style={{ color: "var(--text)" }}>
                    <span>{decodeHtmlEntities(faq.question)}</span>
                    <span className="text-2xl group-open:rotate-45 transition-transform" style={{ color: "var(--sc-blue)" }}>+</span>
                  </summary>
                  <p className="mt-4 text-base leading-relaxed" style={{ color: "var(--secondary)" }}>
                    {decodeHtmlEntities(faq.answer)}
                  </p>
                </details>
              ))}
            </div>
          </Container>
        </Section>
      )}

      {page.closing_content && (
        <details className="sc-shell max-w-3xl mb-12 border-t" style={{ borderColor: "var(--sc-border)" }}>
          <summary className="py-4 cursor-pointer text-lg font-bold" style={{ color: "var(--sc-blue)" }}>
            {serviceDisplayName} in {locationName} · More details
          </summary>
          {decodeHtmlEntities(page.closing_content).split(/\n+/).map((part, index) => (
            <Paragraph className="mt-4" key={index}>{part}</Paragraph>
          ))}
        </details>
      )}

      {/* Related Services & Nearby Areas - Side by Side */}
      {(page.relatedServices?.length > 0 || page.nearbyAreas?.length > 0) && (
        <section className="py-10 sm:py-14 lg:py-16 px-6 sm:px-8 lg:px-12" style={{ background: "var(--section-gray)" }}>
          <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-2 gap-12">

              {/* Related Services */}
              {page.relatedServices && page.relatedServices.length > 0 && (
                <div>
                  <SectionHeading className="mb-6">
                    Related Services in {locationName}
                  </SectionHeading>
                  <ul className="space-y-3">
                    {page.relatedServices.map((serviceSlug: string, index: number) => {
                      // Convert slug to display name (e.g., "residential-ev-charger-installation" -> "Residential EV Charger Installation")
                      const displayName = serviceSlug
                        .split('-')
                        .map(w => {
                          // Handle special cases
                          if (w === 'ev') return 'EV';
                          if (w === 'av') return 'AV';
                          return w.charAt(0).toUpperCase() + w.slice(1);
                        })
                        .join(' ')
                        .replace('Data Network Av', 'Data, Network & AV')
    .replace('Data Network AV', 'Data, Network & AV')
                        .replace('Pool Hot Tub Spa', 'Pool, Hot Tub & Spa')
                        .replace('Troubleshooting Repairs', 'Troubleshooting & Repairs');

                      return (
                        <li key={index}>
                          <Link prefetch={false}
                            href={`/service-areas/${location}/${serviceSlug}/`}
                            className="flex items-center gap-3 p-4 rounded-lg transition-all hover:translate-x-1"
                            style={{
                              background: "var(--background)",
                              border: "1px solid var(--section-border)",
                              textDecoration: "none"
                            }}
                          >
                            <Zap className="w-5 h-5 flex-shrink-0" style={{ color: "var(--sc-blue)" }} />
                            <span className="text-base font-medium" style={{ color: "var(--text)" }}>
                              {displayName}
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
                  <SectionHeading className="mb-6">
                    We Also Serve
                  </SectionHeading>
                  <ul className="space-y-3">
                    {page.nearbyAreas.map((area: string, index: number) => (
                      <li key={index}>
                        <Link prefetch={false}
                          href={`/service-areas/${area.toLowerCase().replace(/\s+/g, '-')}/${service}/`}
                          className="flex items-center gap-3 p-4 rounded-lg transition-all hover:translate-x-1"
                          style={{
                            background: "var(--background)",
                            border: "1px solid var(--section-border)",
                            textDecoration: "none"
                          }}
                        >
                          <MapPin className="w-5 h-5 flex-shrink-0" style={{ color: "var(--sc-blue)" }} />
                          <span className="text-base font-medium" style={{ color: "var(--text)" }}>
                            {area}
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

      {/* CTA */}
      <CTA
        heading={`Planning work in ${locationName}?`}
        text="Tell us what needs to change, who uses the space and when you need the work."
        buttonText="Request an estimate"
        buttonHref={quote}
      />
    </main>
  );
}
