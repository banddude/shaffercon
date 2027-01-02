import { MetadataRoute } from 'next';
import trades from './_work/trades.json';
import tools from './tools/catalog.json';
import regions from './electrical-load-studies/regions.json';
import utilities from './electrical-load-studies/utilities.json';
import verticals from './electrical-load-studies/verticals.json';
import { hub, published, url } from './tools/catalog';
import { PLANNER_URL, ENGINEER_URL, STUDY_URL } from '@/app/config';
import { getDb } from '@/lib/db';
import { getAllPosts } from '@/lib/blog';
import { filterPriorityServices, getServiceSitemapPriority } from '@/lib/seo-priority';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const db = getDb();
  const baseUrl = 'https://shaffercon.com';

  // Get all service pages
  const servicePages = db.prepare(`
    SELECT sp.location, sp.service_type, sp.service_name, p.date
    FROM service_pages sp
    JOIN pages_all p ON sp.page_id = p.id
  `).all() as Array<{ location: string; service_type: string; service_name: string; date: string | null }>;

  // Get all location pages
  const locationPages = db.prepare(`
    SELECT lp.location_slug, p.date
    FROM location_pages lp
    JOIN pages_all p ON lp.page_id = p.id
  `).all() as Array<{ location_slug: string; date: string | null }>;

  // Get all blog posts from JSON files
  const posts = getAllPosts();

  const sitemap: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/about-us/`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact-us/`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/service-areas/`,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/venetian-plaster-los-angeles/`,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
  ];

  // Use the editorial revision date, never the time of each new site build.
  const studyRevision = '2026-12-20';
  // These three pages gained photos and prices from finished jobs.
  const jobsRevision = '2026-12-27';
  const latestRevision = '2026-12-31';
  const revision = (path: string) =>
    path === `/${trades.panel.slug}/`
      ? latestRevision
      : [STUDY_URL, '/residential-ev-charger/'].includes(path)
        ? jobsRevision
        : studyRevision;
  sitemap.push(
    ...Object.values(trades).map(({slug}) => ({url: baseUrl+'/'+slug+'/', lastModified:revision('/'+slug+'/'), changeFrequency:'monthly' as const, priority:0.9})),
    { url: `${baseUrl}/electrical-services/zinsco-panel-replacement-los-angeles/`, lastModified: latestRevision, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/electrical-services/federal-pacific-panel-replacement-los-angeles/`, lastModified: latestRevision, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/electrical-services/challenger-panel-replacement-los-angeles/`, lastModified: '2027-01-01', changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/electrical-services/pushmatic-split-bus-panel-replacement-los-angeles/`, lastModified: '2027-01-01', changeFrequency: 'monthly', priority: 0.85 },
    { url: `${baseUrl}/electrical-services/insurance-panel-replacement-los-angeles/`, lastModified: '2027-01-01', changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/electrical-services/commercial-switchgear-upgrade-los-angeles/`, lastModified: '2027-01-01', changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/electrical-services/multifamily-meter-bank-upgrades-los-angeles/`, lastModified: '2027-01-02', changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/electrical-services/fire-rebuild-400a-temporary-power-los-angeles/`, lastModified: '2027-01-02', changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/electrical-services/battery-backup-transfer-switch-los-angeles/`, lastModified: '2027-01-02', changeFrequency: 'monthly', priority: 0.85 },
    ...[hub, ...tools.map(tool => url(tool.slug))].map(path => ({
      url: baseUrl + path, lastModified: published, changeFrequency: 'monthly' as const, priority: 0.8,
    })),
    { url: `${baseUrl}/industry-insights/`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/realtors/`, changeFrequency: 'monthly', priority: 0.7 },
    ...[STUDY_URL, ENGINEER_URL, PLANNER_URL, '/electrical-load-studies/case-studies/', ...regions.map(r => `${STUDY_URL}${r.slug}/`), ...utilities.map(u => `${STUDY_URL}${u.slug}/`), ...verticals.map(v => `${STUDY_URL}${v.slug}/`)].map(path => ({
      url: baseUrl + path, lastModified: path.startsWith(STUDY_URL) && (regions.some(r => `${STUDY_URL}${r.slug}/` === path) || utilities.some(u => `${STUDY_URL}${u.slug}/` === path) || verticals.some(v => `${STUDY_URL}${v.slug}/` === path)) ? '2026-12-31' : revision(path), changeFrequency: 'monthly' as const, priority: 0.9,
    })),
    { url: `${baseUrl}/precon/`, lastModified: studyRevision, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/power-quality-harmonic-studies/`, lastModified: '2027-01-02', changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/electrical-load-studies/generator-sizing-studies-california/`, lastModified: '2027-01-02', changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/electrical-load-studies/tenant-submetering-bill-audit-california/`, lastModified: '2027-01-02', changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/electrical-load-studies/cre-electrical-due-diligence-california/`, lastModified: '2027-01-02', changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/electrical-load-studies/energy-audit-mv-logging-california/`, lastModified: '2027-01-02', changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/commercial-ev-make-ready-los-angeles/`, lastModified: '2027-01-02', changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/public-works-prevailing-wage-electrical-los-angeles/`, lastModified: '2027-01-02', changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/pel-control/`, lastModified: latestRevision, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${baseUrl}/pel-control/privacy/`, lastModified: latestRevision, changeFrequency: 'yearly', priority: 0.3 },
  );

  for (const path of ['/games/', '/games/day-shift/', '/games/night-shift/']) {
    sitemap.push({ url: baseUrl + path, changeFrequency: 'monthly', priority: .55 });
  }

  // Add service landing pages
  const landingPages = [
    'commercial-electric-vehicle-chargers',
    'commercial-service',
    'led-retrofit-services',
    'residential-ev-charger',
    'statewide-facilities-maintenance',
  ];

  landingPages.forEach(slug => {
    sitemap.push({
      url: `${baseUrl}/${slug}/`,
      lastModified: revision(`/${slug}/`),
      changeFrequency: 'monthly',
      priority: 0.9,
    });
  });

  // Add location pages
  locationPages.forEach(({ location_slug, date }) => {
    sitemap.push({
      url: `${baseUrl}/service-areas/${location_slug}/`,
      lastModified: studyRevision,
      changeFrequency: 'monthly',
      priority: 0.7,
    });
  });

  // Keep the sitemap focused on the service/location combinations that match
  // our core search intent. Lower-priority routes remain live and indexable,
  // but we do not ask Google to spend crawl budget on every generated variant.
  const priorityServicePages = filterPriorityServices(servicePages);

  // Add priority service detail pages
  priorityServicePages.forEach(({ location, service_type, service_name, date }) => {
    const locationSlug = location.replace(/\s+/g, '-').toLowerCase();
    sitemap.push({
      url: `${baseUrl}/service-areas/${locationSlug}/${service_type}-${service_name}/`,
      lastModified: studyRevision,
      changeFrequency: 'monthly',
      priority: getServiceSitemapPriority(service_type, service_name),
    });
  });

  // Add blog posts from JSON files
  posts.forEach((post) => {
    sitemap.push({
      url: `${baseUrl}/industry-insights/${post.slug}/`,
      lastModified: new Date(post.dateModified || post.date),
      changeFrequency: 'monthly',
      priority: 0.5,
    });
  });

  return sitemap;
}
