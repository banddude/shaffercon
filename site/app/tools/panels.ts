// Equipment identifiers grouped by page and feed in LADWP ESR 2-22i.
// Separate conversion kits are excluded. No approval inference from a match.
const groups: [string, number, string, string][] = [
  [
    'Cooper B-Line',
    1,
    'UG',
    'U404MC U404MCC U4042MC/22K U4042MCC/22K U4042PMC U4042PMCC U404206PMC/22K U404206PMCC/22K U404430MC U404430MCC U4042230MC U4042230MCC U4042208MC U4042208MCC',
  ],
  ['Cooper B-Line', 2, 'UG', 'U40411230MC U40411230MCC'],
  ['Cutler-Hammer', 2, 'UG', 'HP404040SH HP40SH HP40 HP402442'],
  ['General Electric', 2, 'UG', 'TM2440RM TMH2440RMS TSDA2432UC42'],
  ['General Electric', 3, 'UG', 'TSDA2440UC42'],
  ['Milbank', 3, 'UG', 'M400-UG-APS M400-UG-APS-LC M400-UG-APS-P'],
  ['Milbank', 3, 'OH', 'M400-APS'],
  ['Murray', 3, 'UG', 'JL230S JL230RS'],
  [
    'Murray',
    4,
    'UG',
    'JL424S JA0816B1400FD JA0816B1400FDS JA3042B1400SD JA3042B1400FD JA3042B1400SDS JA3042B1400FDS JC0404L1400FDS JC0404L1400FD JA2442B1400SD',
  ],
  ['Murray', 4, 'UG/OH', 'JA0816B1400SC JC0404L1400SC JA3042B1400SC'],
  ['Murray', 5, 'UG/OH', 'JA0816B1400SCS JC0404L1400SCS JA3042B1400SCS'],
  ['Siemens', 5, 'UG', 'MC3040MB22 MC3040MB21 MC0816B1400FD MC0816B1400FDS MC3042B1400SD MC3042B1400FD'],
  ['Siemens', 5, 'UG/OH', 'MC3042S1400FC MC3042S1400SD'],
  ['Siemens', 6, 'UG', 'MC3042B1400SDS MC3042B1400FDS MM0404L1400FDS MM0404L1400FD MC2442B1400SD'],
  [
    'Siemens',
    6,
    'UG/OH',
    'MC0816B1400SC MM0404L1400SC MC3042B1400SC MC0816B1400SCS MM0404L1400SCS MC3042B1400SCS',
  ],
  ['Square D', 7, 'UG', 'SU3040D400CN SU3040D400CB SU3040D300CN CUM400CB'],
];
export const panels = groups.flatMap(([make, page, feed, ids]) =>
  ids.split(' ').map((model) => {
    const reduced = ['JL230RS', 'MC3040MB21', 'SU3040D300CN'].includes(model);
    const date = ['JL230S', 'JL230RS', 'JL424S', 'MC3040MB22', 'MC3040MB21'].includes(model);
    const note = [
      reduced ? '300 A device on Class 320 frame.' : '',
      date ? 'Check production date ≥ Jan 31, 2006.' : '',
      model === 'TSDA2432UC42' ? '320 A note on sheet.' : '',
      make === 'Cooper B-Line' ? 'See /22K restriction on sheet 2.' : '',
    ]
      .filter(Boolean)
      .join(' ');
    return { model, make, page, feed, reduced, note };
  }),
);
