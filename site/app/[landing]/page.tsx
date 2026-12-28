import { BidServices, EVScope } from '@/app/_work/Scope';
import JobProof from '@/app/_work/JobProof';
import { notFound } from "next/navigation";
import { ASSET_PATH, COMPANY_SHARE_IMAGE, EV_EXAMPLE_URL, PLANNER_URL } from "@/app/config";
import { getDb } from "@/lib/db";
import type { Metadata } from "next";
import { Section, Container, SectionHeading, Subheading, ContentBox } from "@/app/components/UI";
import CTA from "@/app/components/CTA";
import { FAQPageSchema } from "@/app/components/schemas/FAQPageSchema";
import Link from "next/link";
import ServiceHero from "@/app/components/ServiceHero";
import LinkCardGrid from "@/app/components/LinkCardGrid";
import { ServiceLandingSchema } from "@/app/components/schemas/ServiceLandingSchema";
import { BreadcrumbSchema } from "@/app/components/schemas/BreadcrumbSchema";
import {
  Activity, ArrowUpRight, Battery, Building2, CalendarCheck, Car, Cable, Factory,
  FileCheck2, Lamp, Lightbulb, MapPin, PlugZap, SlidersHorizontal, Wrench, Zap,
  type LucideIcon,
} from "lucide-react";

const serviceSummaries: Record<string, { heading: string; icons: LucideIcon[]; category: string; shareImage?: string }> = {
  "commercial-service": {
    heading: "Electrical services for businesses", icons: [Building2, Factory, Activity, Wrench], category: "commercial_electrical",
    shareImage: "commercial",
  },
  "commercial-electric-vehicle-chargers": {
    heading: "Commercial charging options", icons: [Activity, PlugZap, Zap, FileCheck2], category: "commercial_ev_charging",
    shareImage: "ev",
  },
  "residential-ev-charger": {
    heading: "Charging at home", icons: [Battery, FileCheck2, Car, Cable], category: "residential_ev_charging",
    shareImage: "home",
  },
  "led-retrofit-services": {
    heading: "Planning an LED retrofit", icons: [Lamp, SlidersHorizontal, FileCheck2, CalendarCheck], category: "led_retrofit",
  },
  "statewide-facilities-maintenance": {
    heading: "What we cover", icons: [Wrench, CalendarCheck, Lightbulb, MapPin], category: "facilities_maintenance",
  },
};

interface PageProps {
  params: Promise<{
    landing: string;
  }>;
}

const EV_LOCAL_SERVICE_LINKS: Record<string, Array<{ href: string; label: string }>> = {
  "commercial-electric-vehicle-chargers": [
    { href: "/service-areas/glendale/commercial-ev-charger-installation/", label: "Commercial EV charger installation in Glendale" },
    { href: "/service-areas/torrance/commercial-ev-charger-installation/", label: "Commercial EV charger installation in Torrance" },
    { href: "/service-areas/pasadena/commercial-ev-charger-installation/", label: "Commercial EV charger installation in Pasadena" },
    { href: "/service-areas/santa-monica/commercial-ev-charger-installation/", label: "Commercial EV charger installation in Santa Monica" },
    { href: "/service-areas/west-hollywood/commercial-ev-charger-installation/", label: "Commercial EV charger installation in West Hollywood" },
  ],
  "residential-ev-charger": [
    { href: "/service-areas/santa-monica/residential-ev-charger-installation/", label: "EV charger installation in Santa Monica" },
    { href: "/service-areas/west-hollywood/residential-ev-charger-installation/", label: "EV charger installation in West Hollywood" },
    { href: "/service-areas/pasadena/residential-ev-charger-installation/", label: "EV charger installation in Pasadena" },
    { href: "/service-areas/glendale/residential-ev-charger-installation/", label: "EV charger installation in Glendale" },
    { href: "/service-areas/sherman-oaks/residential-ev-charger-installation/", label: "EV charger installation in Sherman Oaks" },
    { href: "/service-areas/silver-lake/residential-ev-charger-installation/", label: "EV charger installation in Silver Lake" },
  ],
};

const SERVICE_LANDING_SLUGS = [
  'commercial-electric-vehicle-chargers',
  'commercial-service',
  'led-retrofit-services',
  'residential-ev-charger',
  'statewide-facilities-maintenance'
];

// Generate static params for service landing pages
export async function generateStaticParams() {
  return SERVICE_LANDING_SLUGS.map(slug => ({
    landing: slug,
  }));
}

