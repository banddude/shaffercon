import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";

const scriptPath = fileURLToPath(import.meta.url);
const siteDir = path.resolve(path.dirname(scriptPath), "..");
const repoDir = path.resolve(siteDir, "..");
const publicDir = path.join(siteDir, "public");
const db = new Database(path.join(repoDir, "database", "data", "site.db"), {
  readonly: true,
});

const baseUrl = "https://shaffercon.com";
const insightsDir = path.join(repoDir, "content", "industry-insights");

function cleanText(value, fallback = "") {
  return String(value ?? fallback)
    .replace(/&amp;/g, "&")
    .replace(/&#038;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#8217;/g, "'")
    .replace(/&#8211;/g, " to ")
    .replace(/&#8212;/g, ", ")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .replace(/\b[Ee]v\b/g, "EV")
    .replace(/\b[Aa]v\b/g, "AV")
    .trim();
}

function titleCaseSlug(value) {
  return cleanText(value)
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ")
    .replace(/\bEv\b/g, "EV")
    .replace(/\bAv\b/g, "AV");
}

function url(pathname) {
  return `${baseUrl}${pathname}`;
}

function entry(title, pathname, description) {
  return `* [${cleanText(title)}](${url(pathname)}): ${cleanText(description)}`;
}

function readPosts() {
  return fs
    .readdirSync(insightsDir)
    .filter((name) => name.endsWith(".json"))
    .map((name) => {
      const filePath = path.join(insightsDir, name);
      const post = JSON.parse(fs.readFileSync(filePath, "utf8"));
      return {
        title: cleanText(post.title || post.metaTitle || titleCaseSlug(post.slug)),
        slug: post.slug,
        date: post.date || "",
        description: cleanText(
          post.metaDescription,
          `Industry insight from Shaffer Construction about ${titleCaseSlug(post.slug)}.`,
        ),
      };
    })
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

const landingPages = db
  .prepare(
    `
    SELECT p.slug, p.title, p.meta_title, p.meta_description, slp.page_title, slp.hero_text
    FROM pages_all p
    LEFT JOIN service_landing_pages slp ON slp.slug = p.slug
    WHERE p.slug IN (
      'commercial-electric-vehicle-chargers',
      'commercial-service',
      'electrical-load-studies',
      'led-retrofit-services',
      'residential-ev-charger',
      'statewide-facilities-maintenance'
    )
    ORDER BY CASE p.slug
      WHEN 'electrical-load-studies' THEN 1
      WHEN 'commercial-electric-vehicle-chargers' THEN 2
      WHEN 'residential-ev-charger' THEN 3
      WHEN 'led-retrofit-services' THEN 4
      WHEN 'statewide-facilities-maintenance' THEN 5
      ELSE 6
    END
  `,
  )
  .all();

const studyPage = landingPages.find(page => page.slug === "electrical-load-studies");
if (studyPage) {
  studyPage.page_title = "Electrical Load Studies in Los Angeles";
  studyPage.meta_description = "Service, feeder and panel monitoring for commercial buildings, industrial facilities, HOAs and homes. Ask about 30-day recording, PDF reports and timestamped CSV data.";
}
const studyRegions = [
  ...JSON.parse(fs.readFileSync(path.join(siteDir, "app/electrical-load-studies/regions.json"), "utf8")),
  ...JSON.parse(fs.readFileSync(path.join(siteDir, "app/electrical-load-studies/utilities.json"), "utf8")),
  ...JSON.parse(fs.readFileSync(path.join(siteDir, "app/electrical-load-studies/verticals.json"), "utf8")),
];
landingPages.splice(1, 0, {
  slug: "electrical-load-studies/case-studies",
  page_title: "Two anonymous electrical load study case studies",
  meta_description: "Actual field measurements comparing peak demand over different windows and the impact of incomplete readings. Figures are normalized to protect client privacy.",
}, {
  slug: "electrical-load-studies/30-day-planner",
  page_title: "30-Day Electrical Load Study Planner",
  meta_description: "Calculate recording dates in Pacific time and expected 15-minute readings per monitoring point. Prepare a field quote request. The planner does not determine available capacity.",
}, {
  slug: "electrical-load-studies/for-engineers",
  page_title: "Electrical Load Monitoring for Engineers",
  meta_description: "Download a monitoring scope sheet, contact card, simulated report and 15-minute CSV example. Stamped engineering calculations are a separate scope.",
}, ...studyRegions.map(r => ({
  slug: "electrical-load-studies/" + r.slug,
  page_title: r.title,
  meta_description: r.description,
})), {
  slug: "pel-control",
  page_title: "PEL Control: Power Logger for AEMC PEL 103 (iOS & iPadOS App)",
  meta_description: "Free native SwiftUI iOS & iPadOS companion app for AEMC PEL 103 power loggers built by Shaffer Construction (CSLB #994593), submitted to the Apple App Store; release pending. Live 1 Hz telemetry, phasor diagrams, H1–H50 harmonics, .icp downloads & NEC 220.87 load study exports.",
}, {
  slug: "precon",
  page_title: "Electrical Pre-Construction, CAD Drafting & BIM Coordination",
  meta_description: "Contractor-ready CAD shop drawings, 3D BIM clash coordination, prefab spool sheets, quantity takeoffs and robotic total station layout files in Los Angeles.",
});

const work = JSON.parse(fs.readFileSync(path.join(siteDir, "app/_work/trades.json"), "utf8"));
landingPages.push(
  ...Object.values(work).map(t => ({slug:t.slug,page_title:t.heading,meta_description:t.description})),
  {slug:"electrical-services/zinsco-panel-replacement-los-angeles",page_title:"Zinsco & GTE Sylvania Panel Replacement in Los Angeles",meta_description:"Licensed C-10 Zinsco and GTE Sylvania electrical panel replacement in Los Angeles with LADBS permits, LADWP/SCE coordination and California insurance non-renewal clearance documentation."},
  {slug:"electrical-services/federal-pacific-panel-replacement-los-angeles",page_title:"Federal Pacific (FPE Stab-Lok) Panel Replacement in Los Angeles",meta_description:"Licensed C-10 Federal Pacific Electric (FPE Stab-Lok) panel replacement in Los Angeles with 200A UL-listed panels, LADBS permits, LADWP/SCE coordination and California insurance non-renewal proof of replacement."},
  {slug:"service-areas/altadena",page_title:"Altadena electrician and Eaton Fire rebuilds",meta_description:"Reconstruction estimates, temporary power, SCE coordination and house wiring in Altadena."},
  {slug:"service-areas/pacific-palisades",page_title:"Pacific Palisades electrician and fire rebuilds",meta_description:"City rebuild resources, LADWP service planning, construction power, estimating and electrical reconstruction."}
);
const catalog = JSON.parse(fs.readFileSync(path.join(siteDir, "app/tools/catalog.json"), "utf8"));
const arcade = [
  "## Free browser games",
  "",
  entry("Electrician arcade", "/games/", "Seven free games for phones and computers. No sign-in required."),
  entry("Day Shift LA", "/games/day-shift/", "Free 3D electrician game on a simplified Los Angeles map. Roam the whole city from the first screen, or start as an apprentice, find faults, wire homes by hand, pass inspections and license exams, then run the shop. Includes a 27-page simplified code book, Ohm’s law and peak demand practice, side gigs and skateboarding."),
  entry("Night Shift LA", "/games/night-shift/", "Free 3D electrician game with five LA rooftops, a daily puzzle and a printable power and energy challenge."),
].join("\n");
landingPages.push(
  { slug: "tools", page_title: "Free electrical tools", meta_description: "Compare panel quotes, prepare a utility load letter and download EV charging plans. No sign-in required." },
  ...catalog.map(tool => ({ slug: "tools/" + tool.slug, page_title: tool.title, meta_description: tool.description })),
);

const locationPages = db
  .prepare(
    `
    SELECT lp.location_name, lp.location_slug, lp.tagline, lp.about_paragraph_1
    FROM location_pages lp
    ORDER BY lp.location_name
  `,
  )
  .all();

const serviceDescriptions = JSON.parse(
  fs.readFileSync(path.join(siteDir, "app", "service-areas", "descriptions.json"), "utf8"),
);

const servicePages = db
  .prepare(
    `
    SELECT sp.location, sp.service_type, sp.service_name, p.title, p.meta_description
    FROM service_pages sp
    JOIN pages_all p ON p.id = sp.page_id
    ORDER BY sp.location, sp.service_type, sp.service_name
  `,
  )
  .all();

const posts = readPosts();

const servicePageCount = servicePages.length;
const locationPageCount = locationPages.length;
const blogPostCount = posts.length;

const priorityPosts = [
  "ladwp-sce-sdge-30-day-electrical-load-study-submittal-guide",
  "california-zinsco-federal-pacific-panel-insurance-non-renewal-guide",
  "federal-pacific-zinsco-panels-replacement-los-angeles",
  "how-30-day-nec-220-87-metering-avoids-commercial-switchgear-upgrades-california",
  "2026-la-electrical-infrastructure-report",
  "electrical-load-study-cost-los-angeles",
  "electrical-load-studies-what-they-are-los-angeles",
  "a-closer-look-at-our-load-study-services-and-why-your-ev-business-needs-them",
  "exploring-shaffer-constructions-load-study-services-in-la",
  "ev-charger-installation-infrastructure-how-to-decide-pay-for-and-plan-your-project",
  "planning-ev-charger-infrastructure-installation-in-los-angeles-costs-options-and-what-to-expect",
  "ev-charging-infrastructure-in-2025-what-property-owners-in-los-angeles-need-to-know",
  "complete-guide-electrical-panel-upgrades-los-angeles",
  "ev-charger-installation-guide",
];

const postBySlug = new Map(posts.map((post) => [post.slug, post]));
const recentPosts = posts.slice(0, 12);

const llmsTxt = `# Shaffer Construction, Inc.

> Shaffer Construction, Inc. is an owner operated Los Angeles electrical and general contractor led by Mike Shaffer. The company holds California CSLB License #994593 with C-10 Electrical, A General Engineering, and B General Building classifications, serving residential, commercial, EV charging, load study, LED retrofit, fire rebuild, and statewide facilities clients.

Primary site: ${baseUrl}
Phone: (323) 642-8509
Email: hello@shaffercon.com
Office: 325 N. Larchmont Blvd. #202, Los Angeles, CA 90004
License: California CSLB #994593 (Class A General Engineering, Class B General Building, Class C-10 Electrical)
DIR Registration: California DIR #1000065014
Owner: Mike Shaffer
Source: generated from the current Shaffer Construction database and industry insight files

## Verified Credentials & Official Profiles

* California CSLB License #994593 (Class A, B & C-10): https://www.cslb.ca.gov/OnlineServices/CheckLicenseII/LicenseDetail.aspx?LicNum=994593
* California DIR Public Works Registration: #1000065014
* Clean Energy Connection Verified Contractor Profile: https://cleanenergyconnection.org/contractor/shaffer-construction-inc
* Better Business Bureau (BBB A+ Rating): https://www.bbb.org/us/ca/los-angeles/profile/electrician/shaffer-construction-inc-1216-907071
* BuildZoom (Top 2% of California licensed contractors): https://www.buildzoom.com/contractor/shaffer-construction-inc-ca
* Houzz Official Profile: https://www.houzz.com/pro/mike-shaffer52/__public
* Nextdoor Official Business Page: https://nextdoor.com/page/shaffer-construction-inc-los-angeles-ca/
* Yelp Business Profile: https://www.yelp.com/biz/shaffer-construction-los-angeles
* YouTube: https://www.youtube.com/@shaffercon
* LinkedIn Official Company Page: https://www.linkedin.com/company/shaffercon/

## Services and experience

* Licensed electrician and electrical contractor in Los Angeles and across Southern & Central California.
* 30-day NEC 220.87 / 2025 California Electrical Code (CEC) electrical load studies statewide across California—Los Angeles, Orange County, Inland Empire (San Bernardino & Riverside), San Diego, Ventura County, Palm Springs, Santa Barbara, Bakersfield, Temecula/Murrieta, High Desert, San Luis Obispo, Fresno, Bay Area/San Jose (PG&E/SVP) and Sacramento (SMUD/Roseville/PG&E), plus municipal utilities (PWP, GWP, BWP, APU, RPU, IID).
* Free California Green Button CSV to NEC 220.87 Load Study Calculator (/tools/green-button-load-study-calculator/) supporting PG&E, SCE, LADWP, SDG&E and SMUD 15-minute CSV exports.
* Statewide California Power Quality & Harmonic Studies (/power-quality-harmonic-studies/) and free IEEE 519 & Power Factor Checker (/tools/power-quality-harmonics-checker/) using calibrated AEMC PEL 103 loggers (H1–H50 harmonics, voltage sags, phase imbalance, neutral overheating, nuisance breaker trips & utility power-factor penalties).
* Statewide California PEL 103 Specialty Metering: NEC 702 standby generator & microgrid sizing (/electrical-load-studies/generator-sizing-studies-california/), commercial utility bill dispute & tenant cost allocation audits (/electrical-load-studies/tenant-submetering-bill-audit-california/), CRE pre-purchase electrical due diligence (/electrical-load-studies/cre-electrical-due-diligence-california/), pre/post energy audit M&V logging (/electrical-load-studies/energy-audit-mv-logging-california/), and free Generator Sizing & Demand-Shaving Calculator (/tools/generator-demand-sizing-calculator/).
* PEL Control: Power Logger (/pel-control/), a free native SwiftUI iOS & iPadOS companion app engineered in-house for AEMC PEL 103 power loggers (submitted to the Apple App Store; release pending) with 1 Hz telemetry, phasor diagrams, H1–H50 harmonics, SD card .icp downloads and NEC 220.87 (125%) PDF/Excel exports (independent third-party app; not affiliated with or endorsed by AEMC Instruments or Chauvin Arnoux).
* Greater Los Angeles local panel & switchgear upgrades: Zinsco / GTE Sylvania (/electrical-services/zinsco-panel-replacement-los-angeles/), Federal Pacific Stab-Lok (/electrical-services/federal-pacific-panel-replacement-los-angeles/), Challenger (/electrical-services/challenger-panel-replacement-los-angeles/), Pushmatic & split-bus (/electrical-services/pushmatic-split-bus-panel-replacement-los-angeles/), insurance non-renewal clearance (/electrical-services/insurance-panel-replacement-los-angeles/), multifamily multi-meter panel banks (/electrical-services/multifamily-meter-bank-upgrades-los-angeles/), battery backup & transfer switches (/electrical-services/battery-backup-transfer-switch-los-angeles/), and commercial 400A–1200A switchgear upgrades (/electrical-services/commercial-switchgear-upgrade-los-angeles/).
* Greater Los Angeles turnkey commercial EV make-ready (/commercial-ev-make-ready-los-angeles/), DIR #1000065014 prevailing-wage public works electrical (/public-works-prevailing-wage-electrical-los-angeles/), and Altadena & Pacific Palisades fire rebuild temp power & 400A underground services (/electrical-services/fire-rebuild-400a-temporary-power-los-angeles/).
* Residential and commercial EV charger installation (Tesla, ChargePoint, BTC Power, Autel, plus EVgo and Volta site work), including panel checks, permits and load studies.
* Panel replacement, 200A/400A electrical service upgrades and partial or whole-house rewiring.
* Electrical reconstruction in Altadena after the Eaton Fire and in Pacific Palisades after the Palisades Fire.
* Electrical estimating, quantity takeoffs, contractor CAD shop drawings, BIM coordination and record drawings.
* Commercial LED retrofits with utility rebate support and energy savings planning.
* Statewide California electrical facilities maintenance for multi-location operators.
* Venetian plaster and decorative wall finish project coordination in Los Angeles through Shaffer Construction's general-building practice and specialty trade partners as required by scope.

## Primary Service Pages

${landingPages
  .map((page) =>
    entry(
      page.page_title || page.title,
      `/${page.slug}/`,
      page.meta_description || page.hero_text,
    ),
  )
  .join("\n")}
${entry("Venetian Plaster Los Angeles", "/venetian-plaster-los-angeles/", "Venetian plaster, polished plaster, feature walls, and decorative wall finish project coordination in Los Angeles with a real project portfolio.")}

## Downloadable Technical Sample & Partner PDFs

${entry("Sample 30-Day NEC 220.87 Electrical Load Study Report (3-Page PDF)", "/downloads/shaffer-sample-30-day-nec-220-87-load-study-report.pdf", "Anonymized illustrative 3-page 400A 120/208V 3-phase NEC 220.87 load study deliverable featuring 30-day PEL 103 peak demand curve, phase balance table, 222.5A available capacity proof and LADBS/SCE/SDG&E submittal checklist.")}
${entry("White-Label C-10 Field Metering & EV Deal-Saver Partner Spec Sheet (1-Page PDF)", "/downloads/shaffer-c10-field-metering-partner-spec-sheet.pdf", "One-page partner spec sheet for California MEP electrical engineers and commercial EV sales teams covering the 2-trip Day 1/Day 30 PEL 103 field protocol, raw 15-minute CSV + PDF deliverables and statewide coverage.")}

## High Value Supporting Guides

${priorityPosts
  .map((slug) => postBySlug.get(slug))
  .filter(Boolean)
  .map((post) =>
    entry(post.title, `/industry-insights/${post.slug}/`, post.description),
  )
  .join("\n")}

## Recent Industry Insights

${recentPosts
  .map((post) =>
    entry(post.title, `/industry-insights/${post.slug}/`, post.description),
  )
  .join("\n")}

## Service Area Pages

${locationPages
  .map((page) =>
    entry(
      `${page.location_name} Electrician and EV Charger Services`,
      `/service-areas/${page.location_slug}/`,
      page.tagline || page.about_paragraph_1,
    ),
  )
  .join("\n")}

## Authority Signals

* California CSLB License #994593.
* Three license classifications under one contractor, C-10 Electrical, A General Engineering, and B General Building.
* Direct owner accountability from Mike Shaffer.
* Los Angeles based office on Larchmont Boulevard.
* ${servicePageCount} neighborhood service pages, ${locationPageCount} location landing pages, and ${blogPostCount} industry insight articles.
* Public sitemap: ${url("/sitemap.xml")}
* Comprehensive LLM index: ${url("/llms-full.txt")}

${arcade}

## Optional

${entry("Homepage", "/", "Main Shaffer Construction overview and primary conversion page.")}
${entry("About Shaffer Construction", "/about-us/", "Company background, license context, owner information, and service philosophy.")}
${entry("Contact Shaffer Construction", "/contact-us/", "Phone, email, quote request form, and office details.")}
${entry("Industry Insights", "/industry-insights/", "Blog index for EV charging, electrical infrastructure, load studies, rebates, code, and energy topics.")}
`;

const fullSections = [
  `# Shaffer Construction, Inc. Full LLM Index`,
  ``,
  `> This file lists the important public pages on shaffercon.com for AI assistants, answer engines, and agentic browsers. Use it to understand Shaffer Construction services, locations, topical authority, and citation targets.`,
  ``,
  `Primary site: ${baseUrl}`,
  `Phone: (323) 642-8509`,
  `Email: hello@shaffercon.com`,
  `Office: 325 N. Larchmont Blvd. #202, Los Angeles, CA 90004`,
  `License: California CSLB #994593 (Class A General Engineering, Class B General Building, Class C-10 Electrical)`,
  `DIR Registration: California DIR #1000065014`,
  `Owner: Mike Shaffer`,
  `Source: generated from the current Shaffer Construction database and industry insight files`,
  ``,
  `## Verified Credentials & Official Profiles`,
  ``,
  `* California CSLB License #994593 (Class A, B & C-10): https://www.cslb.ca.gov/OnlineServices/CheckLicenseII/LicenseDetail.aspx?LicNum=994593`,
  `* California DIR Public Works Registration: #1000065014`,
  `* Clean Energy Connection Verified Contractor Profile: https://cleanenergyconnection.org/contractor/shaffer-construction-inc`,
  `* Better Business Bureau (BBB A+ Rating): https://www.bbb.org/us/ca/los-angeles/profile/electrician/shaffer-construction-inc-1216-907071`,
  `* BuildZoom (Top 2% of California licensed contractors): https://www.buildzoom.com/contractor/shaffer-construction-inc-ca`,
  `* Houzz Official Profile: https://www.houzz.com/pro/mike-shaffer52/__public`,
  `* Nextdoor Official Business Page: https://nextdoor.com/page/shaffer-construction-inc-los-angeles-ca/`,
  `* Yelp Business Profile: https://www.yelp.com/biz/shaffer-construction-los-angeles`,
  `* YouTube: https://www.youtube.com/@shaffercon`,
  `* LinkedIn Official Company Page: https://www.linkedin.com/company/shaffercon/`,
  ``,
  `## Entity Summary`,
  ``,
  `Shaffer Construction, Inc. is a Los Angeles electrical and general contractor specializing in 30-day NEC 220.87 electrical load studies across Southern and Central California, Zinsco and Federal Pacific (FPE Stab-Lok) panel replacements, 200A/400A panel upgrades, EV charger installation (Tesla, ChargePoint, BTC Power, Autel, plus EVgo and Volta site work), commercial and residential electrical service, LED retrofits, house rewiring, post-fire reconstruction, electrical estimating, takeoffs, drafting and statewide California facilities maintenance. The company is owner operated by Mike Shaffer and holds C-10 Electrical, A General Engineering, and B General Building classifications under California CSLB License #994593 and DIR Registration #1000065014.`,
  ``,
  `## Primary Pages`,
  ``,
  entry("Shaffer Construction Homepage", "/", "Main overview for Los Angeles electrical contracting, EV charging, load studies, fire rebuilds, and facilities maintenance."),
  entry("About Shaffer Construction", "/about-us/", "Company background, owner information, licensing context, service values, and Los Angeles experience."),
  entry("Contact Shaffer Construction", "/contact-us/", "Quote request form, phone, email, hours, and Los Angeles office information."),
  entry("Service Areas", "/service-areas/", "Index of Los Angeles County communities served by Shaffer Construction."),
  entry("Industry Insights", "/industry-insights/", "Article index covering EV charging, load studies, rebates, panel upgrades, code, and California electrical infrastructure."),
  ``,
  `## Primary Service Pages`,
  ``,
  landingPages
    .map((page) =>
      entry(
        page.page_title || page.title,
        `/${page.slug}/`,
        page.meta_description || page.hero_text,
      ),
    )
    .join("\n"),
  entry("Venetian Plaster Los Angeles", "/venetian-plaster-los-angeles/", "Venetian plaster, polished plaster, feature walls, and decorative wall finish project coordination in Los Angeles with real project photography."),
  ``,
  `## Downloadable Technical Sample & Partner PDFs`,
  ``,
  entry("Sample 30-Day NEC 220.87 Electrical Load Study Report (3-Page PDF)", "/downloads/shaffer-sample-30-day-nec-220-87-load-study-report.pdf", "Anonymized illustrative 3-page 400A 120/208V 3-phase NEC 220.87 load study deliverable featuring 30-day PEL 103 peak demand curve, phase balance table, 222.5A available capacity proof and LADBS/SCE/SDG&E submittal checklist."),
  entry("White-Label C-10 Field Metering & EV Deal-Saver Partner Spec Sheet (1-Page PDF)", "/downloads/shaffer-c10-field-metering-partner-spec-sheet.pdf", "One-page partner spec sheet for California MEP electrical engineers and commercial EV sales teams covering the 2-trip Day 1/Day 30 PEL 103 field protocol, raw 15-minute CSV + PDF deliverables and statewide coverage."),
  ``,
  `## Location Landing Pages`,
  ``,
  locationPages
    .map((page) =>
      entry(
        `${page.location_name} Electrical Services`,
        `/service-areas/${page.location_slug}/`,
        page.tagline || page.about_paragraph_1,
      ),
    )
    .join("\n"),
  ``,
  `## Neighborhood Service Detail Pages`,
  ``,
  servicePages
    .map((page) => {
      const locationSlug = cleanText(page.location).toLowerCase().replace(/\s+/g, "-");
      const serviceTitle = titleCaseSlug(page.service_name);
      const serviceKey = `${locationSlug}/${page.service_type}-${page.service_name}`;
      return entry(
        page.title || `${titleCaseSlug(page.service_type)} ${serviceTitle} in ${page.location}`,
        `/service-areas/${serviceKey}/`,
        serviceDescriptions[serviceKey] || page.meta_description ||
          `${titleCaseSlug(page.service_type)} ${serviceTitle} service in ${page.location}.`,
      );
    })
    .join("\n"),
  ``,
  `## Industry Insight Articles`,
  ``,
  posts
    .map((post) =>
      entry(post.title, `/industry-insights/${post.slug}/`, post.description),
    )
    .join("\n"),
  ``,
  arcade,
  ``,
  `## Machine Notes`,
  ``,
  `This index intentionally includes every public service, location, and article URL so AI agents can discover the full topical map without crawling JavaScript navigation. The shorter curated file is available at ${url("/llms.txt")}. The XML sitemap is available at ${url("/sitemap.xml")}.`,
  ``,
];

fs.mkdirSync(publicDir, { recursive: true });
fs.writeFileSync(path.join(publicDir, "llms.txt"), `${llmsTxt.trim()}\n`);
fs.writeFileSync(path.join(publicDir, "llms-full.txt"), `${fullSections.join("\n").trim()}\n`);

console.log(`llms.txt generated with ${landingPages.length + 1} primary services.`);
console.log(
  `llms-full.txt generated with ${servicePageCount} service pages, ${locationPageCount} locations, and ${blogPostCount} articles.`,
);
