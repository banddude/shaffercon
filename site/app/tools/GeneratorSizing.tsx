'use client';

import Link from 'next/link';
import { Phone } from 'lucide-react';
import { useFields, Split, Fields, Stat, Rows, Gauge, Note, fmt, money } from './Fields';
import {
  evaluateGeneratorAndDemand,
  type PelUseCase,
  type PelUtility,
} from './generatorSizingLogic';

export function GeneratorDemandCalculator() {
  const { v, n, pick, field } = useFields({
    utility: 'sce',
    useCase: 'generator',
    peakKw: '160',
    powerFactor: '0.85',
    largestMotorHp: '30',
    demandChargePerKw: '28',
  });

  const result = evaluateGeneratorAndDemand({
    utility: v.utility as PelUtility,
    useCase: v.useCase as PelUseCase,
    peakKw: n('peakKw'),
    powerFactor: n('powerFactor'),
    largestMotorHp: n('largestMotorHp'),
    demandChargePerKw: n('demandChargePerKw'),
  });

  const loadGauge = result ? Math.min(100, Math.round((result.nec702DesignKw / result.recommendedGenKw) * 100)) : 0;

  return (
    <Split
      result={
        result ? (
          <>
            <Stat label="PEL 103 sizing & demand estimate" value={result.verdict} detail={result.summary} />
            <Gauge percent={loadGauge} label="NEC 702 design load vs. recommended standby generator class" />
            <h3>Sizing &amp; demand-charge breakdown</h3>
            <Rows
              rows={[
                ['Running apparent demand (kVA)', `${fmt(result.runningKva)} kVA (${fmt(n('peakKw'))} kW at ${v.powerFactor} PF)`],
                ['125% design load (NEC 702 / 220.87)', `${fmt(result.nec702DesignKw)} kW`],
                ['Motor-starting surge allowance', `${fmt(result.motorStartKvaAllowance)} kVA (${v.largestMotorHp} HP largest motor)`],
                ['Estimated standby generator class', `${fmt(result.recommendedGenKw)} kW / ${fmt(result.recommendedGenKva)} kVA (0.8 PF)`],
                ['Annual utility demand-charge exposure', `${money(result.annualDemandChargeCost)} / yr (at $${v.demandChargePerKw}/kW/mo)`],
                ['Est. 15–25% BESS peak-shaving range', `${money(result.estShavingSavingsLow)}–${money(result.estShavingSavingsHigh)} / yr`],
                ['Recommended PEL 103 study window', result.recommendedDays],
                ['Recommended logger points', result.recommendedChannels],
              ]}
            />
            <h3>What our statewide California PEL 103 study delivers</h3>
            <ul>
              {result.deliverables.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
            <Note>
              <strong>California utility tariff note:</strong> {result.utilityContext}
            </Note>
            <p>
              <a href="tel:+13236428509">
                <Phone size={15} aria-hidden="true" /> Call (323) 642-8509 for statewide California PEL 103 study pricing
              </a>
            </p>
            <p>
              <Link prefetch={false} href="/electrical-load-studies/generator-sizing-studies-california/">
                Generator sizing studies
              </Link>{' '}
              ·{' '}
              <Link prefetch={false} href="/electrical-load-studies/tenant-submetering-bill-audit-california/">
                Tenant bill audits
              </Link>{' '}
              ·{' '}
              <Link prefetch={false} href="/electrical-load-studies/cre-electrical-due-diligence-california/">
                CRE due diligence
              </Link>
            </p>
          </>
        ) : (
          <Stat
            label="PEL 103 sizing & demand estimate"
            value="Check inputs"
            detail="Enter valid positive peak kW, power factor (0.50–1.00), motor HP and demand charge."
          />
        )
      }
    >
      <h2>Project goal &amp; operating profile</h2>
      <p>
        Estimate NEC 702 standby generator kW/kVA sizing, commercial California demand-charge exposure, and the right
        AEMC PEL 103 metering window before ordering expensive equipment or signing a commercial lease.
      </p>
      <Fields>
        {pick('useCase', 'Primary PEL 103 study goal', [
          ['generator', 'NEC 702 Standby Generator Sizing'],
          ['peak-shaving', 'Commercial Demand-Charge Shaving / BESS ROI'],
          ['bill-audit', 'Master-Metered Tenant Split & Bill-Spike Audit'],
          ['cre-diligence', 'CRE Pre-Purchase / Pre-Lease Due Diligence'],
        ])}
        {pick('utility', 'California utility', [
          ['sce', 'SCE (Southern California Edison)'],
          ['ladwp', 'LADWP (Los Angeles)'],
          ['sdge', 'SDG&E (San Diego)'],
          ['pge', 'PG&E (Bay Area / NorCal / Central Valley)'],
          ['smud', 'SMUD (Sacramento)'],
        ])}
        {field('peakKw', 'Estimated or billed peak demand (kW)', 1, 20000, 'any')}
        {field('powerFactor', 'Power Factor (0.50–1.00)', 0.5, 1, 0.01)}
        {field('largestMotorHp', 'Largest motor / chiller / elevator (HP)', 0, 2000, 1)}
        {field('demandChargePerKw', 'Monthly utility demand charge ($/kW)', 0, 200, 'any')}
      </Fields>
    </Split>
  );
}
