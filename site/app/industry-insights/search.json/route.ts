import { getAllPosts } from "@/lib/blog";

export const dynamic = "force-static";

// Load only on demand. Never serialize full article HTML into the archive.
export function GET() {
  return Response.json(getAllPosts().map(({ title, slug, date }) => ({
    title, slug, date: date.slice(0, 10),
  })));
}
