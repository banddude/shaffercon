import fs from 'fs';
import path from 'path';

export interface BlogPost {
  title: string;
  slug: string;
  date: string;
  dateModified?: string;
  metaTitle?: string;
  metaDescription?: string;
  ogImage?: string;
  ogImageAlt?: string;
  topic?: string;
  authorType?: "Person" | "Organization";
  authorName?: string;
  canonicalUrl?: string;
  content: string;
  filename?: string;
}

const contentDirectory = path.join(process.cwd(), '..', 'content', 'industry-insights');

/**
 * A small set of imported legacy posts contains HTML attributes serialized as
 * href=\"...\", target=\"...\", or rel=\"...\" inside the content
 * string. Browsers treat the backslashes and quotes as part of the URL, which
 * creates bogus internal 404s that Search Console then crawls. Normalize only
 * these URL/link attributes at read time so the stored source can remain
 * untouched and future imports with the same legacy encoding are safe.
 */
export function normalizeLegacyBlogHtml(content: string): string {
  const html = content.replace(/\b(href|target|rel)=\\"([^"]*)\\"/gi, '$1="$2"');

  // Some migrated references contain both a Markdown link and the resolved
  // HTML link. Only remove the repeated tail when it matches the linked URL.
  return html
    .replace(/<(\/?)h1(?=[\s>])/gi, '<$1h2')
    .replace(/<a href="(?:https?:\/\/[^"<>\[]*|mailto:)\[[^\]]+\]\(((?:https?:\/\/|mailto:)[^"<>]+)">([^<]*)<\/a>([^()<]*)\)/gi,
      (raw, url: string, label: string, suffix: string) =>
        url.endsWith(suffix) ? `<a href="${url}">${label}</a>` : raw)
    .replace(/<a href="(https?:\/\/[^"<>]+)">\[([^<]+)<\/a>: (?:<a href="\1">)?([^<\]]+)(?:<\/a>)?\]\(https?:\/\/(?:www\.)?<a href="\1">[^<]*<\/a>([^()<]*)\)/gi,
      (raw, url: string, source: string, label: string, suffix: string) =>
        url.endsWith(suffix) ? `<a href="${url}">${source} — ${label}</a>` : raw)
    .replace(/<a href="(https?:\/\/[^"<>]+)">\[([^<]+)<\/a>([^<\]]*)\]\(\1\)/gi,
      '<a href="$1">$2$3</a>');
}

function normalizePost(post: BlogPost): BlogPost {
  return {
    ...post,
    content: normalizeLegacyBlogHtml(post.content),
  };
}

// Share a normalized index across static page generation and metadata in
// each build worker. Development still reads edits from disk on every call.
let buildIndex: Map<string, BlogPost> | undefined;

function postIndex() {
  if (buildIndex) return buildIndex;
  const index = new Map<string, BlogPost>();
  for (const file of fs.readdirSync(contentDirectory)) {
    if (!file.endsWith('.json')) continue;
    const post = JSON.parse(fs.readFileSync(path.join(contentDirectory, file), 'utf8')) as BlogPost;
    index.set(post.slug, normalizePost({ ...post, filename: file }));
  }
  if (process.env.NODE_ENV === 'production') buildIndex = index;
  return index;
}

export function getAllPostSlugs(): string[] {
  return Array.from(postIndex().keys());
}

export function getPostBySlug(slug: string): BlogPost | null {
  return postIndex().get(slug) ?? null;
}

export function getAllPosts(): BlogPost[] {
  return Array.from(postIndex().values()).sort((a, b) =>
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}
