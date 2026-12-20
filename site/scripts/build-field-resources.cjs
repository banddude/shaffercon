// Generate linkable planning drawings and blank worksheets at stable public URLs.
// All geometry is original. Read the site's palette so exports match the printed brand.
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');
const layouts = require('../app/tools/layouts.json');
const theme = fs.readFileSync(path.join(__dirname, '../app/globals.css'), 'utf8');
const color = (key) => theme.match(new RegExp('--' + key + ':\\s*(#[a-f0-9]{6})', 'i'))[1];
const black = color('text'),
  white = color('background'),
  gray = color('section-gray'),
  line = color('section-border'),
  blue = color('primary');
const out = path.join(__dirname, '../public/resources');
const folder = path.join(out, 'ev-layouts');
fs.mkdirSync(folder, { recursive: true });
const titleURL = 'https://shaffercon.com/industry-insights/ev-charger-installation-guide/';
const poly = (d, weight = 1.5, stroke = black, fill = 'none', attributes = '') =>
  `<path d="${d}" stroke="${stroke}" fill="${fill}" stroke-width="${weight}" ${attributes}/>`;
const rect = (x, y, w, h, r = 0, fill = white, stroke = 'none', sw = 1) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const label = (x, y, t, size = 10, weight = 700, ink = black, anchor = 'start') =>
  `<text font-family="DejaVu Sans, sans-serif" x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${ink}" text-anchor="${anchor}">${t}</text>`;
const dot = (x, y, r, fill, stroke = 'none') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
const grass = (x, y, r) =>
  `<g transform="translate(${x} ${y})">${dot(0, 0, r, gray, line)}${dot(0, 0, r * 0.68, white, line)}${poly('M-4 0H4M0 -4V4', 1, black)}</g>`;
function car(x, y) {
  const side = `${rect(-2, 36, 9, 36, 3, black)}${rect(-2, 158, 9, 36, 3, black)}
 ${poly('M8 70Q-10 69 -6 78L9 80Z', 1, black, white)}
 ${poly('M10 82L22 96V146L11 171ZM12 25L16 51M10 133H20', 1.2, black, line)}
 ${poly('M8 51L8 29Q9 16 29 13L24 21Z', 1, black, gray)}
 ${poly('M9 207L26 210L31 217L12 214Z', 1, black, blue)}
 ${poly('M6 99V110M6 139V150', 2)}`;
  return `<g transform="translate(${x} ${y})">${rect(2, 0, 96, 224, 24, white, black, 2)}
 ${side}<g transform="translate(100 0) scale(-1 1)">${side}</g>
 ${poly('M11 65Q50 53 89 65L77 91Q50 86 23 91Z', 1.5, black, line)}
 ${poly('M24 151H76L88 182Q50 188 12 182Z', 1.5, black, line)}
 ${rect(26, 95, 48, 50, 5, gray, line)}${poly('M24 32Q50 24 76 32M25 201H75', 1, line)}
 ${label(50, 124, 'EV', 12, 700, black, 'middle')}</g>`;
}
function garage(x, y, w, h) {
  return (
    rect(x, y, w, h, 0, white) +
    poly(`M${x + 9} ${y + h}H${x}V${y}h${w}v${h}h-9`, 6) +
    poly(`M${x + 10} ${y + h - 3}h${w - 20}m0 6h-${w - 20}`, 1.2) +
    label(x + w / 2, y + h + 18, 'GARAGE DOOR', 9, 700, black, 'middle')
  );
}
function scene(key) {
  switch (key) {
    case 'attached':
      return (
        garage(150, 40, 300, 326) +
        rect(340, 49, 100, 34, 0, 'url(#hatch)', black) +
        label(390, 69, 'STORAGE', 9, 700, black, 'middle') +
        poly('M327 132H436M327 218H436', 1, line) +
        label(390, 179, 'CLEAR', 10, 700, black, 'middle') +
        label(390, 192, 'PATH', 10, 700, black, 'middle') +
        grass(71, 303, 35) +
        grass(105, 248, 19) +
        grass(517, 82, 30)
      );
    case 'two-cars':
      return (
        garage(80, 40, 440, 326) +
        poly('M300 110V342', 1.5, black, 'none', 'stroke-dasharray="6 8" opacity=".22"') +
        label(190, 85, 'BAY A', 10, 700, black, 'middle') +
        label(410, 85, 'BAY B', 10, 700, black, 'middle')
      );
    case 'driveway':
      return (
        rect(240, 110, 250, 290, 0, 'url(#grid)', line) +
        rect(109, 110, 71, 290, 0, 'url(#hatch)', line) +
        rect(65, 40, 470, 70, 0, white) +
        poly('M65 40V110H535V40', 6) +
        label(300, 78, 'HOUSE', 11, 700, black, 'middle') +
        poly('M151 110V62A48 48 0 0 1 199 110', 1.5) +
        poly('M156 110H196', 7, white) +
        `<g transform="translate(148 288) rotate(-90)">${rect(-8, -14, 85, 22, 2, white)}${label(0, 1, 'WALKWAY')}</g>` +
        grass(209, 326, 20) +
        grass(207, 176, 16) +
        grass(540, 170, 28) +
        grass(568, 215, 16)
      );
    case 'detached':
      return (
        rect(0, 35, 160, 327, 0, white) +
        poly('M0 35H160V362H0', 6) +
        label(70, 200, 'HOUSE', 11, 700, black, 'middle') +
        rect(295, 0, 55, 400, 0, 'url(#hatch)', line) +
        `<g transform="translate(326 286) rotate(-90)">${rect(-9, -14, 86, 22, 0, white)}${label(0, 0, 'PAVING')}</g>` +
        grass(222, 306, 43) +
        grass(250, 258, 19) +
        grass(204, 61, 22) +
        garage(400, 44, 170, 322)
      );
    default:
      throw Error('Unknown layout');
  }
}
function artwork(layout, show) {
  const { key, route, cars, ports, cords } = layout;
  const mark = ([x, y], t, fill) =>
    rect(x - 13, y - 13, 26, 26, 5, fill, white, 2) + label(x, y + 4.5, t, 13, 700, white, 'middle');
  const path = 'M' + route.map((p) => p.join(' ')).join('L');
  const overlay =
    poly(path, 8, white) +
    poly(path, 4, blue) +
    cords.map((d) => poly(d, 2.8, black, 'none', 'stroke-dasharray="4 5"')).join('') +
    mark(route[0], 'P', black) +
    mark(route.at(-1), 'C', blue);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1500" height="1000" viewBox="0 0 600 400" stroke-linejoin="round">
 <defs><pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">${poly('M0 30V0H30', 1.2, line)}</pattern>
 <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse">${poly('M0 8L8 0', 1.2, line)}</pattern></defs>
 ${rect(0, 0, 600, 400, 0, gray)}${rect(0, 0, 600, 400, 0, 'url(#grid)')}
 ${scene(key)}${cars.map((p) => car(...p)).join('')}${ports.map(([x, y]) => dot(x, y, 5, white, black)).join('')}
 ${show ? overlay : ''}</svg>`;
}
async function drawings() {
  for (const layout of layouts) {
    for (const full of [false, true]) {
      const asset = layout.key + (full ? '' : '-base') + '.png';
      await sharp(Buffer.from(artwork(layout, full)))
        .png({ palette: true, quality: 95 })
        .toFile(path.join(folder, asset));
    }
  }
  const art = await sharp(path.join(folder, 'two-cars.png')).resize(765, 510).png().toBuffer();
  const words = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">${rect(0, 0, 1200, 630, 0, white)}${rect(44, 61, 98, 9, 0, blue)}${label(44, 109, 'SHAFFER CONSTRUCTION', 21)}${label(44, 241, 'Home EV', 68)}${label(44, 322, 'charging', 68)}${label(44, 403, 'layouts', 68)}${label(44, 535, '4 parking plans', 30, 700, blue)}${label(44, 573, 'Free PDF and editor', 23, 400)}</svg>`;
  await sharp(Buffer.from(words))
    .composite([{ input: art, left: 402, top: 60 }])
    .png({ palette: true })
    .toFile(path.join(folder, 'cover.png'));
}

