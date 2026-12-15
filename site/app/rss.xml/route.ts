import { getAllPosts } from "@/lib/blog";

export const dynamic = "force-static";

// The blog is published from JSON. The previous SQLite feed ended in 2025.
function escapeXML(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

export function GET() {
  const baseUrl = "https://shaffercon.com";
  const posts = getAllPosts().slice(0, 50);
  const items = posts.map(post => {
    const url = escapeXML(`${baseUrl}/industry-insights/${post.slug}/`);
    return `    <item>
      <title>${escapeXML(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
      <description>${escapeXML(post.metaDescription || post.title)}</description>
    </item>`;
  });

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Shaffer Construction Industry Insights</title>
    <link>${baseUrl}/industry-insights/</link>
    <description>Los Angeles electrical load studies, EV charging and construction guides.</description>
    <language>en-us</language>
    <atom:link href="${baseUrl}/rss.xml" rel="self" type="application/rss+xml" />
${items.join("\n")}
  </channel>
</rss>`;

  return new Response(rss, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
