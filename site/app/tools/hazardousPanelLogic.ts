export type PanelBrand =
  | 'zinsco'
  | 'fpe'
  | 'challenger'
  | 'pushmatic'
  | 'bryant'
  | 'fusebox'
  | 'modern';

export type BuildingEra = 'pre-1960' | '1960-1979' | '1980-1999' | '2000-plus' | 'unknown';

export type MainAmps = '60' | '100' | '125-150' | '200' | '400' | 'unknown';

export type PanelSymptom = 'warm' | 'tripping' | 'insurance' | 'escrow' | 'ev-solar';

export type PanelUtility = 'ladwp' | 'sce' | 'sdge' | 'other';

export interface HazardousPanelInput {
  brand: PanelBrand;
  era: BuildingEra;
  mainAmps: MainAmps;
  symptoms: PanelSymptom[];
  utility: PanelUtility;
}

export interface BrandProfile {
  name: string;
  visualCues: string;
  baseRiskScore: number;
  baseFireRating: string;
  baseInsuranceRisk: string;
  failureMechanism: string;
  replacementVerdict: string;
}

export const brandProfiles: Record<PanelBrand, BrandProfile> = {
  zinsco: {
    name: 'Zinsco / GTE Sylvania',
    visualCues:
      'Pastel or brightly colored breaker handles (blue, red, green, yellow, orange) clipped onto vertical aluminum busbars; gray/blue-gray cabinet often labeled Zinsco, GTE Sylvania or Kearney.',
    baseRiskScore: 94,
    baseFireRating: 'Critical — High fire & busbar arc risk',
    baseInsuranceRisk: 'Very High — Automatic CA non-renewal / exclusion',
    failureMechanism:
      'Aluminum busbars oxidize and overheat, causing breaker jaws to melt and weld to the bus. Breakers can fail to trip internally even while power continues flowing.',
    replacementVerdict: 'Full panel replacement strongly recommended — do not add new loads.',
  },
  fpe: {
    name: 'Federal Pacific Electric (FPE Stab-Lok)',
    visualCues:
      'Red or orange stripe/tips on black breaker toggle handles, "Stab-Lok" or "Federal Pacific" label inside the door, often tan, gray or dark metal enclosure from the 1950s–1980s.',
    baseRiskScore: 96,
    baseFireRating: 'Critical — Documented no-trip breaker hazard',
    baseInsuranceRisk: 'Very High — Automatic CA carrier denial / non-renewal',
    failureMechanism:
      'Independent testing documented high failure-to-trip rates on Stab-Lok double-pole breakers and loose stab connections that can overheat or stay energized when switched off.',
    replacementVerdict: 'Full panel replacement strongly recommended — insurers rarely waive FPE.',
  },
  challenger: {
    name: 'Challenger (1980s–1990s)',
    visualCues:
      'Gray or tan cabinet marked Challenger, GTE/Challenger or Westinghouse/Challenger; Type A or Type C breakers commonly installed in 1980s–1990s Southern California homes and condos.',
    baseRiskScore: 78,
    baseFireRating: 'High — Overheating breaker & bus connection risk',
    baseInsuranceRisk: 'High — Frequently flagged by CA underwriting inspections',
    failureMechanism:
      'Certain Challenger breaker series experienced overheating at bus stabs and thermal trip calibration issues; many California insurers list Challenger alongside Zinsco and FPE.',
    replacementVerdict: 'Replacement advised for underwriting clearance and modern AFCI/GFCI safety.',
  },
  pushmatic: {
    name: 'Pushmatic (Bulldog / I-T-E)',
    visualCues:
      'Black push-button switches with small ON/OFF indicator windows instead of toggle handles; "BullDog Pushmatic" or "I-T-E" badge on door; frequently split-bus with no single main breaker.',
    baseRiskScore: 70,
    baseFireRating: 'Elevated — Obsolete grease-bound mechanisms & no main disconnect',
    baseInsuranceRisk: 'High — Often flagged due to age, obsolescence & split-bus layout',
    failureMechanism:
      'Original breakers are out of production for decades, internal grease hardens causing sticky or jammed trip mechanisms, and replacement breakers are expensive/refurbished only.',
    replacementVerdict: 'Plan proactive replacement to a modern 200A UL-listed main-breaker panel.',
  },
  bryant: {
    name: 'Bryant / Westinghouse (Pre-1980)',
    visualCues:
      'Older Bryant or Westinghouse label inside a tan/gray steel enclosure; aged phenolic breakers, corroded lugs or split-bus "Rule of Six" layout without a single main disconnect.',
    baseRiskScore: 60,
    baseFireRating: 'Elevated — Aging busbar, insulation & split-bus wear',
    baseInsuranceRisk: 'Moderate to High — Often triggers 4-point inspection or 40-year age review',
    failureMechanism:
      '45+ year old panels frequently exhibit loose neutral/ground bars, heat-cycled bus stabs, obsolete split-bus layouts and limited capacity for modern EV, HVAC or ADU loads.',
    replacementVerdict: 'Schedule a C-10 inspection; budget a 200A upgrade if adding loads or renewing insurance.',
  },
  fusebox: {
    name: 'Fuse Box (60A / 100A Edison / Cartridge)',
    visualCues:
      'Round glass screw-in Edison fuses or rectangular pull-out cartridge fuse blocks; no resettable circuit breakers; typically 30A–100A service in pre-1965 buildings.',
    baseRiskScore: 84,
    baseFireRating: 'High — Over-fusing hazard & undersized 60A–100A service',
    baseInsuranceRisk: 'Very High — Most California insurers will not bind active fuse boxes',
    failureMechanism:
      'Homeowners commonly screw 30A fuses into 15A/20A branch circuits ("over-fusing"), bypassing overload protection; 60A–100A services cannot safely handle modern appliances.',
    replacementVerdict: 'Upgrade to a modern 200A circuit breaker panel with full grounding upgrade.',
  },
  modern: {
    name: 'Modern UL-Listed Panel (Square D, Eaton, Siemens, Leviton, SPAN)',
    visualCues:
      'Clean modern deadfront with a single labeled main breaker, UL listing mark, copper or tin-plated busbar and readily available OEM AFCI/GFCI breakers.',
    baseRiskScore: 15,
    baseFireRating: 'Low — Modern UL-listed equipment',
    baseInsuranceRisk: 'Low — Accepted by California insurers',
    failureMechanism:
      'Modern UL-listed load centers meet current trip and bus standards; issues are normally limited to loose terminations, double-tapped neutrals, corrosion or insufficient ampacity.',
    replacementVerdict: 'No hazard-driven replacement needed unless damaged, corroded or undersized for new loads.',
  },
};

