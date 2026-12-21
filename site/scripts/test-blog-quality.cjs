// Exercise the published static files, including the archive without JavaScript.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { JSDOM } = require("jsdom");

const out = path.resolve(__dirname, "../out");
const data = path.resolve(__dirname, "../../content/industry-insights");
const read = file => fs.readFileSync(file, "utf8");
const root = "/industry-insights/";
const origin = "https://shaffercon.com";
const archivePage = n => n === 1 ? root : root + "page/" + n + "/";
const html = route => read(path.join(out, route, "index.html"));
const posts = fs.readdirSync(data).filter(f => f.endsWith(".json"))
  .map(f => JSON.parse(read(path.join(data, f))))
  .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
assert.equal(new Set(posts.map(p => p.slug)).size, posts.length, "Duplicate article route");
assert.equal(new Set(posts.map(p => p.title.toLowerCase())).size, posts.length, "Duplicate article title");
const index = JSON.parse(read(path.join(out, root, "search.json")));
assert.deepEqual(index, posts.map(({ slug, title, date }) => ({ slug, title, date: date.slice(0, 10) })),
  "Search must cover every post without including full article content");

const cards = [];
const pages = Math.ceil(posts.length / 24);
for (let n = 1; n <= pages; n++) {
  const route = archivePage(n);
  const dom = new JSDOM(html(route));
  const doc = dom.window.document;
  assert.equal(doc.querySelector('meta[property="og:url"]')?.content, origin + route);
  for (const field of ["title", "description"]) {
    const og = doc.querySelector(`meta[property="og:${field}"]`)?.content;
    assert.ok(og?.includes("Industry Insights") || field === "description");
    assert.equal(og, doc.querySelector(`meta[name="twitter:${field}"]`)?.content);
    if (n > 1) assert.ok(og.includes(String(n)), route);
  }
  const nav = doc.querySelector('nav[aria-label="Blog pagination"]');
  if (pages > 1) {
    assert.equal(nav.querySelector('[aria-current="page"]')?.textContent, String(n));
    assert.equal(nav.querySelector('[rel="prev"]')?.getAttribute("href"), n > 1 ? archivePage(n - 1) : undefined);
    assert.equal(nav.querySelector('[rel="next"]')?.getAttribute("href"), n < pages ? archivePage(n + 1) : undefined);
    for (let i = 1; i <= pages; i++) {
      if (i !== n) assert.ok(nav.querySelector(`a[href="${archivePage(i)}"]`), route);
    }
  }
  for (const card of doc.querySelectorAll("#article-list > a")) {
    const post = posts[cards.length];
    assert.equal(card.getAttribute("href"), root + post.slug + "/");
    assert.equal(card.querySelector("h2").textContent, post.title);
    assert.equal(card.querySelector("time")?.dateTime, post.dateModified || post.date);
    cards.push(post.slug);
  }
  dom.window.close();
}
assert.equal(cards.length, posts.length, "Archive coverage");

let sections = 0;
for (const post of posts) {
  const route = root + post.slug + "/";
  const source = html(route);
  const body = source.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1];
  assert.ok(body, route);
  assert.doesNotMatch(body, /\]\(|href="http:\/\/shaffercon\.com\b/, route);
  const article = JSDOM.fragment(body);
  assert.equal(article.querySelector("h1")?.textContent, post.title);
  assert.equal(article.querySelector("time")?.dateTime, post.dateModified || post.date);
  const links = article.querySelectorAll('nav[aria-label="Article sections"] a');
  const targets = article.querySelectorAll('.industry-article [id^="article-section-"]');
  if (targets.length >= 3) {
    assert.equal(links.length, targets.length, route);
    links.forEach((link, i) => {
      assert.equal(link.getAttribute("href"), "#" + targets[i].id, route);
      assert.equal(link.textContent.trim(), targets[i].textContent.trim(), route);
      sections++;
    });
  }
  for (const link of article.querySelectorAll("a[href]")) {
    const url = new URL(link.getAttribute("href"), origin + route);
    if (link.textContent.trim() === "hello@shaffercon.com") {
      assert.equal(url.href, "mailto:hello@shaffercon.com", route);
    }
    if (url.origin !== origin || !url.pathname.startsWith(root)) continue;
    assert.ok(fs.existsSync(path.join(out, url.pathname, "index.html")), route + " links to " + url.pathname);
  }
}
assert.ok(sections > 0, "Missing article outlines");
console.log(`PASS: ${posts.length} articles, ${pages} archive pages, ${sections} section links and search index.`);
