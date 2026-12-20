import { useEffect, useState, type MouseEvent } from 'react';
import Link from 'next/link';
import plans from './layouts.json';
import { useFields, Fields, Rows, Note, Stat, fmt } from './Fields';
import s from './tools.module.css';

export function Directory() {
  const { v, n, word, pick } = useFields({
    title: 'Main panel',
    size: '4 × 5',
    slots: '24',
    order: 'Odd / even',
  });
  const [labels, change] = useState<string[]>([]);
  const half = n('slots') / 2;
  function slot(number: number) {
    return (
      <label key={number}>
        <span>{number}</span>
        <input
          value={labels[number] || ''}
          aria-label={'Circuit ' + number}
          placeholder="Unverified"
          maxLength={32}
          autoComplete="off"
          onChange={(e) => {
            const copy = labels.slice();
            copy[number] = e.target.value;
            change(copy);
          }}
        />
      </label>
    );
  }
  return (
    <div className={s.reference}>
      <Fields>
        {word('title', 'Panel label', 32)}
        {pick('slots', 'Positions', ['12', '16', '18', '20', '24', '30', '32', '36', '40', '42'])}
        {pick('size', 'PDF insert size (inches)', ['4 × 5', '4.5 × 6.5', '5.5 × 8.5'])}
        {pick('order', 'Numbering', ['Odd / even', 'Down each side'])}
      </Fields>
      <p>
        Match the panel’s existing numbering. Leave unknown circuits blank. The PDF marks them Unverified.
        Only the displayed positions are exported. Print the downloaded PDF at actual size and trim along
        the border.
      </p>
      <div className={s.directory} data-directory={v.size} data-title={v.title || 'Circuit directory'}>
        <h2>{v.title || 'Circuit directory'}</h2>
        <div>
          {Array.from({ length: half }, (_, i) =>
            v.order === 'Odd / even'
              ? [slot(i * 2 + 1), slot(i * 2 + 2)]
              : [slot(i + 1), slot(i + half + 1)],
          )}
        </div>
      </div>
      <Note>
        Do not work inside a panel to complete this sheet. Verify every entry and check the printed size and
        legibility before use.
      </Note>
    </div>
  );
}

export function Diagram() {
  const { v, n, word, pick } = useFields({
    volts: '120/240 V · 1 phase',
    meter: 'M1',
    main: '200 A',
    panel: 'MSP',
    bus: '225 A',
    source: 'Existing',
    count: '2',
    a: 'Garage panel',
    b: 'EV charger',
    c: 'House loads',
    d: 'Spare',
    ra: 'Verify',
    rb: 'Verify',
    rc: 'Verify',
    rd: 'Verify',
    sa: 'Existing',
    sb: 'New',
    sc: 'Existing',
    sd: 'New',
  });
  const rows = ['a', 'b', 'c', 'd'].slice(0, n('count'));
  const states = ['Existing', 'New', 'Verify'];
  const center = 300;
  return (
    <div className={s.drawing}>
      <div className={s.editor}>
        <h2>Service chain</h2>
        <Fields>
          {pick('volts', 'Supply', [
            '120/240 V · 1 phase',
            '120/208 V · 3 phase',
            '277/480 V · 3 phase',
            'Verify',
          ])}
          {word('meter', 'Meter tag', 15)}
          {word('main', 'Main disconnect', 14)}
          {word('panel', 'Panel ID', 14)}
          {word('bus', 'Bus rating', 14)}
          {pick('source', 'Service status', states)}
        </Fields>
        {pick('count', 'Outgoing circuits', ['1', '2', '3', '4'])}
        {rows.map((id, i) => (
          <fieldset key={id}>
            <legend>Branch {i + 1}</legend>
            {word(id, 'Destination', 16)}
            <Fields>
              {word('r' + id, 'Breaker / poles', 14)}
              {pick('s' + id, 'Status', states)}
            </Fields>
          </fieldset>
        ))}
      </div>
      <div className={s.sheet} data-result>
        <svg
          data-drawing="line"
          className={s.paper}
          viewBox="0 0 600 480"
          role="img"
          aria-label="Concept single-line from utility to meter, disconnect and branch loads"
        >
          <g stroke="currentColor" fill="none" strokeWidth="2.5">
            <path d="M300 54V90M300 144V180L316 210M300 210V275M24 275H576" />
            <circle cx={center} cy={117} r={27} />
            <circle cx="300" cy="180" r="3" />
            <circle cx="300" cy="210" r="3" />
            <path strokeWidth={7} d="M24 275H576" />
          </g>
          <g fill="currentColor" fontFamily="Arial,sans-serif" fontSize="17" textAnchor="middle">
            <text x={center} y={24} fontWeight="bold">
              UTILITY
            </text>
            <text x={center} y={46}>
              {v.volts}
            </text>
            <text x={center} y={124} fontSize={22}>
              M
            </text>
            <text x="340" y="122" textAnchor="start">
              {v.meter || 'Verify meter'}
            </text>
            <text x="279" y="200" textAnchor="end">
              MAIN · {v.main || 'Verify'}
            </text>
            <text x="28" y="260" textAnchor="start">
              {v.panel || 'Panel'} · {v.bus || 'Verify bus'}
            </text>
            <text x="575" y="260" textAnchor="end">
              {v.source}
            </text>
            {rows.map((id, i) => (
              <g key={id} transform={'translate(' + ((i + 0.5) * 600) / rows.length + ' 275)'}>
                <path
                  d="M0 0V24L14 48M0 48V76"
                  stroke={v['s' + id] === 'New' ? 'var(--primary)' : 'currentColor'}
                  strokeWidth="2.5"
                  fill="none"
                />
                <rect x="-70" width="140" y={76} height={85} rx={4} fill="none" stroke="currentColor" />
                <text
                  fontSize={14}
                  x={0}
                  y={98}
                  textLength={v[id].length > 12 ? 124 : undefined}
                  lengthAdjust="spacingAndGlyphs"
                >
                  {v[id] || 'Verify'}
                </text>
                <text x={0} y={123} fontSize={14}>
                  {v['r' + id] || 'Verify'}
                </text>
                <text fontWeight="bold" x={0} y={145} fontSize={13}>
                  {v['s' + id]}
                </text>
              </g>
            ))}
            <text x={center} y="463" fontSize={13}>
              CONCEPT ONLY / VERIFY ALL RATINGS
            </text>
          </g>
        </svg>
        <Note>
          Illustrative existing and proposed loads. Use equipment tags. Omit account and meter numbers.
          Connections are schematic. This drawing omits wiring, protective device coordination and grounding
          details.
        </Note>
      </div>
    </div>
  );
}