// Get service landing page data
async function getServiceLandingPage(slug: string) {
  if (!SERVICE_LANDING_SLUGS.includes(slug)) {
    return null;
  }

  // Hardcoded content for commercial-electric-vehicle-chargers
  if (slug === 'commercial-electric-vehicle-chargers') {
    return {
      id: 1,
      slug: 'commercial-electric-vehicle-chargers',
      title: 'Commercial EV Charger Installation',
      page_title: 'Commercial EV Charger Installation in Los Angeles',
      hero_text: "We plan, permit and install Level 2 and DC fast chargers for fleets, apartment buildings, workplaces and retail sites across Los Angeles.",
      meta_title: 'Commercial EV Charger Installation in Los Angeles',
      meta_description: 'Commercial EV charger installation in Los Angeles for fleets, retail, multifamily, and workplaces. Load studies, permits, Level 2 and DC fast charging.',
      canonical_url: null,
      og_image: null,
      sections: [
        {
          section_type: 'info_card',
          heading: "Check available capacity",
          subheading: null,
          content: "Review the utility service, main switchboard and garage feeders. If the project needs measured demand, we can log the points your engineer identifies before you commit to a charger layout.",
          table_data: null,
        },
        {
          section_type: 'info_card',
          heading: "Level 2 for longer stays",
          subheading: null,
          content: "Tenants, employees and overnight fleets often have several hours to charge. We plan circuit routes, charging stations, mounting and load management around parking assignments and access.",
          table_data: null,
        },
        {
          section_type: 'info_card',
          heading: "DC fast charging",
          subheading: null,
          content: "For a short turnaround, send the target charging power and vehicles per shift. We’ll check what the layout means for switchgear, utility coordination, equipment pads and trenching.",
          table_data: null,
        },
        {
          section_type: 'info_card',
          heading: "Permits and commissioning",
          subheading: null,
          content: "We can coordinate electrical permits, installation, inspections and startup. Identify who will manage network activation, payment settings, accessibility and any civil work before construction.",
          table_data: null,
        },
        {
          section_type: 'table',
          heading: "Which type of charger fits the site?",
          subheading: null,
          content: null,
          table_data: {
            headers: ["Charger", "Typical power range", "Common use"],
            rows: [
              ["Level 2", "3.3 to 19.2 kW", "Workplace, multifamily and overnight charging"],
              ["DC fast charging", "25 to 350 kW or more", "Fleet turnaround, public charging and retail stops"],
            ],
          },
        },
        {
          section_type: 'content',
          heading: "Planning EV charging for an HOA or apartment building",
          subheading: null,
          content: "<p>Map the proposed spaces to their meters and parking panels. A bill for the entire property may tell you little about the garage feeder. If you already have a feasibility study, send it along with the board’s questions so we can identify which readings are still needed.</p>",
          table_data: null,
        },
        {
          section_type: 'how_we_help',
          heading: "What to send for a commercial EV estimate",
          subheading: null,
          content: "<p>Include the address, planned charger count, models if selected, parking layout and target opening date. Existing site plans, a one-line diagram or photos of closed equipment labels can help. For a fleet, tell us when vehicles return and when they need to leave.</p>",
          table_data: null,
        },
        {
          section_type: 'content',
          heading: 'Commercial EV Planning Guides',
          subheading: null,
          content: '<p>Planning budget, permits, load capacity, or charger selection before you call? Start with our <a href="/industry-insights/commercial-ev-charger-installation-cost-los-angeles/">commercial EV charger installation cost guide</a>, then review the <a href="/industry-insights/ev-charger-installation-guide-for-los-angeles-plan-permit-install-and-futureproof/">Los Angeles EV charger planning guide</a>, the <a href="/industry-insights/electrical-load-study-cost-los-angeles/">electrical load study cost guide</a>, and <a href="/industry-insights/electrical-load-studies-what-they-are-los-angeles/">when a property needs a load study</a>.</p><p>These guides help owners decide whether the next step is a site walk, monitoring, load management, a panel upgrade, utility coordination, or a construction estimate. If you already have a site address, charger count, photos of the main electrical gear, charger cutsheets, or a parking layout, send those details so we can price the right scope.</p>',
          table_data: null,
        },
      ],
    };
  }

  // Hardcoded content for LED Retrofit Services
  if (slug === 'led-retrofit-services') {
    return {
      id: 0,
      slug: 'led-retrofit-services',
      title: 'LED Retrofit Services',
      date: null,
      meta_title: 'Commercial LED Retrofits in Los Angeles | Shaffer',
      meta_description: 'Plan a commercial LED retrofit in Los Angeles with a licensed electrician. Ask about controls, Title 24 requirements and utility rebates.',
      canonical_url: null,
      og_image: null,
      landing_id: 0,
      page_title: 'LED Retrofit Services',
      hero_text: 'Upgrade office, warehouse, retail and parking lot lighting in Los Angeles and across California. Compare fixture options, controls and expected savings before installation.',
      sections: [
        {
          section_type: 'info_card',
          heading: "Fixtures and light levels",
          subheading: null,
          content: "Start with a count of the fixtures, their wattage, hours of use and any dark areas. Compare replacement options for the work people do in the space.",
          table_data: null,
        },
        {
          section_type: 'info_card',
          heading: "Controls and Title 24",
          subheading: null,
          content: "We review dimming, occupancy sensors, daylight controls and scheduling with you. Confirm applicable California lighting requirements for the project scope.",
          table_data: null,
        },
        {
          section_type: 'info_card',
          heading: "Energy costs and rebates",
          subheading: null,
          content: "Compare the proposed wattage with the current lighting load using your actual operating hours and electric rate. Check program eligibility before ordering fixtures.",
          table_data: null,
        },
        {
          section_type: 'info_card',
          heading: "Installation around your schedule",
          subheading: null,
          content: "Coordinate lift access, aisle closures and after-hours work with site managers. For several buildings, use a pilot area to confirm fixture selection before rollout.",
          table_data: null,
        },
        {
          section_type: 'table',
          heading: "Common commercial lighting projects",
          subheading: null,
          content: null,
          table_data: {
            headers: ["Area", "Fixtures", "Planning detail"],
            rows: [
              ["Office or retail", "Troffers, downlights and track lighting", "Glare, color and dimming"],
              ["Warehouse", "High bays and aisle lighting", "Mounting height and lift access"],
              ["Exterior", "Parking lot lights, canopies and wall packs", "Coverage and time controls"],
            ],
          },
        },
        {
          section_type: 'content',
          heading: "Estimate annual energy savings",
          subheading: null,
          content: "<p>For example, replacing 100 fixtures rated at 100 watts with 50-watt fixtures would reduce the connected load by 5 kW. At 3,000 hours per year, that is 15,000 kWh of potential annual savings before accounting for controls. Your rates, hours, light levels and actual fixture specifications determine the result.</p>",
          table_data: null,
        },
        {
          section_type: 'content',
          heading: "What to send for an estimate",
          subheading: null,
          content: "<p>Share the address, fixture counts, ceiling heights, operating hours and any existing lighting schedule. For a portfolio, include a typical location and the number of sites. We can price the installation in phases.</p>",
          table_data: null,
        },
      ],
    };
  }

  // Hardcoded content for statewide-facilities-maintenance
  if (slug === 'statewide-facilities-maintenance') {
    return {
      slug: 'statewide-facilities-maintenance',
      title: 'Statewide Facilities Maintenance Electrical Services',
      page_title: 'Statewide Facilities Maintenance Electrical Services',
      hero_text: 'Coordinate repairs, preventive maintenance and electrical upgrades for retail, warehouse and commercial properties across California.',
      meta_title: 'Facilities Electrical Maintenance California',
      meta_description: 'Multi-site electrical maintenance across California for retail, warehouse, commercial, and facility portfolios. Emergency and scheduled service.',
      sections: [
        {
          section_type: 'info_card',
          heading: "Urgent electrical repairs",
          subheading: null,
          content: "Call with the site address, affected equipment and on-site contact. We’ll confirm current coverage and the earliest available visit before dispatch.",
          table_data: null,
        },
        {
          section_type: 'info_card',
          heading: "Preventive maintenance",
          subheading: null,
          content: "Set visit intervals based on site needs, operating hours and equipment. Agree on access, reporting and the approval process for repairs discovered during a visit.",
          table_data: null,
        },
        {
          section_type: 'info_card',
          heading: "Lighting repairs",
          subheading: null,
          content: "Group interior fixture, parking lot and signage issues by location. Tell us about lift access, customer traffic and any after-hours restrictions.",
          table_data: null,
        },
        {
          section_type: 'info_card',
          heading: "Multiple locations",
          subheading: null,
          content: "Send the site list, priority issues and work order requirements. We’ll confirm locations, travel, local contacts and how you want completion reports delivered.",
          table_data: null,
        },
        {
          section_type: 'table',
          heading: "What to include in a work order",
          subheading: null,
          content: null,
          table_data: {
            headers: ["Work type", "Site information", "Timing"],
            rows: [
              ["Urgent repair", "Affected area and site contact", "Current operating impact"],
              ["Preventive maintenance", "Equipment list and inspection scope", "Preferred visit window"],
              ["Lighting", "Fixture type, count and access", "Hours the area is clear"],
              ["Equipment addition", "Proposed load and any drawings", "Target start-up date"],
            ],
          },
        },
        {
          section_type: 'content',
          heading: "Planning the same upgrade at several sites",
          subheading: null,
          content: "<p>Similar floor plans can have different electrical capacity. Before adding refrigeration, EV charging or production equipment across a portfolio, review a representative site with your engineer. Confirm what must be checked or measured at each remaining location.</p>",
          table_data: null,
        },
        {
          section_type: 'content',
          heading: "Retail stores, warehouses and commercial buildings",
          subheading: null,
          content: "<p>Share the access procedure, work order number, spending authorization and required closeout photos or forms. We coordinate electrical work with the property manager, facilities contractor and local team.</p>",
          table_data: null,
        },
      ],
    };
  }

  const db = getDb();
  const page = db.prepare(`
    SELECT p.id, p.slug, p.title, p.date, p.meta_title, p.meta_description, p.canonical_url, p.og_image,
           slp.id as landing_id, slp.page_title, slp.hero_text
    FROM pages_all p
    JOIN service_landing_pages slp ON p.id = slp.page_id
    WHERE p.slug = ?
  `).get(slug) as any;

  if (!page) return null;

  // Get sections
  const sections = db.prepare(`
    SELECT section_type, heading, subheading, content, table_data
    FROM service_landing_sections
    WHERE landing_page_id = ?
    ORDER BY section_order
  `).all(page.landing_id) as Array<{
    section_type: string;
    heading: string;
    subheading: string;
    content: string;
    table_data: string | null;
  }>;

  return {
    ...page,
    ...(slug === 'residential-ev-charger' ? {
      page_title:'Home EV charger installation in Los Angeles',
      meta_title:'Home EV Charger Installation in Los Angeles | Shaffer',
      meta_description:'Get a Level 2 home charger quote in Los Angeles. Compare charging rates, panel capacity, garage and driveway routes, trenching, permits and installation.',
      hero_text:'We install Level 2 EV chargers in garages, carports and driveways across Los Angeles. Tell us where you park and how far you drive. We’ll check the panel, plan the circuit route and price the installation.'
    }:{}),
    sections: sections.map(s => ({
      ...s,
      table_data: s.table_data ? JSON.parse(s.table_data) : null,
    })),
  };
}

