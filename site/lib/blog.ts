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

  // An old auto-linker split Markdown citations across anchors. The same
  // publisher's homepage often replaced several distinct article URLs.
  // Restore the explicit source destination, including split mail/phone links.
  return html
    // Some imports repeat their original headline as the first section.
    // Retain that section and any intervening introductory paragraph.
    .replace(/^<h1>([^<]+)<\/h1>(?=(?:<p>[^<]+<\/p>)?<h2>\1<\/h2>)/i, '')
    .replace(/<(\/?)h1(?=[\s>])/gi, '<$1h2')
    .replace(/<a href="(?:https?:\/\/[^"<>\[]*|mailto:)\[[^\]]+\]\(((?:https?:\/\/|mailto:)[^"<>]+)">([^<]*)<\/a>([^()<]*)\)/gi,
      (raw, url: string, label: string, suffix: string) =>
        url.endsWith(suffix) ? `<a href="${url}">${label}</a>` : raw)
    .replace(/<a href="(https?:\/\/[^"<>]+)">\[([^<]+)<\/a>: (?:<a href="\1">)?([^<\]]+)(?:<\/a>)?\]\(https?:\/\/(?:www\.)?<a href="\1">[^<]*<\/a>([^()<]*)\)/gi,
      (raw, url: string, source: string, label: string, suffix: string) =>
        url.endsWith(suffix) ? `<a href="${url}">${source}, ${label}</a>` : raw)
    .replace(/<a href="(https?:\/\/[^"<>]+)">\[([^<]+)<\/a>([^<\]]*)\]\(\1\)/gi,
      '<a href="$1">$2$3</a>')
    .replace(/<a href="(?:https?:\/\/|tel:)[^"<>]*">([^<>\[\]]*)\[{1,2}([^<>\[\]]*)<\/a>([^<>\[\]]*)\]{1,2}\(((?:https?:\/\/|mailto:|tel:)(?:[^()<>"\s]|<a href="[^"<>]*">[^<>]*<\/a>)+)\)/gi,
      (raw, prefix: string, label: string, suffix: string, target: string) => {
        const url = target.replace(/<a href="[^"<>]*">([^<>]*)<\/a>/gi, '$1');
        const text = prefix + label + suffix;
        if (url === 'mailto:hello@shaffercon.com' && text === 'hello@shaffercon.com') {
          return '<a href="mailto:hello@shaffercon.com">hello@shaffercon.com</a>';
        }
        if (url === 'tel:323-642-8509' && text === 'call 323-642-8509') {
          return 'call <a href="tel:+13236428509">323-642-8509</a>';
        }
        if (!/^https?:\/\/[a-z0-9.-]+\/[^<>"'\s]*$/i.test(url)) return raw;
        return `<a href="${url}">${text}</a>`;
      });
}

// Use only reviewed project photography for articles and their social cards.
// The layouts, charts and plaster portfolio have their own editorial media.
const archive = {
  canopy: 'Outdoor charging stations beneath a canopy',
  stalls: 'A row of fast chargers under a solar canopy',
  equipment: 'Electrical equipment on a concrete pad',
  wall: 'Wall-mounted charging station next to a residential meter',
  garage: 'Charging stalls in a parking structure',
  rough: 'Protected work area during an indoor charging project',
  panel: 'Meter and breaker panel at a residence',
  raceway: 'Electrical conduit on the exterior of a building',
  trench: 'Conduit route prepared for an underground installation',
  pour: 'Crew placing concrete around conduit stub-ups',
  cabinets: 'Electrical cabinets at a charging installation',
  service: 'Exterior service mast and meter',
};
function articleImage(post: BlogPost) {
  if (/^(?:https:\/\/shaffercon\.com)?\/(?:images\/venetian-plaster\/venetian-plaster-\d+\.webp|resources\/ev-layouts\/cover\.png|images\/services\/load-study-cost\.jpg)$/.test(post.ogImage || '')) return {};
  const slug = post.slug;
  type Picture = keyof typeof archive;
  const choices: Picture[] = /panel|breaker|load-study|rewir|outlet|circuit|older-home/.test(slug)
    ? ['panel','raceway','service']
    : /apartment|condo|multifamily|multi-unit|hoa|garage|parking/.test(slug)
    ? ['garage','rough'] : /trench|construction|infrastructure|permitting/.test(slug)
    ? ['trench','equipment','pour','rough','cabinets']
    : /residential|at-home|home-ev|charging-at-home|home-charging/.test(slug)
    ? ['wall','panel'] : /charg|ev-|tesla|electric-vehicle/.test(slug)
    ? ['canopy','garage','stalls','equipment','wall','rough']
    : ['service','raceway','cabinets','pour'];
  const key = choices[Array.from(slug).reduce((n,c)=> (n*31+c.charCodeAt(0))>>>0,0) % choices.length];
  return { ogImage: '/images/field/'+key+'-960.webp', ogImageAlt:archive[key] };
}
function normalizePost(post: BlogPost): BlogPost {
  return {
    ...post,
    ...articleImage(post),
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
