'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Download, RotateCcw, Link2, Printer, Share2, ArrowRight, Phone, Code2 } from 'lucide-react';
import { trackTool } from '../lib/analytics';
import { lookup, origin, url } from './catalog';
import { Load, PanelReview, Wire, Voltage, Fill } from './Electrical';
import { BidChecklist, TakeoffChanges } from './Bids';
import { StudyChecker, EVQuotes, RebuildQuotes } from './Decisions';
import { Nec22087Checker } from './Nec22087';
import { GreenButtonCalculator } from './GreenButton';
import { PowerQualityChecker } from './PowerQuality';
import { GeneratorDemandCalculator } from './GeneratorSizing';
import { HazardousPanelChecker } from './HazardousPanel';
import { Compare } from './Compare';
import { LoadLetter } from './LoadLetter';
import { Budget, Capacity, Board } from './Charging';
import { Finder, Permit } from './Reference';
import Analyzer from './Analyzer';
import Overnight from './Overnight';
import ChargingCost from './ChargingCost';
import { Directory, Diagram, Sketch } from './Drawings';
import s from './tools.module.css';
import pdf from './PdfShare.module.css';

const components: Record<string, React.ComponentType> = {
  'compare-electrical-rebuild-bids': RebuildQuotes,
  'load-study-checker': StudyChecker,
  'nec-220-87-checker': Nec22087Checker,
  'green-button-load-study-calculator': GreenButtonCalculator,
  'power-quality-harmonics-checker': PowerQualityChecker,
  'generator-demand-sizing-calculator': GeneratorDemandCalculator,
  'hazardous-panel-checker': HazardousPanelChecker,
  'compare-ev-charger-quotes': EVQuotes,
  'electrical-bid-checklist': BidChecklist,
  'takeoff-change-calculator': TakeoffChanges,
  'panel-upgrade-checker': PanelReview,
  'ev-charger-speed': Overnight,
  'ev-charging-cost-calculator': ChargingCost,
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

const quoteLabels: Record<string,string> = {
  panel_upgrades: 'Panel upgrade',
  residential_ev_charging: 'Home EV charging',
  commercial_ev_charging: 'Commercial EV charging',
  'load-study': 'Electrical load study',
  precon: 'Estimating and takeoffs',
  commercial_electrical: 'Commercial electrical work',
  general_construction: 'Reconstruction',
};
type Prepared = { file: File; native: boolean; revision: number; download: (file: File) => void };

const loadStudySlugs = new Set([
  'load-study-checker',
  'nec-220-87-checker',
  'green-button-load-study-calculator',
  'power-quality-harmonics-checker',
  'generator-demand-sizing-calculator',
  'interval-data-analyzer',
  'electrical-load-letter-template',
  'hoa-ev-charging',
  'ev-charger-capacity',
  'electrical-load-calculator',
]);

function buildEmbedCode(slug: string, title: string) {
  const isLoadStudy = loadStudySlugs.has(slug);
  const href = isLoadStudy
    ? 'https://shaffercon.com/electrical-load-studies/'
    : 'https://shaffercon.com/electrical-services/panel-upgrades/';
  const anchor = isLoadStudy
    ? 'Shaffer Construction, Inc. — Los Angeles Electrical Load Studies'
    : 'Shaffer Construction, Inc. — Los Angeles Electrical Panel Upgrades';
  const src = `${origin}${url(slug)}?embed=1`;
  return [
    '<div style="max-width:100%;margin:1.5rem 0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;">',
    `  <iframe src="${src}" title="${title} — Shaffer Construction, Inc." loading="lazy" referrerpolicy="no-referrer-when-downgrade" style="width:100%;min-height:820px;border:1px solid #d4d4d8;border-radius:10px;background:#ffffff;"></iframe>`,
    `  <p style="margin:0.5rem 0 0;font-size:12px;line-height:1.4;text-align:right;">Free tool by <a href="${href}" target="_blank" rel="noopener">${anchor}</a> (CSLB #994593)</p>`,
    '</div>',
  ].join('\n');
}

export default function Workspace({ slug, title }: { slug: string; title: string }) {
  const [edit, setEdit] = useState(0),
    [busy, setBusy] = useState<'download' | 'prepare' | 'share' | null>(null),
    [prepared, setPrepared] = useState<Prepared | null>(null),
    [message, setMessage] = useState(''),
    [embedOpen, setEmbedOpen] = useState(false),
    [embedCopied, setEmbedCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null),
    used = useRef(false);
  const revision = useRef(0);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (prepared && panel.current) {
      panel.current.focus({preventScroll:true});
      panel.current.scrollIntoView({block:'nearest'});
    }
  }, [prepared]);
  const service = lookup(slug)!.service;
  const panelId = 'pdf-' + slug;
  const Tool = components[slug];
  const link = origin + url(slug);
  const email = '?subject=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(link);
  const invalidate = useCallback(() => {
    revision.current += 1;
    setPrepared(null);
    setMessage('');
  }, []);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    // File reads, SVG edits and asynchronous analyzer results may finish after
    // an input event. Observe only the tool itself, never the action buttons.
    const changes = new MutationObserver(invalidate);
    changes.observe(root, {childList:true, characterData:true, subtree:true, attributes:true,
      attributeFilter:['d', 'points', 'href', 'transform', 'value', 'checked', 'data-block']});
    return () => changes.disconnect();
  }, [edit, slug, invalidate]);

  useEffect(() => {
    if (typeof window === 'undefined' || !document.documentElement.classList.contains('sc-embed')) return;
    const postHeight = () => {
      try {
        window.parent.postMessage({ type: 'shaffercon-resize', slug, height: document.documentElement.scrollHeight }, '*');
      } catch { /* ignore cross-origin postMessage restrictions */ }
    };
    postHeight();
    const ro = new ResizeObserver(postHeight);
    ro.observe(document.documentElement);
    return () => ro.disconnect();
  }, [slug]);

  const embedSnippet = buildEmbedCode(slug, title);
  async function copyEmbed() {
    try {
      await navigator.clipboard.writeText(embedSnippet);
      setEmbedCopied(true);
      trackTool(slug, 'embed');
      setTimeout(() => setEmbedCopied(false), 2200);
    } catch {
      setMessage('Select and copy the embed HTML code above.');
    }
  }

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
  async function makeFile(action: 'download' | 'prepare') {
    if (busy || !canExport()) return;
    const start = revision.current;
    setBusy(action);
    setMessage('');
    try {
      const { createPdf, downloadPdf } = await import('./export');
      if (!ref.current || start !== revision.current || !canExport()) return;
      const file = await createPdf(ref.current, title, slug, link);
      if (!ref.current || start !== revision.current) return;
      if (action === 'download') {
        downloadPdf(file);
        trackTool(slug, 'pdf');
      } else {
        let native = false;
        try {
          native = typeof navigator.share === 'function' && navigator.canShare?.({ files:[file] }) === true;
        } catch { /* A browser can disable file sharing. Keep email and download available. */ }
        setPrepared({file, native, revision:start, download:downloadPdf});
      }
    } catch {
      if (start === revision.current) setMessage('The PDF could not be created. Use Print and choose Save as PDF.');
    } finally {
      setBusy(null);
    }
  }

  function current() {
    if (!prepared || prepared.revision !== revision.current) {
      setPrepared(null);
      setMessage('Your results changed. Prepare a fresh PDF.');
      return false;
    }
    return canExport();
  }

  // The second tap keeps the user gesture for Safari, even on a slow device.
  async function shareFile() {
    if (busy || !prepared?.native || !current()) return;
    setMessage('');
    setBusy('share');
    try {
      await navigator.share({ files: [prepared.file] });
      trackTool(slug, 'share');
    } catch (e) {
      if (prepared.revision !== revision.current) return;
      if (e instanceof Error && e.name === 'AbortError') {
        setMessage('Sharing canceled. The PDF is still ready.');
      } else {
        setMessage('Sharing is unavailable. Download the PDF and attach it to an email.');
        setPrepared({...prepared, native:false});
      }
    } finally {
      setBusy(null);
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
          invalidate();
        }}
        onClickCapture={(e) => {
          const node = e.target as Element;
          if (node.closest('button,svg[data-drawing="plan"]')) {
            record();
            invalidate();
          }
        }}
      >
        <Tool />
      </div>
      <div className={s.actions + ' ' + pdf.actions}>
        <button type="button" onClick={() => makeFile('download')} disabled={!!busy}>
          <Download size={18} />
          {busy === 'download' ? 'Creating PDF…' : 'Download PDF'}
        </button>
        <button type="button" disabled={!!busy} aria-expanded={!!prepared} aria-controls={panelId}
          onClick={() => prepared ? invalidate() : makeFile('prepare')}>
          <Share2 size={18} />
          {busy === 'prepare' ? 'Preparing…' : prepared ? 'Close sharing' : 'Share PDF'}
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
            invalidate();
            used.current = false;
          }}
        >
          <RotateCcw size={16} />
          Reset
        </button>
      </div>
      <div id={panelId} ref={panel} hidden={!prepared} tabIndex={-1} role="region"
        aria-label="Share your PDF" className={pdf.panel}>
        {prepared && <>
          <h3>Your PDF is ready</h3>
          <p>Review your entries before sharing. The PDF can include names, costs and drawings you added.</p>
          {prepared.native && <>
            <button type="button" className={pdf.native} disabled={!!busy} onClick={shareFile}>
              <Share2 size={17} /> Share PDF…
            </button>
            <p>Choose Mail or another app on your device, then select the recipient.</p>
          </>}
          <p>{prepared.native ? 'To attach it manually, download' : 'Download'} <b>{prepared.file.name}</b>, open a draft and attach the file. The draft starts with just the tool title and public link.</p>
          <div className={pdf.options}>
            <button type="button" disabled={!!busy} onClick={() => {
              if (!current()) return;
              prepared.download(prepared.file);
              trackTool(slug, 'pdf');
            }}>Download attachment</button>
            <a href={'mailto:' + email}>Open email draft</a>
            <a href={'mailto:hello@shaffercon.com' + email}>Email Shaffer</a>
          </div>
        </>}
      </div>
      <div role="status" className={s.feedback}>
        {message}
      </div>
      <div className={pdf.quote}>
        <div>
          <b>{quoteLabels[service] || 'Electrical work'} in Los Angeles</b>
          <p>CSLB #994593 (Class A, B &amp; C-10) · Call for a fast LA scope review, or request a written quote online. Only the tool name and link carry over.</p>
        </div>
        <div className={pdf.quoteActions}>
          <a className={pdf.callBtn} href="tel:+13236428509">
            <Phone size={16} aria-hidden="true"/> Call (323) 642-8509
          </a>
          <Link className="sc-button" prefetch={false} href={'/contact-us/?service=' + service + '&tool=' + slug}>
            Request a quote <ArrowRight size={17} aria-hidden="true"/>
          </Link>
        </div>
      </div>
      <div className={`${pdf.embedBox} sc-embed-hide`}>
        <div className={pdf.embedHead}>
          <div>
            <b>Embed this free LA tool on your site</b>
            <p>Real estate blogs, ADU guides, HOA portals and insurance sites can add this interactive tool free — no login, no API key, no ads.</p>
          </div>
          <button type="button" onClick={() => setEmbedOpen((v) => !v)} aria-expanded={embedOpen}>
            <Code2 size={17} aria-hidden="true"/>
            {embedOpen ? 'Hide embed code' : 'Get free embed code'}
          </button>
        </div>
        {embedOpen && (
          <div className={pdf.embedDrawer}>
            <textarea
              aria-label={`HTML embed code for ${title}`}
              readOnly
              rows={6}
              value={embedSnippet}
              onFocus={(e) => e.currentTarget.select()}
            />
            <div className={pdf.embedFoot}>
              <span>Paste into WordPress (Custom HTML), Webflow, Squarespace or Wix.</span>
              <button type="button" onClick={copyEmbed}>
                {embedCopied ? 'Copied!' : 'Copy embed code'}
              </button>
            </div>
          </div>
        )}
      </div>
      <div className={s.printOnly}>Shaffer Construction, Inc. · {link}</div>
      <div className={s.disclaimer}>
        For planning only. Confirm site conditions, equipment ratings and local requirements with a licensed
        professional. Your entries stay on this device unless you share them. Reloading clears the form.
      </div>
      <noscript>To change values or generate a PDF, turn on JavaScript.</noscript>
    </section>
  );
}