// Generate metadata
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { landing } = await params;
  const page = await getServiceLandingPage(landing);

  if (!page) {
    return {
      title: "Page Not Found",
    };
  }

  const baseUrl = 'https://shaffercon.com';
  const url = `${baseUrl}/${landing}/`;
  const shareImage = serviceSummaries[landing].shareImage;
  const fallback = COMPANY_SHARE_IMAGE.url;
  const ogImage = shareImage
    ? new URL(ASSET_PATH(`/images/field/${shareImage}.jpg`), baseUrl).href : fallback;

  return {
    title: { absolute: page.meta_title || page.title },
    description: page.meta_description || '',
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: page.meta_title || page.title,
      description: page.meta_description || '',
      url: url,
      siteName: 'Shaffer Construction',
      locale: 'en_US',
      type: 'website',
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: page.meta_title || page.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: page.meta_title || page.title,
      description: page.meta_description || '',
      images: [ogImage],
    },
  };
}

// Page component
// Topic-cluster links: each money/service page links DOWN to its best
// supporting guides. Spokes already link back up (nav + blog CTA), so this
// completes the cluster and signals these pages as the topical authority.
// All slugs verified to exist as content files.
// Commercial-intent FAQs grounded in real search queries these pages rank for.
// Educational/process answers, complete sentences, no invented pricing or claims.
// Any price here must match a finished job in app/_work/jobs.json.
const SERVICE_FAQS: Record<string, { question: string; answer: string }[]> = {
  "commercial-electric-vehicle-chargers": [
    { question: "How much does commercial EV charger installation cost in Los Angeles?", answer: "Commercial EV charging costs depend on the number and type of chargers, your building's existing electrical capacity, trenching and conduit runs, and whether a service or panel upgrade is needed. We review capacity first and can monitor demand when the project needs measured data. We can separate equipment, electrical work and site improvements in the quote." },
    { question: "Do I need an electrical load study before installing commercial chargers?", answer: "Your engineer may be able to use existing demand records or a load calculation. If that information is insufficient, a measured study can document peak demand at the service or a specific feeder before you choose the charger count." },
    { question: "What is the difference between Level 2 and DC fast charging for businesses?", answer: "Level 2 charging commonly uses 208 or 240 volts and suits workplaces, multifamily properties, and overnight fleet charging where vehicles sit for several hours. DC fast charging delivers a much faster charge and fits retail, fleet depots, and public sites where drivers need to be back on the road quickly. We help you match the right mix to how your vehicles and visitors actually use the space." },
    { question: "Are there rebates or incentives for commercial EV charging in California?", answer: "Programs vary by utility, site, equipment and available funding. Check the current rules and any preapproval deadline before buying chargers or starting construction. Send the program requirements with your quote request." },
    { question: "Can you install charging for fleets, multifamily, and workplaces?", answer: "Yes. We design and install charging for fleet depots, apartment and condo properties, office parking, and retail sites across Los Angeles. Each property type has different load, layout, and access needs, and we plan the system around how your drivers and tenants will use it." },
  ],
  "led-retrofit-services": [
    { question: "What is an LED retrofit?", answer: "An LED retrofit replaces older, less efficient lighting with modern LED fixtures and lamps, often along with updated controls. The result is lower energy use, better light quality, and less maintenance because LEDs last far longer than the fixtures they replace. We handle the assessment, installation, and cleanup so your operation keeps running." },
    { question: "Are there rebates for commercial LED retrofits in California?", answer: "Some utilities offer programs for qualifying equipment. Availability, funding and approval deadlines vary. Check with your utility before purchasing fixtures and base your budget on confirmed incentives." },
    { question: "How much can an LED retrofit save on energy?", answer: "Savings depend on your current fixtures, run hours, and electricity rates, but lighting is often one of the easiest places to cut commercial energy use. Many properties see a strong return once rebates and reduced maintenance are factored in. We can model the expected savings for your specific site during the assessment." },
    { question: "Do you handle the rebate paperwork?", answer: "We can help with fixture specifications and installation records. Send the program instructions so we can confirm what paperwork is included and who submits the application." },
    { question: "How long does a commercial LED retrofit take?", answer: "Timeline depends on the size of the property and the number of fixtures, and we can often schedule work in phases or after hours to avoid disrupting your operation. We give you a clear schedule with the estimate so you know what to expect." },
  ],
  "residential-ev-charger": [
    { question: "How much does home EV charger installation cost in Los Angeles?", answer: "Three of our finished home charger jobs came to $650, $1,043 and $1,655. Cost depends on the distance from your panel to the parking spot, whether your existing panel has spare capacity, and any wall or conduit work required. We check your panel and electrical capacity first so the quote reflects your actual home. Where a panel is near full, we will tell you honestly whether an upgrade is needed." },
    { question: "Do I need a panel upgrade to install an EV charger?", answer: "Not always. Many homes can add a Level 2 charger on their existing panel, while others need more capacity, especially older Los Angeles homes with smaller services. We review your existing loads and charging requirements first. Ask whether managed charging or a different circuit size fits your driving needs." },
    { question: "What is the difference between Level 1 and Level 2 home charging?", answer: "Level 1 uses a standard household outlet and charges slowly, which works for low-mileage drivers but can take all day. Level 2 runs on a dedicated 240-volt circuit and charges several times faster, so your car is ready overnight. Most homeowners choose Level 2 for the convenience." },
    { question: "Do I need a permit to install an EV charger at home in Los Angeles?", answer: "Yes. EV charger installations require a permit and inspection in Los Angeles, and our C-10 license lets us pull the permit and handle the inspection for you. Permitted work protects your home's value and ensures the installation is safe and code-compliant." },
    { question: "How long does home EV charger installation take?", answer: "Many straightforward installations are completed in a single day once the permit is in hand. Projects that need a panel upgrade or longer conduit runs take additional time. We give you a clear timeline with your estimate." },
  ],
  "commercial-service": [
    { question: "What commercial electrical services do you provide?", answer: "We handle commercial electrical work across Los Angeles, including service and panel upgrades, lighting, dedicated equipment circuits, code corrections, tenant improvements, and ongoing maintenance. Whether you are opening a new space or maintaining an existing one, we scope the work clearly and keep your operation running. Our team is comfortable on both new construction and occupied buildings." },
    { question: "Are you licensed for commercial electrical work in California?", answer: "Yes. Shaffer Construction holds a California C-10 electrical contractor license, which allows us to pull permits and perform commercial electrical work directly. Working with a licensed contractor protects you on safety, code compliance, and insurance." },
    { question: "Can you monitor a commercial building for our engineer?", answer: "Yes. Send the equipment IDs, duration, recording interval and required output. For a 30-day study, let us know if several feeders need to be logged at the same time. We can quote the field work and reporting separately from the installation." },
    { question: "Do you handle permits and inspections?", answer: "We can handle the electrical permit and coordinate inspections for our scope. In the City of Los Angeles that may involve LADBS. We’ll confirm the local authority, required plans and any engineering responsibilities before work begins." },
    { question: "Can you work after hours to avoid disrupting my business?", answer: "Yes. We regularly schedule commercial work during evenings, weekends, or off-peak hours so your customers and staff are not affected. We plan the timing around your operation during the estimate." },
    { question: "Do you offer emergency commercial electrical service?", answer: "Yes. Electrical problems can shut a business down, so we respond to commercial emergencies and work to restore safe power quickly. Reach out and we will let you know our current availability for your area." },
  ],
  "statewide-facilities-maintenance": [
    { question: "What electrical facilities maintenance work do you handle?", answer: "We perform electrical maintenance and repair work across commercial and multi-site properties, including panel and service work, lighting, dedicated circuits, and code corrections. We handle the hands-on electrical scope so sites stay safe and operational. Our team is comfortable working in occupied buildings without disrupting daily operations." },
    { question: "Do you work with facilities maintenance contractors and property managers?", answer: "Yes. We regularly perform electrical work under facilities maintenance contractors and property management companies, handling the electrical portion of their work orders across multiple locations. We are set up to be a dependable electrical partner for teams that manage larger property portfolios." },
    { question: "Do you service multiple locations across California?", answer: "Yes. We handle electrical work at properties throughout California, so contractors and managers with sites in different cities have one electrical contractor they can rely on for consistent, code-compliant work. This keeps the electrical scope predictable across every location." },
    { question: "Do you offer both scheduled and emergency electrical work?", answer: "Yes. We handle planned, recurring electrical maintenance as well as urgent repairs when something fails. Combining both keeps facilities running while keeping long-term costs under control." },
    { question: "What types of facilities do you work on?", answer: "We work on retail, warehouse, and commercial properties, including multi-site portfolios that need dependable electrical work. We scope each job around how the property operates and what the site needs to stay running safely." },
  ],
};

