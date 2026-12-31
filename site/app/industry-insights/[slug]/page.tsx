import dynamic from "next/dynamic";
import PostDate from "../PostDate";
import { LayoutGuide } from "./LayoutGuide";
import { Fragment } from "react";
import { ServiceLandingSchema } from "@/app/components/schemas/ServiceLandingSchema";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { classNames } from "@/app/styles/theme";
import { PageTitle } from "@/app/components/UI";
import { ArticleSchema } from "@/app/components/schemas/ArticleSchema";
import { COMPANY_SHARE_IMAGE, ENGINEER_URL, STUDY_QUOTE, STUDY_URL } from "@/app/config";
import { BreadcrumbSchema } from "@/app/components/schemas/BreadcrumbSchema";
import { getAllPostSlugs, getPostBySlug } from "@/lib/blog";
import { ArrowLeft, ArrowRight, CalendarDays, Phone } from "lucide-react";

const ChargingExample = dynamic(() => import("@/app/electrical-load-studies/ChargingExample"));

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

// Generate static params for all blog posts
export async function generateStaticParams() {
  const slugs = getAllPostSlugs();
  return slugs.map((slug) => ({
    slug,
  }));
}

// Get blog post data
async function getBlogPost(slug: string) {
  return getPostBySlug(slug);
}

// Cities used to bridge blog authority down into the location/service grid.
// These contextual links are the highest-leverage internal links on the site
// because blog posts carry the most traffic and link equity.
const LOCAL_LINK_CITIES: { slug: string; name: string }[] = [
  { slug: "silver-lake", name: "Silver Lake" },
  { slug: "los-feliz", name: "Los Feliz" },
  { slug: "pasadena", name: "Pasadena" },
  { slug: "beverly-hills", name: "Beverly Hills" },
  { slug: "santa-monica", name: "Santa Monica" },
  { slug: "long-beach", name: "Long Beach" },
];

function buildLocalLinks(serviceSlug: string, shortLabel: string) {
  return LOCAL_LINK_CITIES.map((c) => ({
    href: `/service-areas/${c.slug}/${serviceSlug}/`,
    label: `${shortLabel} in ${c.name}`,
  }));
}

