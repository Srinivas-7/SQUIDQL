import { ROW, type Link, type Send, type Shape, type Step, type Visual } from '../../data/core/visual.ts';

/**
 * Turns the flat 640 x 340 scenes into isometric ones. Going right on the flat canvas goes
 * right and up on the floor; going down goes right and down. Each group of steps that shares
 * a picture gets one camera, chosen so blocks and labels keep clear of each other.
 */
export type P = [number, number];
export interface Area { x: number; y: number; w: number; h: number }

const C = Math.cos(Math.PI / 6);
const S = 0.5;
/** Moves on the floor (dx, dy) and up (z), in screen units. */
export const off = (dx: number, dy: number, z = 0): P => [(dx + dy) * C, (dy - dx) * S - z];

export interface Block { at: P; w: number; d: number; h: number }
export interface Faces { top: P[]; left: P[]; right: P[]; outline: P[] }

export function facesOf({ at, w, d, h }: Block): Faces {
  const p = (dx: number, dy: number, z: number): P => { const o = off(dx, dy, z); return [at[0] + o[0], at[1] + o[1]]; };
  const a = [-w / 2, -d / 2] as const;
  const b = [w / 2, -d / 2] as const;
  const c = [w / 2, d / 2] as const;
  const e = [-w / 2, d / 2] as const;
  return {
    top: [p(...a, h), p(...b, h), p(...c, h), p(...e, h)],
    left: [p(...a, h), p(...e, h), p(...e, 0), p(...a, 0)],
    right: [p(...e, h), p(...c, h), p(...c, 0), p(...e, 0)],
    outline: [p(...a, 0), p(...a, h), p(...b, h), p(...c, h), p(...c, 0), p(...e, 0)],
  };
}

export interface Label { lines: string[]; sub: string[]; area: Area; pill: boolean; anchor: 'middle' | 'end' }
export type Model = 'cube' | 'slab' | 'cylinder' | 'laptop' | 'phone' | 'person' | 'people';

/** One item, ready to draw. All positions are relative to `at`. */
export interface Item {
  id: string;
  shape: Shape;
  at: P;
  model?: Model;
  /** Main block of a box, or the platform under a laptop or person. */
  block?: Block;
  /** Cells, parts of a timeline, or a meter with its fill. */
  parts?: (Block & { text: string; tone: string })[];
  ticks?: { at: P; text: string }[];
  /** A flat card for tables and stacks. */
  card?: Area;
  label?: Label;
  pill?: Label;
}

export interface Line { id: string; a: P; b: P; tone: string; label?: Label; at: P; arrow: boolean; dashed: boolean }
export interface Ball { a: P; b: P; tone: string; text: string; slot: number }
export interface Scene { items: Item[]; lines: Line[]; guides: { a: P; b: P }[]; balls: Ball[]; view: Area; scene: number }

const LABEL = 7.6;
const SUB = 6.5;

const wide = (lines: string[], unit: number) => Math.max(0, ...lines.map((l) => l.length * unit));