const RELATED_GUIDES: Record<string, { href: string; label: string }[]> = {
  "commercial-electric-vehicle-chargers": [
    { href: "/tools/ev-site-planner/", label: "Sketch an EV charging layout" },
    { href: "/tools/ev-charger-capacity/", label: "Compare managed charging scenarios" },
    { href: "/tools/hoa-ev-charging/", label: "Prepare an HOA board packet" },
    { href: EV_EXAMPLE_URL, label: "EV charger load calculation and peak demand example" },
    { href: PLANNER_URL, label: "Plan a 30-day electrical load study" },
    { href: "/industry-insights/commercial-ev-charging-stations-roi-guide-los-angeles/", label: "Commercial EV charging stations: ROI guide" },
    { href: "/industry-insights/ev-charger-installation-guide-for-los-angeles-plan-permit-install-and-futureproof/", label: "EV charger installation guide for Los Angeles" },
    { href: "/industry-insights/how-to-choose-right-ev-charger-los-angeles/", label: "How to choose the right EV charger" },
    { href: "/industry-insights/do-i-need-panel-upgrade-install-ev-charger/", label: "Do you need a panel upgrade for an EV charger?" },
    { href: "/industry-insights/complete-guide-electrical-panel-upgrades-los-angeles/", label: "Complete guide to electrical panel upgrades" },
    { href: "/industry-insights/commercial-electrical-code-compliance-los-angeles/", label: "Commercial electrical code compliance" },
  ],
  "led-retrofit-services": [
    { href: "/industry-insights/led-retrofit-guide-los-angeles-businesses/", label: "LED retrofit guide for LA businesses" },
    { href: "/industry-insights/complete-home-led-lighting-upgrade-guide/", label: "Complete home LED lighting upgrade guide" },
    { href: "/industry-insights/recessed-lighting-installation-guide/", label: "Recessed lighting installation guide" },
    { href: "/industry-insights/commercial-electrical-code-compliance-los-angeles/", label: "Commercial electrical code compliance" },
  ],
  "residential-ev-charger": [
    { href: "/industry-insights/ev-charger-installation-guide/", label: "Four garage and driveway charging layouts" },
    { href: "/tools/ev-charger-speed/", label: "What charging speed covers your daily drive?" },
    { href: "/tools/ev-charger-installation-cost/", label: "Estimate your installation budget" },
    { href: "/tools/panel-upgrade-checker/", label: "Check whether to plan for an upgrade" },
    { href: "/tools/electrical-load-calculator/", label: "Calculate residential service demand" },
    { href: "/industry-insights/exploring-shaffer-constructions-load-study-services-in-la/", label: "EV charging in a house or HOA: panel review or load study?" },
    { href: "/industry-insights/ultimate-guide-home-ev-charger-installation-los-angeles/", label: "Ultimate guide to home EV charger installation" },
    { href: "/industry-insights/how-to-choose-right-ev-charger-los-angeles/", label: "How to choose the right EV charger" },
    { href: "/industry-insights/should-i-install-an-ev-charger-at-home-a-practical-guide-for-los-angeles-homeowners/", label: "Should you install an EV charger at home?" },
    { href: "/industry-insights/do-i-need-panel-upgrade-install-ev-charger/", label: "Do you need a panel upgrade for an EV charger?" },
    { href: "/industry-insights/ev-charger-installation-guide-for-los-angeles-plan-permit-install-and-futureproof/", label: "EV charger installation guide for Los Angeles" },
  ],
  "commercial-service": [
    { href: "/tools/electrical-load-letter-template/", label: "Prepare a load letter worksheet" },
    { href: "/tools/single-line-diagram/", label: "Sketch an electrical one-line" },
    { href: "/tools/panel-directory/", label: "Print a panel directory" },
    { href: PLANNER_URL, label: "Schedule a 30-day load study" },
    { href: "/industry-insights/electrical-load-studies-what-they-are-los-angeles/", label: "When to request a load letter, calculation or study" },
    { href: "/industry-insights/commercial-electrical-code-compliance-los-angeles/", label: "Commercial electrical code compliance" },
    { href: "/industry-insights/knowing-when-to-upgrade-your-commercial-electrical-systems/", label: "When to upgrade commercial electrical systems" },
    { href: "/industry-insights/retail-store-electrical-planning-design-guide/", label: "Retail store electrical planning guide" },
    { href: "/industry-insights/office-electrical-upgrades-modern-workplaces/", label: "Office electrical upgrades for modern workplaces" },
  ],
  "statewide-facilities-maintenance": [
    { href: "/industry-insights/reliable-facilities-maintenance-electrician-services-by-shaffer-construction-inc/", label: "Facilities maintenance electrician services" },
    { href: "/industry-insights/transforming-your-business-with-commercial-electrical-maintenence-services/", label: "Commercial electrical maintenance services" },
    { href: "/industry-insights/commercial-electrical-code-compliance-los-angeles/", label: "Commercial electrical code compliance" },
  ],
};