const asPDF = (c) => rgb(...[1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255));
const ink = asPDF(black),
  muted = asPDF(line),
  accent = asPDF(blue),
  paper = asPDF(gray);
async function packet(name, title, url, render) {
  const pdf = await PDFDocument.create();
  pdf.setTitle(title);
  pdf.setAuthor('Shaffer Construction, Inc.');
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  let page;
  const text = (s, x, y, size = 10, heavy = false, color = ink) => {
    const font = heavy ? bold : regular;
    if (font.widthOfTextAtSize(s, size) + x > 591) throw Error('Long line ' + s);
    page.drawText(s, { x, y, size, font, color });
  };
  const paragraph = (s, y, size = 11) => {
    let line = '';
    for (const word of s.split(' ')) {
      const longer = [line, word].join(' ').trim();
      if (regular.widthOfTextAtSize(longer, size) > 524) {
        text(line, 40, y, size);
        line = '';
        y -= size + 4;
      }
      line = [line, word].join(' ').trim();
    }
    if (line) text(line, 40, y, size);
    return y - size - 4;
  };
  const rule = (y, x = 40, end = 572, weight = 1, color = muted) =>
    page.drawLine({ start: { x, y }, end: { x: end, y }, thickness: weight, color });
  const sheet = (label, subtitle) => {
    page = pdf.addPage([612, 792]);
    text('SHAFFER CONSTRUCTION, INC.     /     LOS ANGELES', 40, 751, 10, true);
    text(label, 410, 751, 10, true, accent);
    rule(737, 40, 572, 3, accent);
    text(title, 40, 700, 21, true);
    text(subtitle, 40, 675, 13, true, accent);
    rule(68);
    text(
      'Planning worksheet only. Check site conditions and project requirements with a licensed professional.',
      40,
      49,
      9,
    );
    text(url, 40, 31, 9, true);
    return page;
  };
  const table = (top, columns, widths, rows, height) => {
    if (widths.reduce((a, b) => a + b, 0) !== 532) throw Error('Check table width');
    page.drawRectangle({ x: 40, y: top - 25, width: 532, height: 25, color: paper });
    let x = 40;
    const bottom = top - 25 - height * rows.length;
    columns.forEach((label, i) => {
      text(label, x + 6, top - 16, 9, true);
      page.drawLine({ start: { x, y: top }, end: { x, y: bottom }, color: muted, thickness: 1 });
      x += widths[i];
    });
    page.drawLine({ start: { x, y: top }, end: { x, y: bottom }, color: muted, thickness: 1 });
    rule(top);
    rule(top - 25);
    rows.forEach((row, i) => {
      const y = top - 25 - height * (i + 1);
      if (row) text(row, 46, y + height / 2 - 3, 10);
      rule(y);
    });
  };
  await render({ pdf, sheet, text, rule, paragraph, table });
  fs.writeFileSync(path.join(out, name + '.pdf'), await pdf.save());
}
async function run() {
  await drawings();
  await packet(
    'ev-charger-layouts',
    'Home EV charger layouts',
    titleURL,
    async ({ pdf, sheet, text, paragraph, rule }) => {
      for (const [i, l] of layouts.entries()) {
        const page = sheet('PARKING PLAN      0' + (i + 1) + ' / 04', l.title + '   /   ' + l.caption);
        const img = await pdf.embedPng(fs.readFileSync(path.join(folder, l.key + '.png')));
        page.drawImage(img, { x: 59, y: 329, width: 495, height: 330 });
        text(
          'P   Panel      C   Charger       Blue line   Electrical route       Dotted line   Cord option       Circle   Inlet',
          40,
          305,
          10,
          true,
        );
        text(
          'Concept sketch. Verify all lengths, equipment ratings and required clearances on site.',
          40,
          285,
          10,
        );
        const y = paragraph(l.context, 252);
        text('ASK THE INSTALLER', 40, y - 19, 10, true, accent);
        const bottom = paragraph(l.ask, y - 39);
        if (bottom < 112) throw Error('Check PDF question height');
        rule(100);
      }
    },
  );
  await packet(
    'panel-upgrade-quote-checklist',
    'Compare panel upgrade quotes',
    'https://shaffercon.com/tools/los-angeles-electrical-cost-report/',
    ({ sheet, text, paragraph, table, rule }) => {
      sheet('BID CHECKLIST     01 / 01', 'Get the same work priced in writing.');
      paragraph(
        'Use one column per bid. Mark each item included, extra, allowance, unclear or not applicable. Ask for a written price on missing work before comparing the totals.',
        650,
      );
      table(
        598,
        ['Scope', 'Quote A', 'Quote B', 'Quote C'],
        [208, 108, 108, 108],
        [
          'Contractor and license',
          'Main breaker and panel ratings',
          'Meter location or relocation',
          'Utility coordination and fees',
          'Permit and inspection',
          'Grounding and bonding',
          'Breakers, circuits and labels',
          'Wall and surface repair',
          'EV circuit and equipment',
          'Trench, conduit and restoration',
          'Subpanel or other additions',
          'Written total',
          'Confirmed extras outside the bid',
          'Known total',
        ],
        27,
      );
      text('Before choosing', 40, 169, 13, true);
      paragraph(
        'Check exclusions, responsibility for corrections and how change orders are priced. A panel replacement and a service upgrade can involve different work.',
        146,
      );
      rule(91);
    },
  );
  await packet(
    'electrical-load-letter-worksheet',
    'Electrical load letter worksheet',
    'https://shaffercon.com/tools/electrical-load-letter-template/',
    ({ sheet, text, paragraph, table, rule }) => {
      sheet('UTILITY PLANNING     01 / 01', 'Gather information for the utility and electrical designer.');
      paragraph(
        'Use equipment input ratings. Mark loads existing, new or to be removed. Keep kW, kVA and amps separate. Ask for the current utility form, required signatures and design calculations.',
        650,
      );
      [
        'Project and service address',
        'Utility and requested date',
        'Existing service and voltage',
        'Proposed change',
      ].forEach((l, i) => {
        text(l, 40, 590 - i * 28, 10, true);
        rule(588 - i * 28, 186);
      });
      table(
        476,
        ['Equipment', 'Status', 'Qty', 'Input each', 'Unit', 'Volts / phase'],
        [160, 80, 40, 90, 60, 102],
        Array(8).fill(''),
        30,
      );
      text('Operating hours, load controls and available demand records', 40, 184, 11, true);
      rule(154);
      rule(125);
      paragraph(
        'Use this sheet for preparation only. It cannot establish available capacity or replace a utility application, signed load letter, load calculation or measured demand report.',
        103,
        10,
      );
    },
  );
  console.log('Built four EV layouts, editable backgrounds, cover art and three public planning PDFs.');
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