type Mark = { type: string; x: number; y: number };
const items = ['Panel', 'Meter', 'Charger', 'Transformer', 'Junction', 'Route point'];
const example: Mark[] = [
  { type: 'Meter', x: 60, y: 140 },
  { type: 'Panel', x: 140, y: 140 },
  { type: 'Charger', x: 460, y: 280 },
  { type: 'Route point', x: 140, y: 140 },
  { type: 'Route point', x: 460, y: 140 },
  { type: 'Route point', x: 460, y: 280 },
];
function siteImage(file: File) {
  return new Promise<string>((resolve, reject) => {
    if (!/^image\/(png|jpeg)$/.test(file.type) || file.size > 8 * 1024 * 1024) {
      reject();
      return;
    }
    const image = new Image();
    const u = URL.createObjectURL(file);
    image.onload = () => {
      URL.revokeObjectURL(u);
      try {
        if (image.width * image.height > 32000000) throw Error();
        const canvas = document.createElement('canvas');
        canvas.width = 1500;
        canvas.height = 1000;
        const factor = Math.min(1500 / image.width, 1000 / image.height);
        const w = image.width * factor,
          h = image.height * factor;
        canvas.getContext('2d')!.drawImage(image, (1500 - w) / 2, (1000 - h) / 2, w, h);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        reject();
      }
    };
    image.onerror = () => {
      URL.revokeObjectURL(u);
      reject();
    };
    image.src = u;
  });
}