export const symptomLabels: Record<PanelSymptom, string> = {
  warm: 'Warm breaker, buzzing or burnt odor',
  tripping: 'Frequent tripping or flickering lights',
  insurance: 'Insurance non-renewal / fix-it letter',
  escrow: 'Real estate escrow / inspection flag',
  'ev-solar': 'Planning EV charger, solar or ADU',
};

const utilityTimelines: Record<PanelUtility, { name: string; spotRule: string; timeline: string }> = {
  ladwp: {
    name: 'LADWP (Los Angeles)',
    spotRule:
      'Like-for-like 200A replacements in an existing compliant location can often proceed faster; relocating a meter, upgrading to 400A (Class 320) or clearing a 3-foot gas-meter / window clearance conflict requires LADWP Service Planning spot approval.',
    timeline: 'Like-for-like 200A: ~1–3 weeks permit + install. Service spot / 400A Class 320 upgrade: ~4–10+ weeks with LADWP coordination.',
  },
  sce: {
    name: 'Southern California Edison (SCE)',
    spotRule:
      'Requires SCE Service Planning review (Green Book clearances) whenever increasing service size, moving a meter or trenching underground feeders; city Building & Safety issues the electrical permit and final release to SCE.',
    timeline: 'Like-for-like 200A: ~1–3 weeks. New spot / underground 200A–400A service upgrade: ~4–12 weeks depending on SCE planner queue.',
  },
  sdge: {
    name: 'San Diego Gas & Electric (SDG&E)',
    spotRule:
      'SDG&E Service Standards govern meter clearances, gas separation and panel amperage changes; municipal/county AHJ inspects and releases the meter reconnect order.',
    timeline: 'Like-for-like 200A: ~2–3 weeks. Service upgrade / meter relocation: ~4–10 weeks including SDG&E project planning.',
  },
  other: {
    name: 'Other California Utility (Municipal / PG&E)',
    spotRule:
      'Confirm local utility Electric Service Requirements (ESR) for gas-meter clearances, working space (30" wide × 36" deep NEC 110.26) and meter spot approval before ordering gear.',
    timeline: 'Like-for-like 200A: ~1–3 weeks. Service ampacity increase or relocation: ~4–12 weeks with utility spot approval.',
  },
};

export interface HazardousPanelResult {
  fireRating: string;
  riskScore: number;
  insuranceRisk: string;
  urgentSafetyAlert: string | null;
  recommendedScope: string;
  typicalCostRange: string;
  visualCues: string;
  failureMechanism: string;
  utilityName: string;
  utilitySpotRule: string;
  utilityTimeline: string;
  scopeChecklist: string[];
  escrowSummary: string[];
  selectedSymptomsText: string;
}

