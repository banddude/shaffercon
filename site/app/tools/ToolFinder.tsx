'use client';

import Link from 'next/link';
import { Search, ArrowUpRight, X } from 'lucide-react';
import { useRef, useState } from 'react';
import styles from './ToolFinder.module.css';

type Tool = { title: string; description: string; slug: string };

// These are the words customers use in place of catalog terms. Keep search
// local. Queries can include addresses or details of a project.
const alternateNames: Record<string, string> = {
  'load-study-checker': 'utility bill meter 30 day monitoring building peak demand logger',
  'nec-220-87-checker': 'nec 220 87 125 percent headroom eligibility permit ladbs sce sdge 30 day load study avoid service upgrade',
  'green-button-load-study-calculator': 'pge sce ladwp sdge smud green button csv xml 15 minute interval nec 220 87 2025 cec peak demand headroom calculator',
  'power-quality-harmonics-checker': 'power quality harmonics ieee 519 thd power factor penalty kvar nuisance breaker trip voltage sag neutral overheating pel 103 vfd studio mri',
  'generator-demand-sizing-calculator': 'standby generator sizing nec 702 kva kw bess peak shaving demand charge bill dispute tenant allocation cre due diligence pel 103',
  'hazardous-panel-checker': 'zinsco federal pacific fpe stab lok challenger pushmatic bryant fuse box insurance non renewal escrow fire hazard',
  'electrical-load-calculator': 'house dwelling service size amps residential calculation',
  'interval-data-analyzer': 'utility meter data logger 30 day 15 minute demand peak PEL spreadsheet',
  'electrical-load-letter-template': 'utility sample form load schedule equipment list',
  'panel-upgrade-checker': 'breaker box full capacity 100 200 amp electrical service',
  'los-angeles-electrical-cost-report': 'panel replacement price bid estimate fuse box 100 200 amp',
  'ladwp-panel-finder': 'meter main approved list 400 amp equipment',
  'ev-charging-cost-calculator': 'electric car fuel gas savings electricity bill rate public charge per mile cost',
  'ev-charger-installation-cost': 'level 2 charger price estimate tesla install outlet garage',
  'compare-ev-charger-quotes': 'ev installation quote load management bid charger',
  'ev-charger-speed': 'home car miles overnight recharge time level 1 level 2 how long',
  'ev-charger-capacity': 'fleet simultaneous ev charging power how many ports',
  'ev-site-planner': 'parking garage layout drawing sketch map stall',
  'hoa-ev-charging': 'apartment condo multifamily shared parking cost split',
  'electrical-permits': 'city inspection LADBS planning building department',
  'panel-directory': 'circuit breaker box labels template schedule chart',
  'single-line-diagram': 'one line drawing schematic SLD',
  'wire-sizing': 'cable gauge ampacity AWG conductor size',
  'conduit-fill': 'raceway wire pipe size',
  'voltage-drop': 'long cable run distance voltage loss',
  'electrical-bid-checklist': 'rewiring rewire home bid quote scope comparison',
  'takeoff-change-calculator': 'estimating drawings revision change order quantity',
  'compare-electrical-rebuild-bids': 'fire reconstruction Altadena Eaton Pacific Palisades allowances estimates',
};

const ignore = new Set('a an and are can do does for from have how i in is it me my need of on or the to what which will with your'.split(' '));
function words(value: string) {
  return value.toLowerCase().replace(/(\d+)\s*(?:a|amps?)\b/g, '$1 amp').replace(/\bstudies\b/g, 'study')
    .split(/[^a-z0-9]+/).filter(w => w && !ignore.has(w)).map(w => w.length > 3 ? w.replace(/s$/, '') : w);
}

function rank(tool: Tool, terms: string[]) {
  const title = words(tool.title);
  const aliases = words(alternateNames[tool.slug] || '');
  const detail = words(tool.description);
  let score = 0, matched = 0;
  for (const term of terms) {
    const hit = (word: string) => word === term || (term.length >= 3 && word.startsWith(term));
    const points = title.includes(term) ? 5 : title.some(hit) ? 4 : aliases.some(hit) ? 3 : detail.some(hit) ? 1 : 0;
    score += points;
    if (points) matched++;
  }
  // Allow extra words in a question but prefer a tool covering all terms.
  return matched >= Math.ceil(terms.length / 2) ? score + matched * 4 : 0;
}

export default function ToolFinder({ tools }: { tools: Tool[] }) {
  const [query, setQuery] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const links = useRef<HTMLDivElement>(null);
  const terms = Array.from(new Set(words(query)));
  const results = terms.length ? tools.map(tool => ({ tool, score: rank(tool, terms) }))
    .filter(row => row.score > 0).sort((a, b) => b.score - a.score).slice(0, 5) : [];
  const clear = () => {
    setQuery('');
    input.current?.focus();
  };

  return (
    <div role="search" aria-label="Electrical tools" className={styles.finder}
      onKeyDown={event => { if (event.key === 'Escape' && query) clear(); }}>
      <label htmlFor="tool-search">Find a tool</label>
      <div className={styles.field}>
        <Search size={20} aria-hidden="true" />
        <input ref={input} id="tool-search" value={query} type="search" maxLength={100}
          autoComplete="off" placeholder="EV cost, load study, labels"
          aria-controls="tool-matches" enterKeyHint="search"
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
              e.preventDefault();
              links.current?.querySelector('a')?.focus();
            }
          }} />
        {query && <button type="button" aria-label="Clear tool search" onClick={clear}><X size={19} /></button>}
      </div>
      <div id="tool-matches" ref={links}>
        <p role="status" className={styles.status}>{terms.length ?
          (results.length ? (results.length === 1 ? 'One match' : 'Top ' + results.length + ' matches') :
            'No matching tool. Try a shorter phrase or browse the categories below.') : ''}</p>
        {results.map(({ tool }) => (
          <Link key={tool.slug} prefetch={false} href={'/tools/' + tool.slug + '/'}>
            {tool.title}<ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        ))}
        {!!terms.length && !results.length && <Link prefetch={false} href="/contact-us/">
          Ask about an electrical project <ArrowUpRight size={18} aria-hidden="true" /></Link>}
      </div>
    </div>
  );
}