export function Sketch() {
  const { v, n, word, pick, field, put } = useFields({
    title: 'Garage to parking',
    width: '150',
    mode: 'Charger',
    x: '300',
    y: '200',
  });
  const [marks, set] = useState<Mark[]>(example);
  const [image, setImage] = useState(''),
    [warning, warn] = useState(''),
    [loading, wait] = useState(false);
  useEffect(() => {
    // Only the four published examples can supply a background. Never use a user URL.
    const plan = plans.find((p) => p.key === new URLSearchParams(window.location.search).get('layout'));
    if (!plan) return;
    const first = plan.route[0],
      last = plan.route[plan.route.length - 1];
    set([
      { type: 'Panel', x: first[0], y: first[1] },
      { type: 'Charger', x: last[0], y: last[1] },
      ...plan.route.map(([x, y]) => ({ type: 'Route point', x, y })),
    ]);
    put('title', plan.title);
    put('width', '40');
    let active = true;
    wait(true);
    fetch('/resources/ev-layouts/' + plan.key + '-base.png')
      .then((r) => {
        if (!r.ok) throw Error();
        return r.blob();
      })
      .then((blob) => siteImage(new File([blob], plan.key + '.png', { type: 'image/png' })))
      .then((data) => {
        if (active) setImage(data);
      })
      .catch(() => {
        if (active) warn('Could not load the sample background. The example route is still editable.');
      })
      .finally(() => {
        if (active) wait(false);
      });
    return () => {
      active = false;
    };
  }, []);
  const points = marks.filter((m) => m.type === 'Route point');
  const route = points.reduce(
    (len, q, i) => (i ? len + Math.hypot(q.x - points[i - 1].x, q.y - points[i - 1].y) : len),
    0,
  );
  const devices = marks.filter((m) => m.type !== 'Route point');
  function add(x: number, y: number) {
    if (!Number.isInteger(x) || !Number.isInteger(y)) return;
    if (!Number.isFinite(x + y) || x < 0 || x > 600 || y < 0 || y > 400 || marks.length >= 100) return;
    set([...marks, { x, y, type: v.mode }]);
  }
  function click(e: MouseEvent<SVGSVGElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    add(
      Math.round(((e.clientX - r.left) * 60) / r.width) * 10,
      Math.round(((e.clientY - r.top) * 40) / r.height) * 10,
    );
  }
  return (
    <div className={s.drawing}>
      <div className={s.editor}>
        <h2>Draw a concept</h2>
        <p>
          Clear the example, choose a symbol and tap the grid to place it. Use Route point at the start,
          every bend and the end of one run.
        </p>
        <p>
          <Link href="/industry-insights/ev-charger-installation-guide/" prefetch={false}>
            Choose from four parking layouts
          </Link>
        </p>
        {word('title', 'Sketch name', 40)}
        <label>
          <span>Optional site image · JPG or PNG</span>
          <input
            type="file"
            accept="image/jpeg,image/png"
            disabled={loading}
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (!file) return;
              wait(true);
              warn('');
              try {
                const data = await siteImage(file);
                setImage(data);
                set([]);
              } catch {
                warn('Use a JPG or PNG under 8 MB and 32 megapixels.');
              } finally {
                wait(false);
              }
            }}
          />
          <small>
            Choosing an image replaces the current drawing. Use a plan you can share. It is included in your
            PDF.
          </small>
        </label>
        {warning && <p role="alert">{warning}</p>}
        {loading && <p data-block>Preparing image…</p>}
        {image && <button onClick={() => setImage('')}>Remove image</button>}
        {field(
          'width',
          'Width of entire grid (ft)',
          1,
          50000,
          'any',
          'Set from a known distance. The image fits inside the grid and may have margins. Each large square spans one fifteenth of the width.',
        )}
        <details>
          <summary>Place by coordinates</summary>
          <Fields>
            {field('x', 'X from left (0–600)', 0, 600, 1)}
            {field('y', 'Y from top (0–400)', 0, 400, 1)}
          </Fields>
          <button type="button" onClick={() => add(n('x'), n('y'))}>
            Add at X and Y
          </button>
        </details>
      </div>
      <div className={s.sheet}>
        <div className={s.controls}>
          {pick('mode', 'Place', items)}
          <button type="button" disabled={!marks.length} onClick={() => set(marks.slice(0, -1))}>
            Undo
          </button>
          <button type="button" disabled={!marks.length} onClick={() => set([])}>
            Clear
          </button>
        </div>
        <div data-result>
          <h2>{v.title || 'Site sketch'}</h2>
          <svg
            data-drawing="plan"
            className={s.paper}
            viewBox="0 0 600 400"
            onClick={click}
            role="img"
            aria-label="Editable site grid. Use coordinate controls as an alternative to tapping."
          >
            <defs>
              <pattern id="grid" width={40} height={40} patternUnits="userSpaceOnUse">
                <path
                  d="M0 0H40V40H0Z"
                  stroke="currentColor"
                  strokeOpacity=".18"
                  fill="none"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            {image && <image href={image} x={0} y={0} width={600} height={400} opacity=".65" />}
            <rect width="600" height="400" fill="url(#grid)" />
            <polyline
              points={points.map((p) => p.x + ',' + p.y).join(' ')}
              fill="none"
              stroke="var(--primary)"
              strokeWidth="5"
            />
            {points.map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r="6" fill="var(--primary)" />
            ))}
            {devices.map((m, i) => (
              <g key={i} transform={'translate(' + m.x + ' ' + m.y + ')'}>
                <rect
                  x="-13"
                  y="-13"
                  width="26"
                  height="26"
                  rx="5"
                  stroke="var(--background)"
                  fill="currentColor"
                />
                <text
                  fontFamily="Arial,sans-serif"
                  fontWeight="bold"
                  fontSize="13"
                  x={0}
                  y={5}
                  textAnchor="middle"
                  fill="var(--background)"
                >
                  {i + 1}
                </text>
              </g>
            ))}
          </svg>
          <Stat
            label="Route in plan view"
            value={points.length > 1 ? fmt((route * n('width')) / 600) + ' ft' : 'Add two route points'}
            detail={fmt(n('width')) + ' ft wide · ' + fmt(n('width') / 15) + ' ft per large square'}
          />
          <Rows
            rows={[
              ['Equipment markers', devices.length],
              ['Charging locations', devices.filter((d) => d.type === 'Charger').length],
            ]}
          />
          <p>{devices.map((d, i) => i + 1 + ' ' + d.type).join(' · ')}</p>
          {!marks.length && <p data-block>Place equipment or a route to save the sketch.</p>}
          {marks.length === 100 && <p>100 marks reached. Undo or clear to make room.</p>}
          <Note>
            Assumes the entered scale. Verify all measurements in the field. Length excludes vertical runs
            and slack. For discussion only.
          </Note>
        </div>
      </div>
    </div>
  );
}