function getPostCTA(post: Awaited<ReturnType<typeof getBlogPost>>) {
  if (!post) return null;

  const text = `${post.slug} ${post.title}`.toLowerCase();

  if (/load[- ]stud(?:y|ies)|nec[- ]220[- .]87/.test(text)) {
    const costGuide = "/industry-insights/electrical-load-study-cost-los-angeles/";
    return {
      heading: "Need a load study in Los Angeles?",
      body: "Send your site address, proposed equipment and deadline. We’ll confirm the monitoring points, report format and price.",
      href: STUDY_QUOTE,
      label: "Request a load study",
      links: [
        { href: STUDY_URL, label: "Electrical load studies" },
        { href: ENGINEER_URL, label: "Scope sheet for engineers" },
        { href: costGuide, label: "Load study cost factors" },
      ].filter(link => link.href !== `/industry-insights/${post.slug}/`),
      localLinks: [],
    };
  }

  if (post.slug === "ev-charger-installation-guide") {
    return {
      heading: "Planning a home charger in Los Angeles?",
      body: "Tell us where you park, the model of your car and what you know about the panel. We can review the route and permit scope.",
      href: "/contact-us/?service=residential_ev_charging",
      label: "Request an installation quote",
      links: [
        {href:"/tools/ev-charger-speed/",label:"Compare overnight charging speeds"},
        {href:"/tools/ev-charger-installation-cost/",label:"Home installation budget"},
        {href:"/tools/panel-upgrade-checker/",label:"Check your panel questions"},
        {href:"/electrical-load-studies/",label:"When to measure existing demand"},
      ],localLinks:[],
    };
  }

  if (post.topic === "plaster") {
    return {
      heading: "Plan your decorative plaster finish",
      body: "Send photos, approximate dimensions, and finish references. Shaffer Construction can help define the preparation, decorative finish, and details for your Los Angeles project.",
      href: "/venetian-plaster-los-angeles/",
      label: "Explore Venetian plaster finishes",
      links: [
        { href: "/industry-insights/venetian-plaster-vs-limewash-los-angeles/", label: "Plaster vs. limewash" },
        { href: "/industry-insights/venetian-plaster-cost-factors-los-angeles/", label: "Estimate checklist" },
        { href: "/contact-us/", label: "Request a plaster estimate" },
      ].filter(link => link.href !== `/industry-insights/${post.slug}/`),
      localLinks: [],
    };
  }

  if (/rewir|knob[- ]and[- ]tube|aluminum[- ]wiring/.test(text)) {
    return {
      heading: "Planning a partial or full rewire?",
      body: "List the rooms, circuits and finishes to protect. Ask which wires stay in use and who handles patching and paint.",
      href: "/house-rewiring/", label: "House rewiring in Los Angeles",
      links: [
        {href:"/tools/electrical-bid-checklist/",label:"Review a rewiring bid"},
        {href:"/electrical-services/panel-upgrades/",label:"Check the panel scope"},
        {href:"/contact-us/?service=rewiring",label:"Request a rewiring estimate"},
      ],
      localLinks: buildLocalLinks("residential-complete-electrical-rewiring", "House rewiring"),
    };
  }
  if (/wildfire|eaton[- ]fire|palisades[- ]fire|fire[- ]rebuild/.test(text)) {
    return {
      heading:"Planning electrical reconstruction?",
      body:"Find the local utility and permit contacts. Compare construction power, permanent service and installation separately.",
      href:"/tools/electrical-bid-checklist/?project=rebuild", label:"Review a rebuild bid",
      links:[
        {href:"/service-areas/altadena/#rebuild",label:"Altadena rebuilding"},
        {href:"/service-areas/pacific-palisades/#rebuild",label:"Pacific Palisades rebuilding"},
        {href:"/precon/electrical-estimating/",label:"Reconstruction estimating"},
      ], localLinks:[],
    };
  }
  if (/(panel|subpanel|zinsco|federal-pacific|fpe|service-upgrade)/.test(text)) {
    return {
      heading: "Need a panel upgrade or replacement in Los Angeles?",
      body: "Shaffer Construction handles panel replacements, subpanels, service upgrades, load calculations, permits, utility coordination, and final inspection.",
      href: "/contact-us/?service=panel_upgrades",
      label: "Request a panel quote",
      links: [
        { href: "/electrical-services/panel-upgrades/", label: "Panel replacement or service upgrade?" },
        { href: "/electrical-load-studies/", label: "Electrical load studies" },
        { href: "/residential-ev-charger/", label: "Home EV charger installation" },
        { href: "/tools/los-angeles-electrical-cost-report/", label: "Compare panel upgrade quotes" },
      ],
      localLinks: buildLocalLinks("residential-electrical-panel-upgrades", "Panel upgrades"),
    };
  }

  if (/(kitchen|bathroom|dedicated-circuit|home-appliance)/.test(text)) {
    return {
      heading: "Remodeling a kitchen or bathroom?",
      body: "Share the room layout and the appliances you plan to install. Ask which circuits can stay, which need to change and who closes the walls.",
      href: "/contact-us/?service=general_electrical", label: "Request a remodel estimate",
      links: [
        {href:"/house-rewiring/",label:"Partial rewiring"},
        {href:"/electrical-services/panel-upgrades/",label:"Review panel capacity"},
        {href:"/tools/electrical-bid-checklist/",label:"Compare repair scope"},
      ],
      localLinks:buildLocalLinks("residential-dedicated-equipment-circuits","Dedicated circuits"),
    };
  }
  if (/(retail-store|tenant-improvement|commercial-build-out|electrical-estimating|electrical-takeoff|electrical-drafting)/.test(text)) {
    return {
      heading:"Preparing a construction bid?",
      body:"Use the current plan set and addenda to check counts, installation costs and work by other trades before submitting the bid.",
      href:"/precon/",label:"Get estimating and drafting help",
      links:[
        {href:"/precon/electrical-takeoffs/",label:"Electrical takeoffs"},
        {href:"/precon/electrical-estimating/",label:"Bid pricing"},
        {href:"/precon/electrical-drafting/",label:"Shop drawings"},
        {href:"/tools/takeoff-change-calculator/",label:"Compare two revisions"},
      ],localLinks:[],
    };
  }
  if (/(permit|inspection|title 24|title-24|code|ladbs|compliance|correction)/.test(text)) {
    return {
      heading: "Need help with permits, code corrections, or inspection?",
      body: "We help Los Angeles homeowners, property managers, and businesses get electrical work permitted, corrected, inspected, and completed safely.",
      href: "/contact-us/",
      label: "Get permit help",
      links: [
        { href: "/tools/electrical-permits/", label: "Find your city and utility" },
        { href: "/electrical-load-studies/", label: "Load study reports" },
        { href: "/service-areas/", label: "Local service areas" },
      ],
      localLinks: buildLocalLinks("residential-electrical-code-compliance-corrections", "Code corrections"),
    };
  }

  if (/(home|residential|driveway|garage)/.test(text) && /(charger|charging)/.test(text) && !/(apartment|hoa|condo|fleet|multifamily)/.test(text)) {
    return {
      heading:"Where will you charge at home?",
      body:"Tell us where you park and how far it is from the panel. We’ll review the route, charging speed, electrical capacity and surface repairs.",
      href:"/contact-us/?service=residential_ev_charging",label:"Request a home charger quote",
      links:[
        {href:"/residential-ev-charger/",label:"Home installation options"},
        {href:"/tools/ev-charger-speed/",label:"Compare overnight charging"},
        {href:"/tools/electrical-bid-checklist/?project=ev",label:"Check a charger bid"},
      ],localLinks:buildLocalLinks("residential-ev-charger-installation","EV charger installation"),
    };
  }
  if (/(lighting|recessed|\bled\b|retrofit)/.test(text)) {
    return {
      heading: "Planning lighting or LED retrofit work?",
      body: "Shaffer Construction installs recessed lighting, commercial lighting upgrades, LED retrofits, controls, and code compliant wiring across Los Angeles.",
      href: "/led-retrofit-services/",
      label: "View lighting services",
      links: [
        { href: "/commercial-service/", label: "Commercial electrician" },
        { href: "/statewide-facilities-maintenance/", label: "Facilities maintenance" },
        { href: "/contact-us/", label: "Request a lighting quote" },
      ],
      localLinks: buildLocalLinks("residential-lighting-installation-retrofitting", "Lighting installation"),
    };
  }

  if (/(\bevs?\b|charger|charging|electric[- ]vehicle)/.test(text)) {
    return {
      heading: "Planning chargers for a building or fleet?",
      body: "We plan, permit, and install residential and commercial EV charging systems with panel checks, load studies, and inspection support.",
      href: "/commercial-electric-vehicle-chargers/",
      label: "Commercial and shared charging",
      links: [
        { href: "/residential-ev-charger/", label: "Home EV chargers" },
        { href: "/electrical-load-studies/", label: "EV load studies" },
        { href: "/contact-us/?service=commercial_ev_charging", label: "Request a site quote" },
      ],
      localLinks: buildLocalLinks("residential-ev-charger-installation", "EV charger installation"),
    };
  }

  return {
    heading: "Need electrical work in Los Angeles?",
    body: "Shaffer Construction provides licensed residential and commercial electrical service, from troubleshooting and upgrades to permitted installation work.",
    href: "/contact-us/",
    label: "Request a quote",
    links: [
      { href: "/commercial-service/", label: "Commercial electrician" },
      { href: "/residential-ev-charger/", label: "Home EV chargers" },
      { href: "/service-areas/", label: "Service areas" },
    ],
    localLinks: buildLocalLinks("residential-electrical-troubleshooting-repairs", "Electrician"),
  };
}

