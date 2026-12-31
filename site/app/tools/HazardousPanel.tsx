import { useState } from 'react';
import Link from 'next/link';
import { Phone } from 'lucide-react';
import { useFields, Split, Fields, Stat, Rows, Gauge, Note } from './Fields';
import {
  brandProfiles,
  evaluateHazardousPanel,
  symptomLabels,
  type BuildingEra,
  type MainAmps,
  type PanelBrand,
  type PanelSymptom,
  type PanelUtility,
} from './hazardousPanelLogic';
import s from './tools.module.css';

const symptomOrder: PanelSymptom[] = ['warm', 'tripping', 'insurance', 'escrow', 'ev-solar'];

export function HazardousPanelChecker() {
  const { v, pick } = useFields({
    brand: 'zinsco',
    era: '1960-1979',
    mainAmps: '100',
    utility: 'ladwp',
  });
  const [symptoms, setSymptoms] = useState<PanelSymptom[]>(['insurance']);

  function toggleSymptom(id: PanelSymptom) {
    setSymptoms((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  }

  const brand = v.brand as PanelBrand;
  const result = evaluateHazardousPanel({
    brand,
    era: v.era as BuildingEra,
    mainAmps: v.mainAmps as MainAmps,
    symptoms,
    utility: v.utility as PanelUtility,
  });

  return (
    <Split
      result={
        <>
          <Stat label="Fire &amp; failure risk" value={result.fireRating} detail={result.failureMechanism} />
          <Gauge percent={result.riskScore} label={'Panel risk score: ' + result.riskScore + ' out of 100'} />
          {result.urgentSafetyAlert && <Note>{result.urgentSafetyAlert}</Note>}
          <Rows
            rows={[
              ['Panel brand', brandProfiles[brand].name],
              ['CA insurance non-renewal risk', result.insuranceRisk],
              ['Reported conditions', result.selectedSymptomsText],
              ['Recommended upgrade scope', result.recommendedScope],
              ['Typical LA cost range', result.typicalCostRange],
              ['Utility timeline (' + result.utilityName + ')', result.utilityTimeline],
            ]}
          />
          <h3>How to verify this panel safely (cover closed)</h3>
          <p>{result.visualCues}</p>
          <h3>Typical 200A / 400A replacement scope</h3>
          <ul>
            {result.scopeChecklist.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <h3>Utility spot-approval notes · {result.utilityName}</h3>
          <p>{result.utilitySpotRule}</p>
          <h3>Escrow, realtor &amp; insurance underwriting summary</h3>
          <ul>
            {result.escrowSummary.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p>
            <a href="tel:+13236428509">
              <Phone size={15} aria-hidden="true" /> Call (323) 642-8509 for a fast LA panel inspection or quote
            </a>
          </p>
          <p>
            <Link prefetch={false} href="/electrical-services/panel-upgrades/">
              See recent LA panel upgrade invoices &amp; scope
            </Link>{' '}
            ·{' '}
            <Link prefetch={false} href="/tools/los-angeles-electrical-cost-report/">
              Compare 200A upgrade bids side-by-side
            </Link>
          </p>
        </>
      }
    >
      <h2>Identify your electrical panel</h2>
      <p>
        Check Zinsco, Federal Pacific (FPE Stab-Lok), Challenger, Pushmatic, older Bryant/Westinghouse panels and fuse
        boxes for fire hazards, California insurance underwriting flags and 200A/400A upgrade timelines.
      </p>
      {pick('brand', 'Panel brand or type', [
        ['zinsco', 'Zinsco / GTE Sylvania (colored toggle handles)'],
        ['fpe', 'Federal Pacific Electric / FPE Stab-Lok (red/orange tips)'],
        ['challenger', 'Challenger (1980s–1990s Type A/C breakers)'],
        ['pushmatic', 'Pushmatic / BullDog / I-T-E (black push-buttons)'],
        ['bryant', 'Bryant / Westinghouse (Pre-1980 / split-bus)'],
        ['fusebox', 'Fuse Box (60A / 100A screw-in glass fuses)'],
        ['modern', 'Modern UL-Listed Panel (Square D, Eaton, Siemens, Leviton, SPAN)'],
      ])}
      <Note>
        <strong>Visual cue:</strong> {brandProfiles[brand].visualCues}
      </Note>
      <Fields>
        {pick('era', 'Home or building era', [
          ['pre-1960', 'Before 1960'],
          ['1960-1979', '1960 – 1979'],
          ['1980-1999', '1980 – 1999'],
          ['2000-plus', '2000 or newer'],
          ['unknown', 'Unsure'],
        ])}
        {pick('mainAmps', 'Main breaker amperage', [
          ['60', '60 A'],
          ['100', '100 A'],
          ['125-150', '125 A – 150 A'],
          ['200', '200 A'],
          ['400', '400 A / Commercial'],
          ['unknown', 'Unknown / Split-Bus (no single main)'],
        ])}
        {pick('utility', 'California electric utility', [
          ['ladwp', 'LADWP (Los Angeles)'],
          ['sce', 'SCE (Southern California Edison)'],
          ['sdge', 'SDG&E (San Diego)'],
          ['other', 'Other CA Utility'],
        ])}
      </Fields>
      <fieldset>
        <legend>Symptoms, insurance or escrow triggers (select all that apply)</legend>
        <div className={s.trips} role="group" aria-label="Panel symptoms and triggers">
          {symptomOrder.map((id) => {
            const active = symptoms.includes(id);
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => toggleSymptom(id)}
              >
                {active ? '✓ ' : ''}
                {symptomLabels[id]}
              </button>
            );
          })}
        </div>
      </fieldset>
      <Note>
        Safety first: Never remove the deadfront cover or touch exposed busbars. Open only the outer hinged door to
        read the brand label and breaker handles.
      </Note>
    </Split>
  );
}
