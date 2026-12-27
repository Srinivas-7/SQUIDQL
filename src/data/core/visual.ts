/**
 * Step-by-step visuals for the core subject notes. Each *.visual.txt file uses these marks:
 *
 *   # Topic              the topic it belongs to (same title as in the .md file)
 *   > line               what the visual shows
 *   = Step title         starts a step; plain lines under it are the explanation
 *   ! text               the key idea of the step
 *   @ Label: value; ...  numbers shown above the picture
 *
 * Lines that start with a dot draw on a 640 x 340 canvas. The picture carries over to the
 * next step, so a step only writes what changes. Using an id again replaces that item.
 *
 *   .box id x,y WxH tone [@icon] Label | small text
 *   .zone id x,y WxH tone Label                 a dashed area behind other items
 *   .txt id x,y tone text                       centred on x,y
 *   .cells id x,y WxH [Label =] a b:red c       a row of cells; ~ is a space, _ is empty
 *   .col id x,y WxH [Label =] a b:red c         the same, stacked downwards
 *   .table id x,y w,w,w [Label =] a | b // 1 | 2:red   first row is the header
 *   .gantt id x,y unit [Label =] P1:8:blue P2:4:green
 *   .bar id x,y WxH percent tone Label
 *   .link id a>b tone [Label]                   a>b arrow, a-b line, a~b dashed arrow
 *   .send a>b tone Label                        a moving message; .with moves with the one before
 *   .tone tone id id ...     .at id x,y     .del id id ...     .clear
 *
 * Links and messages can point at one cell or row: `mem.2` (counting from 0).
 */
export const TONES = ['gray', 'dim', 'blue', 'green', 'yellow', 'red', 'violet', 'teal'] as const;
export type Tone = (typeof TONES)[number];

export interface Cell { text: string; tone: Tone }
interface Placed { id: string; x: number; y: number; w: number; h: number; tone: Tone }

export type Shape = Placed & (
  | { kind: 'box'; icon?: string; label: string; sub?: string }
  | { kind: 'zone' | 'text'; label: string }
  | { kind: 'bar'; label: string; percent: number }
  | { kind: 'cells'; label?: string; down: boolean; cells: Cell[] }
  | { kind: 'table'; label?: string; widths: number[]; rows: Cell[][] }
  | { kind: 'gantt'; label?: string; unit: number; cells: (Cell & { from: number; to: number })[] }
);

export interface Link { id: string; from: string; to: string; tone: Tone; label: string; arrow: boolean; dashed: boolean }
export interface Send { from: string; to: string; tone: Tone; label: string; slot: number }

export interface Step {
  title: string;
  text: string[];
  key?: string;
  stats: { label: string; value: string }[];
  shapes: Shape[];
  links: Link[];
  sends: Send[];
}

export interface Visual { topic: string; about: string; steps: Step[] }

export const CANVAS = { w: 640, h: 340 };
export const ROW = 26;

export interface Rect { x: number; y: number; w: number; h: number }

/** The area of a shape, or of one cell or row of it (`id.2`). */
export function rectOf(shapes: Shape[], ref: string): Rect | null {
  const [id, part] = ref.split('.');
  const s = shapes.find((shape) => shape.id === id);
  if (!s) return null;
  if (part === undefined) return s;
  const n = Number(part);
  if (s.kind === 'cells' && s.cells[n]) {
    return s.down ? { x: s.x, y: s.y + n * s.h / s.cells.length, w: s.w, h: s.h / s.cells.length }
      : { x: s.x + n * s.w / s.cells.length, y: s.y, w: s.w / s.cells.length, h: s.h };
  }
  if (s.kind === 'table' && s.rows[n]) return { x: s.x, y: s.y + n * ROW, w: s.w, h: ROW };
  return null;
}

/** Where a straight line between the centres of two areas leaves the first one. */
function edge(a: Rect, b: Rect) {
  const cx = a.x + a.w / 2;
  const cy = a.y + a.h / 2;
  const dx = b.x + b.w / 2 - cx;
  const dy = b.y + b.h / 2 - cy;
  const t = Math.min(dx ? (a.w / 2 + 3) / Math.abs(dx) : Infinity, dy ? (a.h / 2 + 3) / Math.abs(dy) : Infinity, 1);
  return { x: cx + dx * t, y: cy + dy * t };
}