function PostCTABox({
  cta,
  compact = false,
  className = "",
}: {
  cta: NonNullable<ReturnType<typeof getPostCTA>>;
  compact?: boolean;
  className?: string;
}) {
  return (
    <section
      className={`rounded-lg ${compact ? "p-5 sm:p-6" : "p-6 sm:p-8"} ${className || (compact ? "mb-8" : "mb-12")}`}
      style={{
        background: "var(--section-gray)",
        border: "1px solid var(--section-border)",
      }}
    >
      <h2 className={`${compact ? "text-xl" : "text-2xl"} font-bold mb-3`} style={{ color: "var(--sc-ink)" }}>
        {cta.heading}
      </h2>
      <p className={`${compact ? "text-base" : "text-lg"} leading-relaxed mb-6`} style={{ color: "var(--secondary)" }}>
        {cta.body}
      </p>
      <div className={compact ? "flex flex-col gap-3" : "flex flex-wrap gap-3"}>
        <Link prefetch={false} href={cta.href} className="sc-button text-center">
          {cta.label}<ArrowRight size={17} aria-hidden="true" />
        </Link>
        <a className="sc-link px-2" href="tel:+13236428509">
          <Phone size={17} aria-hidden="true" /> (323) 642-8509
        </a>
      </div>
      {cta.links.length > 0 && (
        <div
          className={`mt-6 text-sm ${compact ? "flex flex-col gap-2" : "flex flex-wrap gap-x-4 gap-y-2"}`}
          style={{ color: "var(--secondary)" }}
        >
          <span className="font-semibold" style={{ color: "var(--sc-ink)" }}>
            Related resources
          </span>
          {cta.links.map((link) => (
            <Link prefetch={false}
              key={link.href}
              href={link.href}
              className="underline-offset-4 hover:underline"
              style={{ color: "var(--sc-blue)" }}
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
      {cta.localLinks && cta.localLinks.length > 0 && (
        <div
          className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm"
          style={{ color: "var(--secondary)" }}
        >
          <span className="font-semibold" style={{ color: "var(--sc-ink)" }}>
            Local services
          </span>
          {cta.localLinks.map((link) => (
            <Link prefetch={false}
              key={link.href}
              href={link.href}
              className="underline-offset-4 hover:underline"
              style={{ color: "var(--sc-blue)" }}
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

// Generate metadata
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPost(slug);

  if (!post) {
    return {
      title: "Post Not Found",
    };
  }

  const baseUrl = 'https://shaffercon.com';
  const url = `${baseUrl}/industry-insights/${slug}/`;
  const title = post.metaTitle || post.title;
  const description = post.metaDescription || '';
  const images = post.ogImage
    ? [{ url: post.ogImage, alt: post.ogImageAlt || undefined }]
    : [COMPANY_SHARE_IMAGE];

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
      type: 'article',
      publishedTime: post.date,
      modifiedTime: post.dateModified,
      images,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images,
    },
  };
}

// Index only the plain headings in the imported articles. Leave authored
// anchors and headings with inline markup intact.
function articleOutline(content: string) {
  const headings: { id: string; label: string }[] = [];
  let number = 0;
  const sectionPattern = (content.match(/<h2>/gi)?.length || 0) < 3
    ? /<(h3)>([^<]+)<\/h3>/gi
    : /<(h2)>([^<]+)<\/h2>/gi;
  const html = content.replace(sectionPattern, (_, tag: string, label: string) => {
    let id: string;
    do {
      id = `article-section-${++number}`;
    } while (content.includes(`id="${id}"`) || content.includes(`id='${id}'`));
    headings.push({ id, label: label.replaceAll("&#8217;", "’").trim() });
    return `<${tag} id="${id}" tabindex="-1">${label}</${tag}>`;
  });
  return { headings, html };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getBlogPost(slug);

  if (!post) {
    notFound();
  }

  const baseUrl = 'https://shaffercon.com';
  const articleUrl = `${baseUrl}/industry-insights/${slug}/`;
  const cta = getPostCTA(post);
  const studyGuide = cta?.href === STUDY_QUOTE;
  const layoutGuide = slug === "ev-charger-installation-guide";
  const { headings, html } = articleOutline(post.content);
  const sections = html.split("<!--charging-example-->");

  return (
    <main className="sc-light sc-legacy py-10 sm:py-12 lg:py-16">
      <ArticleSchema
        title={post.title}
        description={post.metaDescription || post.title}
        datePublished={post.date}
        dateModified={post.dateModified}
        authorType={post.authorType}
        authorName={post.authorName}
        image={new URL(post.ogImage || COMPANY_SHARE_IMAGE.url, baseUrl).href}
        url={articleUrl}
        aboutId={studyGuide ? baseUrl + STUDY_URL + "#service" : undefined}
      />
      {post.topic === "plaster" && (
        <ServiceLandingSchema name="Venetian Plaster and Decorative Wall Finishes in Los Angeles"
          description="Hand-applied decorative plaster for feature walls and specialty interiors."
          url={`${baseUrl}/venetian-plaster-los-angeles/`} />
      )}
      <BreadcrumbSchema
        items={[
          { label: "Home", href: "/" },
          { label: "Industry Insights", href: "/industry-insights" },
          { label: post.title }
        ]}
      />
      <article className={classNames.container}>
        <header className={studyGuide || layoutGuide ? "mb-2" : "mb-10"}>
          <Link prefetch={false}
            href="/industry-insights/"
            className="inline-flex items-center gap-2 text-sm font-semibold mb-6 underline-offset-4 hover:underline"
            style={{ color: "var(--sc-blue)" }}
          >
            <ArrowLeft className="h-4 w-4" />
            Industry Insights
          </Link>
          <PageTitle>{post.title}</PageTitle>
          <div className="mt-5 mb-7 inline-flex flex-wrap items-center gap-2 text-sm" style={{ color: "var(--secondary)" }}>
            <CalendarDays className="h-4 w-4" />
            <PostDate post={post} />
            {post.authorType === "Organization" && post.authorName && <Link prefetch={false}
              className="underline underline-offset-4" href="/about-us/#contractor-details">{post.authorName}</Link>}
          </div>

          {post.ogImage && !studyGuide && !layoutGuide && (
            <figure
              className="overflow-hidden rounded-lg h-[clamp(12rem,32vw,26rem)]"
              style={{ border: "1px solid var(--section-border)" }}
            >
              <img
                src={post.ogImage}
                alt={post.ogImageAlt || post.title}
                className="w-full h-full object-cover"
              />
            </figure>
          )}
        </header>

        {cta && !layoutGuide && (
          <div className="lg:hidden mb-8">
            <Link prefetch={false} href={cta.href} className="sc-link">{cta.label} <ArrowRight size={18} /></Link>
          </div>
        )}

        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-10 xl:gap-12">
          <div className="min-w-0">
            {headings.length >= 3 && (
              <details className="mb-8 rounded-lg border border-[var(--sc-border)] px-5">
                <summary className="cursor-pointer py-4 font-extrabold">In this article</summary>
                <nav aria-label="Article sections" className="pb-4">
                  <ol className="list-decimal pl-6">
                    {headings.map(({ id, label }) => (
                      <li key={id}>
                        <Link prefetch={false} href={`#${id}`}
                          className="block py-2 text-[var(--text)] underline underline-offset-4 [overflow-wrap:anywhere]">
                          {label}
                        </Link>
                      </li>
                    ))}
                  </ol>
                </nav>
              </details>
            )}
            {layoutGuide && <LayoutGuide />}
            {sections.map((html, i) => (
              <Fragment key={i}>
                {i > 0 && <ChargingExample />}
                <div className="industry-article mb-12" dangerouslySetInnerHTML={{ __html: html }} />
              </Fragment>
            ))}

            {cta && <PostCTABox cta={cta} className="lg:hidden mb-8" />}
            <Link prefetch={false} className="sc-link" href="/industry-insights/">
              <ArrowLeft size={17} aria-hidden="true" /> Browse all articles
            </Link>
          </div>

          {cta && (
            <aside aria-label="Project help" className="hidden lg:block">
              <div className="sticky top-28 max-h-[calc(100dvh-8rem)] overflow-y-auto">
                <PostCTABox cta={cta} compact className="mb-0" />
              </div>
            </aside>
          )}
        </div>
      </article>
    </main>
  );
}