/** Breaks text into short lines, aiming for a width that suits a cube. */
function wrap(text: string, aim: number): string[] {
  const longest = Math.max(aim, ...text.split(' ').map((w) => w.length));
  const lines: string[] = [];
  for (const word of text.split(' ')) {
    const last = lines[lines.length - 1];
    if (last !== undefined && last.length + word.length + 1 <= longest) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

function makeLabel(lines: string[], sub: string[], x: number, y: number, pill: boolean, anchor: Label['anchor'] = 'middle'): Label {
  const w = Math.max(wide(lines, LABEL), wide(sub, SUB)) + (pill ? 22 : 2);
  const h = lines.length * 17 + sub.length * 15 + (pill ? 9 : 0);
  return { lines, sub, pill, anchor, area: { x: anchor === 'end' ? x - w : x - w / 2, y: y - h / 2, w, h } };
}

interface Camera { iso: boolean; sx: number; sy: number }
const project = (cam: Camera, x: number, y: number): P => (cam.iso ? off(x * cam.sx, y * cam.sy) : [x * cam.sx, y * cam.sy]);

const MODELS: Record<string, Model> = { user: 'person', users: 'people', laptop: 'laptop', phone: 'phone', db: 'cylinder' };

function makeItem(s: Shape, cam: Camera, below: Set<string>, others: Item[]): Item {
  const at = project(cam, s.x + s.w / 2, s.y + s.h / 2);
  const base = { id: s.id, shape: s, at };

  if (s.kind === 'text') return { ...base, label: makeLabel(wrap(s.label, 34), [], 0, 0, false) };

  if (s.kind === 'zone') {
    /* The platform grows to hold the blocks that stand on it. */
    const inside = others.filter((o) => o.shape.x >= s.x - 1 && o.shape.y >= s.y - 1 && o.shape.x + o.shape.w <= s.x + s.w + 1 && o.shape.y + o.shape.h <= s.y + s.h + 1);
    let [x0, y0, x1, y1] = [s.x * cam.sx, s.y * cam.sy, (s.x + s.w) * cam.sx, (s.y + s.h) * cam.sy];
    if (inside.length) [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
    for (const o of inside) {
      const w = o.block?.w ?? o.shape.w;
      const d = o.block?.d ?? o.shape.h;
      const cx = (o.shape.x + o.shape.w / 2) * cam.sx;
      const cy = (o.shape.y + o.shape.h / 2) * cam.sy;
      x0 = Math.min(x0, cx - w / 2 - 16); x1 = Math.max(x1, cx + w / 2 + 16);
      y0 = Math.min(y0, cy - d / 2 - 16); y1 = Math.max(y1, cy + d / 2 + 16);
    }
    const middle = off((x0 + x1) / 2, (y0 + y1) / 2);
    const block = { at: [0, 0] as P, w: Math.max(x1 - x0, 110), d: Math.max(y1 - y0, 110), h: 10 };
    const corner = off(-block.w / 2, block.d / 2);
    return { ...base, at: middle, block, pill: s.label ? makeLabel([s.label], [], corner[0], corner[1] + 18, true) : undefined };
  }

  if (s.kind === 'table' || (s.kind === 'cells' && s.down)) {
    const card = { x: -s.w / 2, y: -s.h / 2, w: s.w, h: s.h };
    return { ...base, card, label: s.label ? makeLabel([s.label.replaceAll('~', ' ')], [], -s.w / 2 + (s.label.length * LABEL + 2) / 2, -s.h / 2 - 18, false) : undefined };
  }

  /* Rows of blocks along the floor. The title sits beside the left end. */
  const rowTitle = (d: number, h: number) => {
    const start = off(-s.w / 2, -d / 2, h);
    return 'label' in s && s.label ? makeLabel(wrap(s.label.replaceAll('~', ' '), 18), [], start[0] - 8, start[1] + h / 2, false, 'end') : undefined;
  };
  if (s.kind === 'cells') {
    const w = s.w / s.cells.length;
    return {
      ...base,
      label: rowTitle(s.h, 16),
      parts: s.cells.map((c, n) => ({ at: off(n * w + w / 2 - s.w / 2, 0), w, d: s.h, h: 16, text: c.text, tone: c.tone })),
    };
  }
  if (s.kind === 'gantt') {
    return {
      ...base,
      label: rowTitle(36, 18),
      parts: s.cells.map((c) => ({ at: off(((c.from + c.to) / 2) * s.unit - s.w / 2, 0), w: (c.to - c.from) * s.unit, d: 36, h: 18, text: c.text, tone: c.tone })),
      ticks: [0, ...s.cells.map((c) => c.to)].map((t) => { const p = off(t * s.unit - s.w / 2, 18); return { at: [p[0] + 5, p[1] + 11] as P, text: String(t) }; }),
    };
  }
  if (s.kind === 'bar') {
    const fill = Math.max((s.w * s.percent) / 100, 6);
    return {
      ...base,
      label: rowTitle(26, 20),
      parts: [
        ...(s.percent < 100 ? [{ at: off(fill / 2, 0), w: s.w - fill, d: 26, h: 6, text: '', tone: 'dim' }] : []),
        { at: off(fill / 2 - s.w / 2, 0), w: fill, d: 26, h: 20, text: '', tone: s.tone },
      ],
    };
  }

  if (s.kind !== 'box') return base;

  const sub = s.sub ? wrap(s.sub, 26) : [];
  if (s.w >= 200) {
    const block = { at: [0, 0] as P, w: cam.iso ? s.w * cam.sx : s.w, d: Math.max(s.h, 56), h: 22 };
    const lines = wrap(s.label, 16);
    return { ...base, model: 'slab', block, label: { ...makeLabel(lines, sub, 0, -22, false) } };
  }
  const model = MODELS[s.icon ?? ''] ?? 'cube';
  if (model === 'cube' || model === 'cylinder') {
    const lines = wrap(s.label, 9);
    const size = Math.min(Math.max((wide(lines, LABEL) + 12) / (2 * C), 62), 104);
    const h = 44 + Math.max(0, lines.length - (s.icon ? 1 : 2)) * 14;
    const block = { at: [0, 0] as P, w: size, d: size, h };
    const y = -h / 2 + (s.icon && model === 'cube' ? 12 : model === 'cylinder' ? 9 : 0);
    const label = makeLabel(lines, [], 0, y, false);
    const lift = model === 'cylinder' ? size * 0.39 : size / 2;
    const pillY = below.has(s.id) ? size / 2 + 8 + sub.length * 9 : -h - lift - 8 - sub.length * 9;
    return { ...base, model, block, label, pill: sub.length ? makeLabel([], sub, 0, pillY, true) : undefined };
  }
  const size = 78;
  const lines = [s.label];
  const half = (lines.length * 17 + sub.length * 15 + 9) / 2;
  return { ...base, model, block: { at: [0, 0], w: size, d: size, h: 9 }, pill: makeLabel(lines, sub, 0, below.has(s.id) ? -size / 2 - 50 - half : size / 2 + 6 + half, true) };
}

/* ---- Outlines, used for link ends and for finding collisions ---- */
const rect = (a: Area): P[] => [[a.x, a.y], [a.x + a.w, a.y], [a.x + a.w, a.y + a.h], [a.x, a.y + a.h]];
const move = (points: P[], by: P): P[] => points.map(([x, y]) => [x + by[0], y + by[1]]);
const STANDING: Partial<Record<Model, number>> = { person: 72, people: 72, laptop: 52, phone: 60 };

function outlineOf(item: Item, part?: number): P[] {
  if (item.card) {
    const { card, shape } = item;
    if (part === undefined) return move(rect(card), item.at);
    const h = shape.kind === 'table' ? ROW : card.h / (shape.kind === 'cells' ? shape.cells.length : 1);
    return move(rect({ x: card.x, y: card.y + part * h, w: card.w, h }), item.at);
  }
  if (item.parts) {
    const some = part === undefined ? undefined : item.parts[part];
    if (some) return move(facesOf(some).outline, item.at);
    return move(facesOf({ at: [0, 0], w: item.shape.w, d: item.parts[0].d, h: item.parts[0].h }).outline, item.at);
  }
  if (item.block) return move(facesOf(item.block).outline, item.at);
  return move(rect(item.label!.area), item.at);
}

const centre = (points: P[]): P => {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
};

/** Where the line from inside a convex outline towards `to` leaves it, plus a small gap. */
function exit(points: P[], from: P, to: P): P {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const length = Math.hypot(dx, dy) || 1;
  let best = 0;
  points.forEach((p, n) => {
    const q = points[(n + 1) % points.length];
    const [ex, ey] = [q[0] - p[0], q[1] - p[1]];
    const den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-9) return;
    const t = ((p[0] - from[0]) * ey - (p[1] - from[1]) * ex) / den;
    const u = ((p[0] - from[0]) * dy - (p[1] - from[1]) * dx) / den;
    if (t > best && u >= -1e-6 && u <= 1 + 1e-6) best = t;
  });
  const t = Math.min(best + 5 / length, 0.5 + best / 2);
  return [from[0] + dx * t, from[1] + dy * t];
}

function between(items: Item[], from: string, to: string): { a: P; b: P } {
  const find = (ref: string) => {
    const [id, part] = ref.split('.');
    return outlineOf(items.find((i) => i.id === id)!, part === undefined ? undefined : Number(part));
  };
  const [pa, pb] = [find(from), find(to)];
  const [ca, cb] = [centre(pa), centre(pb)];
  return { a: exit(pa, ca, cb), b: exit(pb, cb, ca) };
}

/** How far two convex outlines go into each other; 0 when they are apart. */
function depth(a: P[], b: P[]): number {
  let least = Infinity;
  for (const shape of [a, b]) {
    for (let n = 0; n < shape.length; n++) {
      const [p, q] = [shape[n], shape[(n + 1) % shape.length]];
      const length = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (length < 1e-6) continue;
      const [nx, ny] = [(q[1] - p[1]) / length, -(q[0] - p[0]) / length];
      let [a0, a1, b0, b1] = [Infinity, -Infinity, Infinity, -Infinity];
      for (const [x, y] of a) { const d = x * nx + y * ny; a0 = Math.min(a0, d); a1 = Math.max(a1, d); }
      for (const [x, y] of b) { const d = x * nx + y * ny; b0 = Math.min(b0, d); b1 = Math.max(b1, d); }
      const over = Math.min(a1, b1) - Math.max(a0, b0);
      if (over <= 0) return 0;
      least = Math.min(least, over);
    }
  }
  return least;
}

/* ---- Building and judging one step ---- */
interface Built { items: Item[]; lines: Line[] }

function build(step: Step, cam: Camera, below: Set<string>): Built {
  const solid = step.shapes.filter((s) => s.kind !== 'zone').map((s) => makeItem(s, cam, below, []));
  const zones = step.shapes.filter((s) => s.kind === 'zone').map((s) => makeItem(s, cam, below, solid));
  const items = [...zones, ...solid.sort((a, b) => a.at[1] - b.at[1])];
  const lines = step.links.map((l: Link): Line => {
    const { a, b } = between(items, l.from, l.to);
    return { id: l.id, a, b, tone: l.tone, arrow: l.arrow, dashed: l.dashed, at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], label: l.label ? makeLabel([], [l.label], 0, 0, true) : undefined };
  });
  return { items, lines };
}

export interface Clash { a: string; b: string; by: number }

function clashes({ items, lines }: Built): Clash[] {
  const found: Clash[] = [];
  const add = (a: string, b: string, by: number) => { if (by > 1.5) found.push({ a, b, by }); };
  const all = items.map((i) => {
    const labels = [i.label, i.pill].filter((l) => l !== undefined).map((l) => move(rect(l.area), i.at));
    if (i.card) labels.push(outlineOf(i));
    const body = i.card || !(i.block || i.parts) || i.shape.kind === 'zone' ? undefined : outlineOf(i);
    const tall = i.model && STANDING[i.model];
    if (tall) labels.push(move(rect({ x: -20, y: -tall, w: 40, h: tall }), i.at));
    const floor = i.block ?? (i.parts ? { at: [0, 0] as P, w: i.shape.w, d: i.parts[0].d, h: 0 } : undefined);
    return { id: i.id, zone: i.shape.kind === 'zone', labels, body, foot: floor && i.shape.kind !== 'zone' ? move(facesOf({ ...floor, h: 0 }).top, i.at) : undefined };
  });
  all.forEach((a, n) => {
    for (const b of all.slice(n + 1)) {
      if (a.foot && b.foot) add(a.id, b.id, depth(a.foot, b.foot) * 1.5);
      for (const la of a.labels) { for (const lb of b.labels) add(`${a.id}"`, `${b.id}"`, depth(la, lb) * 2); if (b.body) add(`${a.id}"`, b.id, depth(la, b.body)); }
      if (a.body) for (const lb of b.labels) add(a.id, `${b.id}"`, depth(lb, a.body));
    }
  });
  for (const l of lines) {
    if (!l.label) continue;
    const area = move(rect(l.label.area), l.at);
    for (const o of all) for (const lo of o.labels) add(`-${l.id}`, `${o.id}"`, depth(area, lo));
    for (const o of all) if (o.body) add(`-${l.id}`, o.id, depth(area, o.body) * 0.6);
    for (const other of lines) if (other.id > l.id && other.label) add(`-${l.id}`, `-${other.id}`, depth(area, move(rect(other.label.area), other.at)));
  }
  return found;
}

/** How much the standing blocks hide each other. */
function crowding({ items }: Built): number {
  const bodies = items.filter((i) => i.model).map((i) => outlineOf(i));
  let sum = 0;
  bodies.forEach((a, n) => { for (const b of bodies.slice(n + 1)) sum += depth(a, b); });
  return sum;
}

function boundsOf(built: Built[]): Area {
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  const grow = (points: P[]) => { for (const [x, y] of points) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } };
  for (const { items, lines } of built) {
    for (const i of items) {
      grow(outlineOf(i));
      for (const l of [i.label, i.pill]) if (l) grow(move(rect(l.area), i.at));
      for (const t of i.ticks ?? []) grow(move([[t.at[0], t.at[1] + 6]], i.at));
      const tall = i.model && STANDING[i.model];
      if (tall) grow([[i.at[0], i.at[1] - tall]]);
    }
    for (const l of lines) grow([l.a, l.b]);
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

const CAMERAS: Camera[] = [];
for (const sx of [0.7, 0.85, 1, 1.2, 1.45, 1.8]) for (const sy of [0.8, 1, 1.25, 1.55, 1.9, 2.4]) CAMERAS.push({ iso: true, sx, sy });
for (const sx of [0.9, 1, 1.2, 1.5]) for (const sy of [1, 1.3, 1.7, 2.2]) CAMERAS.push({ iso: false, sx, sy });

/** Steps that share a picture, as [first, last + 1]. */
function groups(steps: Step[]): [number, number][] {
  const out: [number, number][] = [];
  steps.forEach((step, n) => {
    const before = steps[n - 1]?.shapes;
    const same = before?.some((b) => step.shapes.some((s) => s.id === b.id && s.kind === b.kind && s.x === b.x && s.y === b.y));
    if (same) out[out.length - 1][1] = n + 1;
    else out.push([n, n + 1]);
  });
  return out;
}

export function layout(visual: Visual): { scenes: Scene[]; clashes: Clash[][] } {
  const scenes: Scene[] = [];
  const left: Clash[][] = [];
  groups(visual.steps).forEach(([from, to], group) => {
    const steps = visual.steps.slice(from, to);
    const blocks = steps.some((s) => s.shapes.some((x) => x.kind === 'box' || x.kind === 'zone' || (x.kind === 'cells' && !x.down)));
    const zones = steps.some((s) => s.shapes.some((x) => x.kind === 'zone'));
    const judge = (cam: Camera, below: Set<string>) => {
      const built = steps.map((s) => build(s, cam, below));
      const area = boundsOf(built);
      const size = Math.max(area.w / 900, area.h / 480, 0.75);
      const hits = built.map(clashes);
      const cost = hits.flat().reduce((sum, c) => sum + 8 + c.by, 0) / steps.length + (built.reduce((sum, b) => sum + crowding(b), 0) / steps.length) * 0.5 + size * size * 60 + (cam.iso ? 0 : blocks ? 25 : 0);
      return { cost, built, area, hits, cam, below };
    };
    const none = new Set<string>();
    let best = CAMERAS.filter((c) => c.iso || !zones).map((c) => judge(c, none)).reduce((a, b) => (b.cost < a.cost ? b : a));
    /* Labels that still collide may go to the other side of their block. */
    for (const id of new Set(best.hits.flat().flatMap((c) => [c.a, c.b]).map((s) => s.replace(/["-]/g, '')))) {
      const next = judge(best.cam, new Set([...best.below, id]));
      if (next.cost < best.cost) best = next;
    }
    /* A roomy, steady frame for the whole group. */
    const w = Math.max(best.area.w + 60, 620);
    const h = Math.max(best.area.h + 50, 330);
    const view = { x: best.area.x + best.area.w / 2 - w / 2, y: best.area.y + best.area.h / 2 - h / 2, w, h };
    best.built.forEach(({ items, lines }, n) => {
      const { sends, links } = steps[n];
      const joins = (x: Link | Send, y: Send) => (x.from === y.from && x.to === y.to) || (x.from === y.to && x.to === y.from);
      scenes.push({
        items, lines, view, scene: group,
        balls: sends.map((s) => ({ ...between(items, s.from, s.to), tone: s.tone, text: s.label, slot: s.slot })),
        guides: sends.filter((s, k) => !links.some((l) => joins(l, s)) && sends.findIndex((o) => joins(o, s)) === k).map((s) => between(items, s.from, s.to)),
      });
      left.push(best.hits[n]);
    });
  });
  return { scenes, clashes: left };
}
