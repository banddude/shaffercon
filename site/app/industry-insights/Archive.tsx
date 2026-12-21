import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ENGINEER_URL, EV_EXAMPLE_URL, PLANNER_URL, STUDY_URL } from "@/app/config";
import CTA from "@/app/components/CTA";
import { BreadcrumbSchema } from "@/app/components/schemas/BreadcrumbSchema";
import { classNames } from "@/app/styles/theme";
import { getAllPosts } from "@/lib/blog";
import ArchiveSearch from "./ArchiveSearch";
import PostDate from "./PostDate";

export const POSTS_PER_PAGE = 24;
const archive = "/industry-insights/";
const pagePath = (page: number) => page === 1 ? archive : `${archive}page/${page}/`;

const resources = [
  [STUDY_URL, "Electrical load studies"],
  [PLANNER_URL, "30-day planner"],
  [EV_EXAMPLE_URL, "EV load example"],
  [archive + "electrical-load-study-cost-los-angeles/", "Cost factors"],
  [ENGINEER_URL, "For engineers"],
];

function Pagination({ page, pages }: { page: number; pages: number }) {
  if (pages < 2) return null;
  const item = "inline-flex items-center justify-center rounded min-w-11 min-h-11 font-bold";
  return (
    <nav aria-label="Blog pagination" className="mt-10">
      <div className="flex flex-wrap items-center justify-center gap-x-6">
        {page > 1 && (
          <Link prefetch={false} className="sc-link" rel="prev" href={pagePath(page - 1)}>
            <ArrowLeft size={16} aria-hidden="true" /> Previous
          </Link>
        )}
        <span className="text-sm">Page {page} of {pages}</span>
        {page < pages && (
          <Link prefetch={false} className="sc-link" rel="next" href={pagePath(page + 1)}>
            Next <ArrowRight size={16} aria-hidden="true" />
          </Link>
        )}
      </div>
      <div className="mt-2 flex flex-wrap justify-center gap-1">
        {Array.from({ length: pages }, (_, i) => i + 1).map(n => n === page ? (
          <span key={n} aria-current="page" className={`${item} bg-[var(--text)] text-[var(--background)]`}>{n}</span>
        ) : (
          <Link key={n} prefetch={false} href={pagePath(n)} aria-label={`Page ${n}`}
            className={`${item} text-[var(--text)] hover:underline`}>{n}</Link>
        ))}
      </div>
    </nav>
  );
}

export default function Archive({ page }: { page: number }) {
  const posts = getAllPosts();
  const pages = Math.ceil(posts.length / POSTS_PER_PAGE);
  if (page > pages && page > 1) notFound();
  const start = (page - 1) * POSTS_PER_PAGE;
  const postsOnPage = posts.slice(start, start + POSTS_PER_PAGE);

  return (
    <main className="sc-light sc-legacy">
      <BreadcrumbSchema items={[
        { label: "Home", href: "/" },
        ...(page === 1 ? [{ label: "Industry Insights" }] : [
          { label: "Industry Insights", href: archive }, { label: `Page ${page}` },
        ]),
      ]} />
      <div className="sc-shell pt-10 sm:pt-14">
        <header className="mb-6">
          {page > 1 && <Link prefetch={false} className="sc-link mb-3" href={archive}>
            <ArrowLeft size={17} aria-hidden="true" /> Latest articles
          </Link>}
          <h1 className="sc-display">Industry Insights{page > 1 && `, Page ${page}`}</h1>
          <p className="sc-intro text-balance">Los Angeles guides to electrical work, EV charging and construction.</p>
          {page === 1 && (
            <nav className="mt-3 flex flex-wrap gap-x-6" aria-label="Load study guides">
              {resources.map(([href, label]) => (
                <Link prefetch={false} key={href} className="sc-link" href={href}>
                  {label} <ArrowRight size={17} aria-hidden="true" />
                </Link>
              ))}
            </nav>
          )}
        </header>

        <ArchiveSearch count={posts.length}>
          <div className={classNames.blogGrid} id="article-list">
            {postsOnPage.map((post, index) => (
              <Link prefetch={false} key={post.slug} href={`${archive}${post.slug}/`}
                aria-labelledby={`article-title-${index}`}
                className={`${classNames.blogCard} group border border-[var(--sc-border)]`}>
                {post.ogImage && (
                  <div className={classNames.blogImageContainer}>
                    <img src={post.ogImage}
                      srcSet={post.ogImage.startsWith("/images/field/")
                        ? `${post.ogImage.replace("-960.webp", "-480.webp")} 480w, ${post.ogImage} 960w`
                        : undefined}
                      sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 90vw"
                      alt={post.ogImageAlt || ""} className={classNames.blogImage}
                      loading={index === 0 ? "eager" : "lazy"} decoding="async" />
                  </div>
                )}
                <div className={`${classNames.blogCardContent} text-[var(--text)]`}>
                  <p className="text-sm text-[var(--sc-muted)] mb-2"><PostDate post={post} /></p>
                  <h2 id={`article-title-${index}`} className="text-xl font-extrabold leading-snug group-hover:underline underline-offset-4">
                    {post.title}
                  </h2>
                  {post.metaDescription && <p className="mt-3 text-base text-[var(--sc-muted)]">{post.metaDescription}</p>}
                </div>
              </Link>
            ))}
          </div>
          <Pagination page={page} pages={pages} />
        </ArchiveSearch>
      </div>
      <CTA />
    </main>
  );
}