export function evaluateHazardousPanel(input: HazardousPanelInput): HazardousPanelResult {
  const profile = brandProfiles[input.brand];
  const util = utilityTimelines[input.utility];
  const has = (s: PanelSymptom) => input.symptoms.includes(s);

  let riskScore = profile.baseRiskScore;
  if (has('warm')) riskScore = Math.min(100, Math.max(riskScore + 15, 92));
  if (has('tripping')) riskScore = Math.min(100, riskScore + 10);
  if (input.mainAmps === '60' || input.mainAmps === '100') riskScore = Math.min(100, riskScore + 6);
  if (input.era === 'pre-1960' && input.brand !== 'modern') riskScore = Math.min(100, riskScore + 5);

  const urgentSafetyAlert = has('warm')
    ? 'ACTIVE HAZARD WARNING: A warm breaker, buzzing noise or burnt odor indicates loose connections or arcing. Do not remove the deadfront cover—turn off non-essential heavy loads and call a licensed C-10 electrician immediately.'
    : null;

  let fireRating = profile.baseFireRating;
  if (has('warm') && input.brand === 'modern') {
    fireRating = 'Critical — Active overheating symptom on panel';
  } else if (has('tripping') && input.brand === 'modern') {
    fireRating = 'Moderate — Troubleshoot tripping / overload';
  }

  let insuranceRisk = profile.baseInsuranceRisk;
  if (has('insurance')) {
    insuranceRisk =
      input.brand === 'modern'
        ? 'Active Underwriting Notice — Verify amperage, clearances or 4-point letter'
        : 'Immediate Non-Renewal Risk — Carrier requires licensed C-10 replacement & final permit';
  } else if (input.brand === 'modern' && (input.mainAmps === '60' || input.mainAmps === '100')) {
    insuranceRisk = 'Moderate — Some CA insurers flag 60A–100A services on older homes';
  }

  const needs400A =
    input.mainAmps === '400' ||
    (has('ev-solar') && (input.mainAmps === '200' || input.brand === 'modern'));

  const recommendedScope =
    input.brand === 'modern' && !has('warm') && !has('insurance') && !has('ev-solar') && input.mainAmps !== '60'
      ? 'Diagnostic inspection & thermal check (replacement unlikely unless damaged)'
      : needs400A
        ? '200A load calculation / NEC 220.87 study first, or 400A (Class 320) service upgrade'
        : 'Full replacement with a new 200A UL-listed main panel / meter-main + grounding & surge';

  const typicalCostRange =
    input.brand === 'modern' && !has('ev-solar') && !has('insurance')
      ? '$250–$650 diagnostic / repair (no full panel swap unless defective)'
      : needs400A
        ? '$8,500 – $18,000+ (400A Class 320 / multi-meter; ask about load management first)'
        : '~$4,500 typical in Los Angeles (standard 200A panel/meter-main; meter relocation or trenching extra)';

  const scopeChecklist = [
    needs400A
      ? 'New UL-listed 400A (Class 320) or 200A load-managed meter-main panel with copper bus and OEM breakers.'
      : 'New UL-listed 200A main breaker panel or meter-main combo (Square D, Eaton or Siemens) with clean circuit labeling.',
    'Grounding electrode system upgrade: two 8-foot copper ground rods + cold water pipe / Ufer bond per NEC Article 250.',
    'Type 1 or Type 2 whole-house surge protective device (required on residential service replacements under NEC 230.67).',
    'City/County electrical permit, AHJ rough & final inspection sign-off, and utility disconnect/reconnect coordination.',
    'Written confirmation of exclusions: stucco/drywall patching, utility spot fees, underground trenching or meter relocation.',
  ];

  const escrowSummary = [
    `Panel identified: ${profile.name} (${input.mainAmps === 'unknown' ? 'amperage unverified' : input.mainAmps + 'A'}, utility: ${util.name}).`,
    `Risk verdict: ${fireRating}. Insurance outlook: ${insuranceRisk}.`,
    `Recommended corrective scope: ${recommendedScope}.`,
    has('insurance')
      ? 'Underwriting tip: Send your insurer a signed C-10 contract and permit receipt immediately—many California carriers grant a 30–60 day extension while permit and utility work complete.'
      : has('escrow')
        ? 'Escrow / Realtor tip: Attach this summary and a written C-10 quote to your Request for Repairs (RR) or seller credit addendum before contingency removal.'
        : 'Next step: Take a clear exterior photo of the closed panel door and interior breaker label (leave the metal cover screwed on) for a fast written C-10 estimate.',
  ];

  const selectedSymptomsText = input.symptoms.length
    ? input.symptoms.map((s) => symptomLabels[s]).join('; ')
    : 'None reported';

  return {
    fireRating,
    riskScore,
    insuranceRisk,
    urgentSafetyAlert,
    recommendedScope,
    typicalCostRange,
    visualCues: profile.visualCues,
    failureMechanism: profile.failureMechanism,
    utilityName: util.name,
    utilitySpotRule: util.spotRule,
    utilityTimeline: util.timeline,
    scopeChecklist,
    escrowSummary,
    selectedSymptomsText,
  };
}
