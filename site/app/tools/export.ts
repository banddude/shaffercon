import { PDFDocument, StandardFonts, rgb, type PDFPage } from 'pdf-lib';
import { lookup } from './catalog';

// Make the client-side drawing portable by resolving inherited theme colors.
async function raster(svg: SVGSVGElement, ink: string, paper: string, blue: string) {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  const { width, height } = svg.viewBox.baseVal;
  copy.setAttribute('width', String(width * 2));
  copy.setAttribute('height', String(height * 2));
  copy.removeAttribute('class');
  const xml = new XMLSerializer()
    .serializeToString(copy)
    .replaceAll('currentColor', ink)
    .replaceAll('var(--background)', paper)
    .replaceAll('var(--primary)', blue);
  const src = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    const img = new Image();
    img.src = src;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = width * 2;
    canvas.height = height * 2;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
    return canvas.toDataURL('image/png');
  } finally {
    URL.revokeObjectURL(src);
  }
}

const clean = (str: string) =>
  str.normalize('NFKC').replace(/≥/g, '>=').replace(/→|↗/g, '').replace(/\s+/g, ' ').trim();
// Produce the exact same PDF for the download button and the device share sheet.
export async function createPdf(root: HTMLElement, title: string, slug: string, link: string) {
  const theme = getComputedStyle(root);
  const color = (key: string) => theme.getPropertyValue('--' + key).trim();
  const ink = color('text'),
    paper = color('background'),
    blue = color('primary');
  function pdfColor(hex: string) {
    const code = parseInt(hex.slice(1), 16);
    return rgb((code >> 16) / 255, ((code >> 8) & 255) / 255, (code & 255) / 255);
  }
  const fg = pdfColor(ink),
    accent = pdfColor(blue);
  const pdf = await PDFDocument.create();
  pdf.setTitle(title);
  pdf.setAuthor('Shaffer Construction, Inc.');
  const plain = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const alphabet = new Set(plain.getCharacterSet());
  const safe = (s: string) =>
    Array.from(clean(s), (c) => (alphabet.has(c.codePointAt(0)!) ? c : '?')).join('');
  let page: PDFPage,
    y = 0;
  function next() {
    page = pdf.addPage([612, 792]);
    page.drawText('SHAFFER CONSTRUCTION, INC.    /    LOS ANGELES', {
      font: bold,
      size: 10,
      x: 40,
      y: 752,
      color: fg,
    });
    page.drawText('ELECTRICAL TOOLS     ' + String(pdf.getPageCount()).padStart(2, '0'), {
      font: bold,
      size: 9,
      x: 448,
      y: 752,
      color: accent,
    });
    page.drawRectangle({ x: 40, y: 738, width: 532, height: 2, color: accent });
    page.drawText(safe(title), { font: bold, size: 16, color: fg, x: 40, y: 709 });
    page.drawText(
      'Planning reference only. Confirm equipment, scope and local requirements with a licensed professional.',
      { x: 40, y: 40, font: plain, size: 9, color: fg },
    );
    page.drawText(link, { x: 40, y: 24, font: bold, size: 9, color: fg });
    y = 683;
  }
  next();
  function block(str: string, heading = false) {
    const font = heading ? bold : plain,
      size = heading ? 12 : 10;
    const lines: string[] = [];
    let line = '';
    for (const word of safe(str).split(' ')) {
      const candidate = line ? line + ' ' + word : word;
      if (font.widthOfTextAtSize(candidate, size) <= 528) line = candidate;
      else {
        if (line) lines.push(line);
        line = '';
        for (const c of word) {
          if (font.widthOfTextAtSize(line + c, size) > 528) {
            lines.push(line);
            line = '';
          }
          line += c;
        }
      }
    }
    if (line) lines.push(line);
    if (y - 15 * lines.length < (heading ? 88 : 58)) next();
    for (const text of lines) {
      if (y < 62) next();
      page.drawText(text, { x: 40, y, size, font, color: heading ? accent : fg });
      y -= 15;
    }
    y -= heading ? 6 : 3;
  }
  const directory = root.querySelector<HTMLElement>('[data-directory]');
  const worksheet = root.querySelector('[data-worksheet]');
  if (worksheet) {
    for (const el of worksheet.querySelectorAll('h3,p')) {
      block(el.textContent || '', el.tagName === 'H3');
    }
  } else if (directory) {
    const [w, h] = directory.dataset.directory!.split(' × ').map((x) => Number(x) * 72);
    const labels = Array.from(directory.querySelectorAll('label'));
    const left = (612 - w) / 2,
      top = h > 550 ? 681 : 648,
      step = (h - 24) / (labels.length / 2);
    const p = pdf.getPage(0);
    p.drawText('Print at actual size (100%) and cut on the outside line. Check every label before use.', {
      x: 40,
      y: top + 10,
      font: plain,
      size: 10,
      color: fg,
    });
    p.drawRectangle({ x: left, y: top - h, width: w, height: h, borderWidth: 0.85, borderColor: fg });
    p.drawText(safe(directory.dataset.title!), {
      x: left + 6,
      y: top - 16,
      size: 11,
      font: bold,
      color: fg,
    });
    p.drawLine({ start: { x: 306, y: top - 24 }, end: { x: 306, y: top - h }, thickness: 0.7, color: fg });
    labels.forEach((l, i) => {
      const x = left + ((i % 2) * w) / 2,
        t = top - 24 - Math.floor(i / 2) * step;
      const entry = safe(l.querySelector('input')!.value) || 'Unverified';
      const size = Math.min(10, step * 0.7, (w / 2 - 24) / plain.widthOfTextAtSize(entry, 1));
      const base = t - (step + size * 0.7) / 2;
      p.drawLine({ start: { x, y: t }, end: { x: x + w / 2, y: t }, thickness: 0.4, color: fg });
      p.drawText(l.querySelector('span')!.textContent!, {
        font: bold,
        size: Math.min(9, step * 0.7),
        x: x + 4,
        y: base,
        color: fg,
      });
      p.drawText(entry, { x: x + 20, y: base, font: plain, size, color: fg });
    });
    if (h <= 550) {
      y = top - h - 24;
      block(
        'Verify circuit numbers and labels on site. Use a larger insert for long labels. Blank entries are unverified.',
      );
    }
  } else {
    const result = root.querySelector<HTMLElement>('[data-result]')!;
    const svg = root.querySelector<SVGSVGElement>('svg[data-drawing]');
    if (svg) {
      const png = await pdf.embedPng(await raster(svg, ink, paper, blue));
      const height = (png.height * 530) / png.width;
      pdf.getPage(0).drawImage(png, { x: 41, y: y - height, width: 530, height });
      y -= height + 18;
    }
    const nodes = result.querySelectorAll<HTMLElement>('h2,h3,p,strong,li,dl>div,tr,a,details');
    for (const el of nodes) {
      if (el.parentElement?.closest('tr,li,p,dd,h2,h3,details')) continue;
      if (el.tagName === 'DETAILS' && slug === 'interval-data-analyzer') {
        // A closed details element has no rendered innerText for the individual cells.
        block(el.querySelector('summary')?.textContent || 'Hourly values', true);
        const peaks = Array.from(el.querySelectorAll('dl > div'), (row) =>
          Array.from(row.children, (cell) => cell.textContent).join('   /   '),
        );
        for (let i = 0; i < peaks.length; i += 2) {
          if (y < 70) next();
          for (let j = 0; j < 2 && i + j < peaks.length; j++) {
            pdf
              .getPage(pdf.getPageCount() - 1)
              .drawText(safe(peaks[i + j]), { x: 40 + j * 265, y, size: 10, font: plain, color: fg });
          }
          y -= 17;
        }
        y -= 4;
      } else if (el.tagName === 'TR' || el.tagName === 'DIV') {
        block(
          Array.from(el.children, (c) =>
            ((c as HTMLElement).innerText || c.textContent || '').replace(/\n/g, ' · '),
          ).join('   /   '),
          !!el.querySelector('th'),
        );
      } else if (el.tagName === 'A')
        block(
          el.innerText +
            '  ' +
            (el as HTMLAnchorElement).href.replace(location.origin, 'https://shaffercon.com'),
        );
      else block(el.textContent || '', /^(H2|H3|STRONG)$/.test(el.tagName));
    }
    const fields = svg ? [] : Array.from(root.querySelectorAll<HTMLElement>('[data-field]'));
    if (fields.length) block('Inputs', true);
    fields.forEach((l) => {
      const select = l.querySelector('select');
      const value = select ? select.selectedOptions[0]?.textContent : l.querySelector('input')?.value;
      block((l.querySelector('span')?.textContent || '') + '   /   ' + (value || 'Unspecified'));
    });
    if (slug === 'interval-data-analyzer')
      block('Hourly peaks are grouped by clock hour. Data is limited to intervals present in the file.');
    if (slug === 'ladwp-panel-finder')
      block(
        'UG = underground. OH = overhead. Conversion kits excluded. Verify exact production date, suffix and restrictions in the LADWP data sheet.',
      );
    if (!svg) for (const [label, href] of lookup(slug)?.sources || []) block(label + '  ' + href);
  }
  const bytes = await pdf.save();
  const name = slug === 'los-angeles-electrical-cost-report'
    ? 'shaffer-panel-quote-comparison.pdf'
    : 'shaffer-' + slug + '.pdf';
  return new File([new Uint8Array(bytes)], name, { type: 'application/pdf' });
}

export function downloadPdf(file: File) {
  const handle = URL.createObjectURL(file);
  const anchor = document.createElement('a');
  anchor.href = handle;
  anchor.download = file.name;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(handle), 60000);
}

export async function savePdf(root: HTMLElement, title: string, slug: string, link: string) {
  downloadPdf(await createPdf(root, title, slug, link));
}
