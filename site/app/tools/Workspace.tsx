'use client';
import { useRef, useState } from 'react';
import { Download, RotateCcw, Link2, Printer } from 'lucide-react';
import { trackTool } from '../lib/analytics';
import { origin, url } from './catalog';
import { Load, PanelReview, Wire, Voltage, Fill } from './Electrical';
import { BidChecklist, TakeoffChanges } from './Bids';
import { StudyChecker, EVQuotes, RebuildQuotes } from './Decisions';
import { Compare } from './Compare';
import { LoadLetter } from './LoadLetter';
import { Budget, Capacity, Board } from './Charging';
import { Finder, Permit } from './Reference';
import Analyzer from './Analyzer';
import Overnight from './Overnight';
import { Directory, Diagram, Sketch } from './Drawings';
import s from './tools.module.css';

const components: Record<string, React.ComponentType> = {
  'compare-electrical-rebuild-bids': RebuildQuotes,
  'load-study-checker': StudyChecker,
  'compare-ev-charger-quotes': EVQuotes,
  'electrical-bid-checklist': BidChecklist,
  'takeoff-change-calculator': TakeoffChanges,
  'panel-upgrade-checker': PanelReview,
  'ev-charger-speed': Overnight,
  'ev-charger-installation-cost': Budget,
  'ladwp-panel-finder': Finder,
  'electrical-permits': Permit,
  'ev-charger-capacity': Capacity,
  'ev-site-planner': Sketch,
  'hoa-ev-charging': Board,
  'interval-data-analyzer': Analyzer,
  'panel-directory': Directory,
  'single-line-diagram': Diagram,
  'electrical-load-calculator': Load,
  'voltage-drop': Voltage,
  'wire-sizing': Wire,
  'conduit-fill': Fill,
  'los-angeles-electrical-cost-report': Compare,
  'electrical-load-letter-template': LoadLetter,
};

export default function Workspace({ slug, title }: { slug: string; title: string }) {
  const [edit, setEdit] = useState(0),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState('');
  const ref = useRef<HTMLDivElement>(null),
    used = useRef(false);
  const Tool = components[slug];
  const link = origin + url(slug);
  function record() {
    if (!used.current) {
      used.current = true;
      trackTool(slug, 'use');
    }
  }
  function canExport() {
    const root = ref.current!;
    const invalid = root.querySelector<HTMLInputElement>('input:invalid');
    if (invalid) {
      const container = invalid.closest('details');
      if (container) container.open = true;
      invalid.focus();
      invalid.reportValidity();
      setMessage('Check the highlighted values.');
      return false;
    }
    if (root.querySelector('[data-block]')) {
      setMessage('Resolve the issue in the tool before saving.');
      return false;
    }
    return true;
  }
  async function save() {
    if (!canExport()) return;
    setBusy(true);
    setMessage('');
    try {
      const { savePdf } = await import('./export');
      if (!ref.current || !canExport()) return;
      await savePdf(ref.current, title, slug, link);
      trackTool(slug, 'pdf');
    } catch {
      setMessage('The PDF could not be created. Use Print and choose Save as PDF.');
    } finally {
      setBusy(false);
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setMessage('Page link copied. Your entries stay here.');
      trackTool(slug, 'link');
    } catch {
      setMessage(link);
    }
  }
  return (
    <section aria-label={title} className={s.work}>
      <div
        ref={ref}
        key={edit}
        onChangeCapture={() => {
          record();
          setMessage('');
        }}
        onClickCapture={(e) => {
          const node = e.target as Element;
          if (node.closest('button,svg[data-drawing="plan"]')) {
            record();
            setMessage('');
          }
        }}
      >
        <Tool />
      </div>
      <div className={s.actions}>
        <button type="button" onClick={save} disabled={busy}>
          <Download size={18} />
          {busy ? 'Creating PDF…' : 'Download PDF'}
        </button>
        <button
          type="button"
          onClick={() => {
            if (canExport()) {
              trackTool(slug, 'print');
              window.print();
            }
          }}
        >
          <Printer size={17} />
          Print
        </button>
        <button type="button" onClick={copy}>
          <Link2 size={17} />
          Copy tool link
        </button>
        <button
          type="button"
          onClick={() => {
            if (used.current && !window.confirm('Reset your entries to the starting values?')) return;
            setEdit(edit + 1);
            setMessage('');
            used.current = false;
          }}
        >
          <RotateCcw size={16} />
          Reset
        </button>
      </div>
      <div role="status" className={s.feedback}>
        {message}
      </div>
      <div className={s.printOnly}>Shaffer Construction, Inc. · {link}</div>
      <div className={s.disclaimer}>
        For planning only. Confirm site conditions, equipment ratings and local requirements with a licensed
        professional. Your entries stay in this browser and clear on reload.
      </div>
      <noscript>To change values or generate a PDF, turn on JavaScript.</noscript>
    </section>
  );
}