export function pathBetween(shapes: Shape[], from: string, to: string) {
  const a = rectOf(shapes, from);
  const b = rectOf(shapes, to);
  return a && b ? { a: edge(a, b), b: edge(b, a) } : null;
}

const isTone = (t: string): t is Tone => (TONES as readonly string[]).includes(t);

function parseCell(raw: string): Cell {
  const cut = raw.lastIndexOf(':');
  const tone = raw.slice(cut + 1).trim();
  const text = (cut >= 0 && isTone(tone) ? raw.slice(0, cut) : raw).trim();
  return { text: text === '_' ? '' : text.replaceAll('~', ' '), tone: cut >= 0 && isTone(tone) ? tone : 'gray' };
}

export function parseVisuals(source: string): Visual[] {
  const visuals: Visual[] = [];
  let step: Step | undefined;

  source.split(/\r?\n/).forEach((line, index) => {
    const fail = (why: string): never => { throw new Error(`Visual line ${index + 1}: ${why}: ${line}`); };
    const visual = visuals[visuals.length - 1];
    if (!line.trim()) return;

    if (line.startsWith('# ')) {
      visuals.push({ topic: line.slice(2).trim(), about: '', steps: [] });
      step = undefined;
      return;
    }
    if (line.startsWith('> ')) { visual.about = line.slice(2); return; }
    if (line.startsWith('= ')) {
      const before: Step | undefined = step;
      step = { title: line.slice(2), text: [], stats: before?.stats ?? [], shapes: [...(before?.shapes ?? [])], links: [...(before?.links ?? [])], sends: [] };
      visual.steps.push(step);
      return;
    }
    if (!step) return fail('nothing can come before the first step');
    const now = step;
    if (line.startsWith('! ')) { now.key = line.slice(2); return; }
    if (line.startsWith('@')) {
      now.stats = line.slice(1).split(';').filter((s) => s.trim()).map((s) => {
        const cut = s.indexOf(':');
        return { label: s.slice(0, cut).trim(), value: s.slice(cut + 1).trim() };
      });
      return;
    }
    if (!line.startsWith('.')) { now.text.push(line); return; }

    /* Drawing */
    const words = line.trim().split(/\s+/);
    const command = words[0];
    const rest = (from: number) => words.slice(from).join(' ');
    const pair = (word: string | undefined, by: string) => {
      const [a, b] = (word ?? '').split(by).map(Number);
      return Number.isFinite(a) && Number.isFinite(b) ? [a, b] : fail('expected two numbers');
    };
    const toneAt = (n: number) => (isTone(words[n]) ? words[n] : fail('unknown tone'));
    /** Splits an optional `Label =` off the start. */
    const labelled = (text: string) => {
      const cut = text.startsWith('= ') ? 0 : text.indexOf(' = ');
      const firstCell = text.indexOf('|');
      return cut >= 0 && (firstCell < 0 || cut < firstCell) ? { label: text.slice(0, cut).trim() || undefined, body: text.slice(cut + 3) } : { label: undefined, body: text };
    };
    const put = (shape: Shape) => {
      const at = now.shapes.findIndex((s) => s.id === shape.id);
      if (at >= 0) now.shapes[at] = shape;
      else now.shapes.push(shape);
    };
    const need = (id: string) => now.shapes.find((s) => s.id === id) ?? fail(`no item called ${id}`);
    const ends = (word: string) => {
      const m = /^([\w.]+)([>~-])([\w.]+)$/.exec(word ?? '');
      if (!m) return fail('expected a>b');
      for (const ref of [m[1], m[3]]) if (!rectOf(now.shapes, ref)) fail(`no item called ${ref}`);
      return { from: m[1], to: m[3], sign: m[2] };
    };

    switch (command) {
      case '.box': case '.zone': {
        const [x, y] = pair(words[2], ',');
        const [w, h] = pair(words[3], 'x');
        const tone = toneAt(4);
        if (command === '.zone') { put({ kind: 'zone', id: words[1], x, y, w, h, tone, label: rest(5) }); break; }
        const icon = words[5]?.startsWith('@') ? words[5].slice(1) : undefined;
        const [label, sub] = rest(icon ? 6 : 5).split('|').map((s) => s.trim());
        put({ kind: 'box', id: words[1], x, y, w, h, tone, icon, label, sub });
        break;
      }
      case '.txt': {
        const [x, y] = pair(words[2], ',');
        put({ kind: 'text', id: words[1], x, y, w: 0, h: 0, tone: toneAt(3), label: rest(4) });
        break;
      }
      case '.cells': case '.col': {
        const [x, y] = pair(words[2], ',');
        const [w, h] = pair(words[3], 'x');
        const { label, body } = labelled(rest(4));
        const cells = body.split(' ').map(parseCell);
        const down = command === '.col';
        put({ kind: 'cells', id: words[1], x, y, w: down ? w : w * cells.length, h: down ? h * cells.length : h, tone: 'gray', label, down, cells });
        break;
      }
      case '.table': {
        const [x, y] = pair(words[2], ',');
        const widths = words[3].split(',').map(Number);
        const { label, body } = labelled(rest(4));
        const rows = body.split('//').map((row) => row.split('|').map(parseCell));
        if (rows.some((r) => r.length !== widths.length)) fail('row and column counts differ');
        put({ kind: 'table', id: words[1], x, y, w: widths.reduce((a, b) => a + b, 0), h: rows.length * ROW, tone: 'gray', label, widths, rows });
        break;
      }
      case '.gantt': {
        const [x, y] = pair(words[2], ',');
        const unit = Number(words[3]);
        const { label, body } = labelled(rest(4));
        let at = 0;
        const cells = body.split(' ').map((part) => {
          const [text, length, tone] = part.split(':');
          if (!isTone(tone) || !(Number(length) > 0)) return fail('expected name:length:tone');
          const from = at;
          at += Number(length);
          return { text: text === '_' ? '' : text, tone, from, to: at };
        });
        put({ kind: 'gantt', id: words[1], x, y, w: at * unit, h: 34, tone: 'gray', label, unit, cells });
        break;
      }
      case '.bar': {
        const [x, y] = pair(words[2], ',');
        const [w, h] = pair(words[3], 'x');
        put({ kind: 'bar', id: words[1], x, y, w, h, percent: Number(words[4]), tone: toneAt(5), label: rest(6) });
        break;
      }
      case '.link': {
        const { from, to, sign } = ends(words[2]);
        const link: Link = { id: words[1], from, to, tone: toneAt(3), label: rest(4), arrow: sign !== '-', dashed: sign === '~' };
        const at = now.links.findIndex((l) => l.id === link.id);
        if (at >= 0) now.links[at] = link;
        else now.links.push(link);
        break;
      }
      case '.send': case '.with': {
        const { from, to } = ends(words[1]);
        const last = now.sends[now.sends.length - 1]?.slot ?? -1;
        now.sends.push({ from, to, tone: toneAt(2), label: rest(3), slot: command === '.send' ? last + 1 : Math.max(last, 0) });
        break;
      }
      case '.tone': {
        const tone = toneAt(1);
        for (const id of words.slice(2)) {
          const link = now.links.findIndex((l) => l.id === id);
          if (link >= 0) now.links[link] = { ...now.links[link], tone };
          else put({ ...need(id), tone });
        }
        break;
      }
      case '.at': {
        const [x, y] = pair(words[2], ',');
        put({ ...need(words[1]), x, y });
        break;
      }
      case '.del': {
        const gone = new Set(words.slice(1));
        for (const id of gone) if (!now.shapes.some((s) => s.id === id) && !now.links.some((l) => l.id === id)) fail(`no item called ${id}`);
        now.shapes = now.shapes.filter((s) => !gone.has(s.id));
        now.links = now.links.filter((l) => !gone.has(l.id) && !gone.has(l.from.split('.')[0]) && !gone.has(l.to.split('.')[0]));
        break;
      }
      case '.clear':
        now.shapes = [];
        now.links = [];
        break;
      default:
        fail('unknown command');
    }
  });
  return visuals;
}
