"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Search } from "lucide-react";

interface Entry {
  title: string;
  slug: string;
  date: string;
}

const batchSize = 20;

export default function ArchiveSearch({ count, children }: { count: number; children: ReactNode }) {
  const [query, setQuery] = useState("");
  const [entries, setEntries] = useState<Entry[]>();
  const [failed, setFailed] = useState(false);
  const [limit, setLimit] = useState(batchSize);
  const input = useRef<HTMLInputElement>(null);
  const words = query.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  const searching = words.length > 0;

  useEffect(() => {
    if (!searching || entries || failed) return;
    const request = new AbortController();
    fetch("/industry-insights/search.json", { signal: request.signal })
      .then(response => {
        if (!response.ok) throw new Error("Search unavailable");
        return response.json();
      })
      .then(setEntries)
      .catch(() => { if (!request.signal.aborted) setFailed(true); });
    return () => request.abort();
  }, [searching, entries, failed]);

  const matches = searching && entries ? entries.filter(({ title, slug, date }) => {
    const text = (title + " " + slug + " " + date).toLowerCase();
    return words.every(word => text.includes(word));
  }) : [];

  return (
    <>
      <div role="search" className="mb-7 max-w-2xl [@media(scripting:none)]:hidden">
        <label className="font-bold" htmlFor="article-search">Search all {count} articles</label>
        <div className="mt-2 flex items-center gap-3">
          <div className="relative min-w-0 flex-1">
            <Search size={19} className="absolute left-4 top-4 pointer-events-none" aria-hidden="true" />
            <input ref={input} id="article-search" type="search" value={query}
              className="w-full rounded-md border border-[var(--sc-muted)] pl-11 pr-3 py-3"
              placeholder="Try EV charging or permits"
              onChange={e => {
                setQuery(e.target.value);
                if (!e.target.value.trim()) setFailed(false);
                setLimit(batchSize);
              }} />
          </div>
          {query && <button type="button" className="sc-link" onClick={() => {
            setQuery("");
            setFailed(false);
            input.current?.focus();
          }}>Clear</button>}
        </div>
        <p role="status" className="mt-2 text-sm">
          {searching && (failed ? "Search is unavailable. Browse the archive below."
            : !entries ? "Searching…"
            : !matches.length ? "No matching articles. Try fewer words or a different topic."
            : `${matches.length} ${matches.length === 1 ? "article" : "articles"} found`)}
        </p>
      </div>
      {searching && !failed ? (
        <div>
          <ul>
            {matches.slice(0, limit).map(({ slug, title, date }) => (
              <li key={slug} className="border-b border-[var(--sc-border)]">
                <Link prefetch={false} className="flex flex-wrap items-baseline gap-x-5 py-4 hover:underline"
                  href={`/industry-insights/${slug}/`}>
                  <time className="text-sm text-[var(--sc-muted)]" dateTime={date}>{date}</time>
                  <span className="font-bold text-[var(--text)]">{title}</span>
                </Link>
              </li>
            ))}
          </ul>
          {matches.length > limit && <button type="button" className="sc-button mt-6"
            onClick={() => setLimit(limit + batchSize)}>Show more articles</button>}
        </div>
      ) : children}
    </>
  );
}
