import { COMPANY_SHARE_IMAGE, EV_EXAMPLE_URL, PLANNER_URL } from "@/app/config";
import type { Metadata } from "next";
import Link from "next/link";
import { classNames } from "@/app/styles/theme";
import CTA from "@/app/components/CTA";
import { Section, Container, PageTitle } from "@/app/components/UI";
import { getAllPosts } from "@/lib/blog";
import { BreadcrumbSchema } from "@/app/components/schemas/BreadcrumbSchema";
import { ArrowRight } from "lucide-react";

const POSTS_PER_PAGE = 24;

const title = "Industry Insights, Electrical & EV Charging in LA";
const description = "Los Angeles guides for electrical load studies, EV charging, service upgrades and permits from Shaffer Construction.";
const url = "https://shaffercon.com/industry-insights/";
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    title, description, url, siteName: "Shaffer Construction",
    type: "website", locale: "en_US", images: [COMPANY_SHARE_IMAGE],
  },
  twitter: { card: "summary_large_image", title, description, images: [COMPANY_SHARE_IMAGE] },
};

// Page component - shows first POSTS_PER_PAGE posts
export default async function IndustryInsightsPage() {
  const posts = getAllPosts();
  const totalPages = Math.ceil(posts.length / POSTS_PER_PAGE);
  const visiblePosts = posts.slice(0, POSTS_PER_PAGE);

  return (
    <main className="sc-light sc-legacy w-full">
      <BreadcrumbSchema items={[
        { label: "Home", href: "/" },
        { label: "Industry Insights" }
      ]} />
      {/* Hero Section */}
      <Section border="bottom" padding="lg">
        <Container maxWidth="lg">
          <PageTitle>Industry Insights</PageTitle>
          <p className="text-lg mt-4" style={{ color: "var(--secondary)" }}>
            Guides to electrical work, EV charging and construction in Los Angeles.
          </p>
          <nav className="mt-5 flex flex-wrap gap-x-6" aria-label="Load study guides">
            <Link prefetch={false} className="sc-link" href="/electrical-load-studies/">Electrical load studies <ArrowRight size={17} /></Link>
            <Link prefetch={false} className="sc-link" href={PLANNER_URL}>30-day planner <ArrowRight size={17} /></Link>
            <Link prefetch={false} className="sc-link" href={EV_EXAMPLE_URL}>EV load example <ArrowRight size={17} /></Link>
            <Link prefetch={false} className="sc-link" href="/industry-insights/electrical-load-study-cost-los-angeles/">Cost factors <ArrowRight size={17} /></Link>
            <Link prefetch={false} className="sc-link" href="/electrical-load-studies/for-engineers/">For engineers <ArrowRight size={17} /></Link>
          </nav>
        </Container>
      </Section>

      {/* Blog Posts Grid */}
      <Section padding="lg">
        <Container maxWidth="lg">
          <div className={classNames.blogGrid}>
            {visiblePosts.map((post) => {
              const postDate = new Date(post.date).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              });

              return (
                <Link prefetch={false}
                  key={post.slug}
                  href={`/industry-insights/${post.slug}/`}
                  className={classNames.blogCard}
                  style={{
                    background: "var(--background)",
                    border: "1px solid var(--section-border)",
                  }}
                >
                  {/* Hero Image */}
                  {post.ogImage && (
                    <div className={classNames.blogImageContainer}>
                      <img
                        src={post.ogImage}
                        alt={post.ogImageAlt || post.title}
                        className={classNames.blogImage}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                  )}

                  <div className={classNames.blogCardContent}>
                    <div className={classNames.blogMeta} style={{ color: "var(--secondary)" }}>
                      <time>{postDate}</time>
                    </div>
                    <h2 className={`${classNames.blogTitle} ${classNames.blogTitleHover} overflow-hidden`} style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', color: "var(--text)" }}>
                      {post.title}
                    </h2>
                    {post.metaDescription && (
                      <p className={classNames.blogDescription} style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', color: "var(--secondary)" }}>{post.metaDescription}</p>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <nav aria-label="Blog pagination" className="mt-12 flex items-center justify-center gap-2 flex-wrap">
              <span className="text-sm opacity-70">Page 1 of {totalPages}</span>
              <Link prefetch={false}
                href="/industry-insights/page/2/"
                className="ml-4 px-4 py-2 rounded-full font-semibold transition-colors"
                style={{
                  background: "var(--sc-blue)",
                  color: "var(--background)",
                  border: "2px solid var(--background)",
                }}
              >
                <span className="inline-flex items-center gap-2">
                  Next
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            </nav>
          )}
        </Container>
      </Section>

      {/* CTA */}
      <CTA
        heading="Ready to Get Started?"
        text="Contact us today for expert electrical services!"
        buttonText="Contact Us"
        buttonHref="/contact-us"
      />
    </main>
  );
}