export default async function ServiceLandingPage({ params }: PageProps) {
  const { landing } = await params;
  const page = await getServiceLandingPage(landing);

  if (!page) {
    notFound();
  }

  // Generate breadcrumb label from slug
  const breadcrumbLabel = landing
    .split('-')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  return (
    <main className="sc-light sc-legacy w-full overflow-hidden">
      <ServiceLandingSchema
        name={page.page_title || page.title}
        description={page.meta_description || page.hero_text || ''}
        url={`https://shaffercon.com/${landing}/`}
      />
      <BreadcrumbSchema
        items={[
          { label: "Home", href: "/" },
          { label: breadcrumbLabel }
        ]}
      />
      <ServiceHero heading={page.page_title || page.title}
        quoteHref={`/contact-us/?service=${serviceSummaries[landing].category}`}
        intro={page.hero_text}
        photo={landing === "commercial-electric-vehicle-chargers" ? "charging"
          : landing === "residential-ev-charger" ? "charger"
          : landing === "commercial-service" ? "commercial" : "crew"} />

      {["commercial-service", "commercial-electric-vehicle-chargers", "residential-ev-charger", "statewide-facilities-maintenance"].includes(landing) && (
        <aside className="sc-light">
          <div className="sc-shell flex flex-wrap justify-between items-center gap-4 py-8">
            <div>
              <h2 className="text-xl font-extrabold">Will the existing service handle the added load?</h2>
              <p className="mt-1">Check peak demand before you commit to new equipment or a larger service.</p>
            </div>
            <div className="flex flex-wrap items-center gap-5">
              <Link className="sc-button" prefetch={false} href="/electrical-load-studies/">Explore load studies</Link>
              {landing !== "residential-ev-charger" && (
                <Link className="sc-link" prefetch={false} href="/electrical-load-studies/for-engineers/">
                  For engineers <ArrowUpRight size={17} />
                </Link>
              )}
            </div>
          </div>
        </aside>
      )}

      {landing === 'residential-ev-charger' && <JobProof id="ev"/>}
      {landing === 'commercial-service' && <BidServices/>}
      {(landing === 'residential-ev-charger' || landing === 'commercial-electric-vehicle-chargers') && <EVScope home={landing==='residential-ev-charger'}/>}
      {/* Dynamic Sections */}
      {page.sections && (() => {
        const sections = page.sections;
        const renderedIndexes = new Set<number>();

        return sections.map((section: any, index: number) => {
          // Skip if already rendered as part of a group
          if (renderedIndexes.has(index)) return null;

          // Check if this is the start of a group of consecutive info_cards
          if (section.section_type === 'info_card') {
            const infoCards = [section];
            let nextIndex = index + 1;

            while (nextIndex < sections.length && sections[nextIndex].section_type === 'info_card') {
              infoCards.push(sections[nextIndex]);
              renderedIndexes.add(nextIndex);
              nextIndex++;
            }

            // If we have multiple info cards, render them as a grid
            if (infoCards.length > 1) {
              const { heading, icons } = serviceSummaries[landing];
              return (
                <section key={index} className="sc-section" style={{ background: "var(--sc-pale)" }}>
                  <div className="sc-shell">
                    <h2 className="sc-heading mb-8">{heading}</h2>
                    <div className="grid gap-x-12 gap-y-8 md:grid-cols-2">
                      {infoCards.map((card, cardIdx) => {
                        const Icon = icons[cardIdx] || Zap;
                        return (
                          <article key={card.heading} className="flex gap-4 border-t pt-6"
                            style={{ borderColor: "var(--sc-border)" }}>
                            <Icon size={28} aria-hidden="true" style={{ color: "var(--sc-blue)" }} />
                            <div>
                              <h3 className="text-xl font-extrabold tracking-tight mb-2">{card.heading}</h3>
                              <p style={{ color: "var(--sc-muted)" }}>{card.content?.replace(/<[^>]*>/g, "")}</p>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                </section>
              );
            }

            // Single info card - render normally
            return (
              <Section key={index} padding="md">
                <Container maxWidth="lg">
                  <ContentBox border padding="md">
                    {section.heading && (
                      <SectionHeading>{section.heading}</SectionHeading>
                    )}
                    {section.subheading && section.subheading !== section.heading && (
                      <Subheading>{section.subheading}</Subheading>
                    )}
                    {section.content && (
                      <div className="sc-copy text-lg max-w-4xl" style={{ color: "var(--secondary)" }}>
                        <div dangerouslySetInnerHTML={{ __html: section.content }} />
                      </div>
                    )}
                  </ContentBox>
                </Container>
              </Section>
            );
          }

          // Content block or content section
          if (['content_block', 'content', 'how_we_help', 'list'].includes(section.section_type)) {
            return (
              <Section key={index} padding="md">
                <Container maxWidth="lg">
                  <div>
                    {section.heading && (
                      <SectionHeading>{section.heading}</SectionHeading>
                    )}
                    {section.subheading && section.subheading !== section.heading && (
                      <Subheading>{section.subheading}</Subheading>
                    )}
                    {section.content && (
                      <div className="sc-copy text-lg max-w-4xl" style={{ color: "var(--secondary)" }}>
                        <div dangerouslySetInnerHTML={{ __html: section.content }} />
                      </div>
                    )}
                  </div>
                </Container>
              </Section>
            );
          }

          // Table section
          if ((section.section_type === 'comparison_table' || section.section_type === 'table') && section.table_data) {
            return (
              <Section key={index} padding="md">
                <Container maxWidth="lg">
                  <div>
                    {section.heading && (
                      <SectionHeading>{section.heading}</SectionHeading>
                    )}
                    <div className="overflow-hidden rounded-lg border mt-6" style={{ borderColor: "var(--section-border)" }}>
                      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={section.heading || "Service comparison"}>
                        <table className="min-w-full">
                          <thead>
                            <tr className="border-b" style={{ borderColor: "var(--section-border)" }}>
                              {section.table_data.headers.map((header: string, idx: number) => (
                                <th key={idx} scope="col" className="px-3 sm:px-6 py-3 text-left text-sm font-semibold border-r last:border-r-0" style={{ color: "var(--text)", borderColor: "var(--section-border)" }}>
                                  {header}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {section.table_data.rows.map((row: string[], rowIdx: number) => (
                              <tr key={rowIdx} className="border-b last:border-b-0" style={{ borderColor: "var(--section-border)" }}>
                                {row.map((cell: string, cellIdx: number) => (
                                  <td key={cellIdx} className="px-3 sm:px-6 py-4 text-sm border-r last:border-r-0" style={{ color: "var(--secondary)", borderColor: "var(--section-border)" }}>
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </Container>
              </Section>
            );
          }

          return null;
        });
      })()}

      {/* FAQ Section + schema */}
      {SERVICE_FAQS[landing] && SERVICE_FAQS[landing].length > 0 && (
        <Section padding="md" border="top">
          <Container maxWidth="lg">
            <FAQPageSchema faqs={SERVICE_FAQS[landing]} />
            <SectionHeading className="text-center mb-8">Frequently Asked Questions</SectionHeading>
            <div className="space-y-4 max-w-3xl mx-auto">
              {SERVICE_FAQS[landing].map((faq, index) => (
                <details key={index} className="p-6 rounded-lg cursor-pointer group" style={{ background: "var(--background)", border: "1px solid var(--section-border)" }}>
                  <summary className="text-lg font-semibold list-none flex justify-between items-center" style={{ color: "var(--text)" }}>
                    <span>{faq.question}</span>
                    <span className="text-2xl group-open:rotate-45 transition-transform" style={{ color: "var(--primary)" }}>+</span>
                  </summary>
                  <p className="mt-4 text-base leading-relaxed" style={{ color: "var(--secondary)" }}>{faq.answer}</p>
                </details>
              ))}
            </div>
          </Container>
        </Section>
      )}

      {/* Related Guides - topic cluster links */}
      {RELATED_GUIDES[landing] && RELATED_GUIDES[landing].length > 0 && (
        <Section padding="md" border="top">
          <Container maxWidth="lg">
            <SectionHeading className="mb-6">Related Guides</SectionHeading>
            <ul className="grid sm:grid-cols-2 gap-3">
              {RELATED_GUIDES[landing].map((g) => (
                <li key={g.href}>
                  <Link
                    prefetch={false}
                    href={g.href}
                    className="flex items-center gap-3 p-4 rounded-lg transition-all hover:translate-x-1"
                    style={{ background: "var(--background)", border: "1px solid var(--section-border)", textDecoration: "none" }}
                  >
                    <span className="text-base font-medium" style={{ color: "var(--text)" }}>{g.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      )}

      {/* CTA Section */}
      {EV_LOCAL_SERVICE_LINKS[landing]?.length > 0 && (
        <Section padding="md">
          <Container maxWidth="lg">
            <SectionHeading>EV Charger Installation Service Areas</SectionHeading>
            <p className="text-lg mt-4" style={{ color: "var(--secondary)" }}>
              Explore local EV charging pages for city-specific permitting, electrical capacity, and installation details.
            </p>
            <LinkCardGrid items={EV_LOCAL_SERVICE_LINKS[landing]} columns={3} />
          </Container>
        </Section>
      )}

      <CTA buttonHref={`/contact-us/?service=${serviceSummaries[landing].category}`} />
    </main>
  );
}
