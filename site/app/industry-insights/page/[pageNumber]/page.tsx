import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { COMPANY_SHARE_IMAGE } from "@/app/config";
import { getAllPosts } from "@/lib/blog";
import Archive, { POSTS_PER_PAGE } from "../../Archive";

interface PageProps {
  params: Promise<{ pageNumber: string }>;
}

export function generateStaticParams() {
  const pages = Math.ceil(getAllPosts().length / POSTS_PER_PAGE);
  return Array.from({ length: pages - 1 }, (_, i) => ({ pageNumber: String(i + 2) }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { pageNumber } = await params;
  const title = `Industry Insights, Page ${pageNumber}`;
  const description = `Browse page ${pageNumber} of Shaffer Construction’s Los Angeles electrical, EV charging and construction articles.`;
  const url = `https://shaffercon.com/industry-insights/page/${pageNumber}/`;
  return {
    title, description,
    alternates: { canonical: url },
    openGraph: {
      title, description, url, siteName: "Shaffer Construction",
      type: "website", locale: "en_US", images: [COMPANY_SHARE_IMAGE],
    },
    twitter: { card: "summary_large_image", title, description, images: [COMPANY_SHARE_IMAGE] },
    robots: { index: false, follow: true },
  };
}

export default async function IndustryInsightsPaginatedPage({ params }: PageProps) {
  const { pageNumber } = await params;
  const page = Number(pageNumber);
  if (!Number.isSafeInteger(page) || page < 2 || String(page) !== pageNumber) notFound();
  return <Archive page={page} />;
}
