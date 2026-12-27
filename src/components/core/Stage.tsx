import React, { useEffect, useId, useRef } from 'react';
import {
  Bell, Box, Bug, Check, Clock, Cloud, Cpu, Database, File, Folder, Globe, HardDrive, Key, Laptop, Lock, Mail, MemoryStick,
  Network, Printer, Router, Server, Shield, Smartphone, User, Users, X, type LucideIcon,
} from 'lucide-react';
import { ROW } from '../../data/core/visual';
import { facesOf, off, type Ball, type Block, type Item, type Label, type P, type Scene } from './iso';
import './visual.css';

const ICONS: Record<string, LucideIcon> = {
  bell: Bell, box: Box, bug: Bug, check: Check, clock: Clock, cloud: Cloud, cpu: Cpu, db: Database, disk: HardDrive, file: File,
  folder: Folder, globe: Globe, key: Key, laptop: Laptop, lock: Lock, mail: Mail, memory: MemoryStick, network: Network,
  phone: Smartphone, printer: Printer, router: Router, server: Server, shield: Shield, user: User, users: Users, x: X,
};

const path = (points: P[]) => `M${points.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')}Z`;

/** A closed path with rounded corners. */
function rounded(points: P[], radius: number) {
  const towards = (a: P, b: P): P => {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const t = Math.min(radius / length, 0.5);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  };
  return `${points.map((p, n) => {
    const from = towards(p, points[(n + points.length - 1) % points.length]);
    const to = towards(p, points[(n + 1) % points.length]);
    return `${n ? 'L' : 'M'}${from[0].toFixed(1)} ${from[1].toFixed(1)}Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${to[0].toFixed(1)} ${to[1].toFixed(1)}`;
  }).join('')}Z`;
}

const BlockView: React.FC<{ block: Block; radius?: number }> = ({ block, radius = 9 }) => {
  const id = useId();
  const f = facesOf(block);
  const outline = rounded(f.outline, Math.min(radius, block.d / 3, block.w / 3));
  const shine: P[] = [f.top[0], f.top[3], f.top[2]];
  return (
    <>
      <clipPath id={id}><path d={outline} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <path className="iso-left" d={path(f.left)} />
        <path className="iso-right" d={path(f.right)} />
        <path className="iso-top" d={path(f.top)} />
        <path className="iso-shine" d={`M${shine.map((p) => p.join(' ')).join('L')}`} />
      </g>
      <path className="iso-edge" d={outline} />
    </>
  );
};

const LabelView: React.FC<{ label: Label }> = ({ label }) => {
  const { x, y, w, h } = label.area;
  const top = y + (label.pill ? 4.5 : 0);
  const tx = label.anchor === 'end' ? x + w : x + w / 2;
  return (
    <g className={label.pill ? 'iso-pill' : 'iso-label'} textAnchor={label.anchor}>
      {label.pill && <><rect className="iso-pill-base" x={x} y={y + 3} width={w} height={h} rx={Math.min(h / 2, 14)} /><rect x={x} y={y} width={w} height={h} rx={Math.min(h / 2, 14)} /></>}
      {label.lines.map((t, n) => <text key={n} className="iso-name" x={tx} y={top + 8.5 + n * 17}>{t}</text>)}
      {label.sub.map((t, n) => <text key={`s${n}`} className="iso-sub" x={tx} y={top + label.lines.length * 17 + 7.5 + n * 15}>{t}</text>)}
    </g>
  );
};

const Person: React.FC<{ x: number; y: number; tone?: string }> = ({ x, y, tone }) => (
  <g className={`iso-person ${tone ? `vz-${tone}` : ''}`} style={{ transform: `translate(${x}px, ${y}px) scale(1.35)` }}>
    <path d="M-9 0V-18a9 9 0 0 1 18 0V0a9 4 0 0 1-18 0Z" />
    <circle cx={0} cy={-34} r={7.5} />
  </g>
);

/** Two flat plates: a keyboard lying down and a screen standing at its back. */
const LaptopModel: React.FC = () => {
  const p = (dx: number, dy: number, z: number) => off(dx, dy, z + 9);
  return (
    <g className="iso-device">
      <path className="iso-left" d={path([p(-24, 18, 4), p(24, 18, 4), p(24, 18, 0), p(-24, 18, 0)])} />
      <path className="iso-right" d={path([p(-24, -14, 4), p(-24, 18, 4), p(-24, 18, 0), p(-24, -14, 0)])} />
      <path className="iso-top" d={path([p(-24, -14, 4), p(24, -14, 4), p(24, 18, 4), p(-24, 18, 4)])} />
      {[-6, 0, 6].map((y) => <path key={y} className="iso-keys" d={`M${p(-19, y, 4).join(' ')}L${p(19, y, 4).join(' ')}`} />)}
      <path className="iso-left" d={path([p(-24, -14, 4), p(24, -14, 4), p(24, -18, 38), p(-24, -18, 38)])} />
      <path className="iso-screen" d={path([p(-20, -14, 8), p(20, -14, 8), p(20, -17, 34), p(-20, -17, 34)])} />
    </g>
  );
};

const PhoneModel: React.FC = () => {
  const p = (dx: number, dy: number, z: number) => off(dx, dy, z + 9);
  return (
    <g className="iso-device">
      <path className="iso-right" d={path([p(-13, -4, 0), p(-13, 3, 0), p(-13, 3, 46), p(-13, -4, 46)])} />
      <path className="iso-top" d={path([p(-13, -4, 46), p(13, -4, 46), p(13, 3, 46), p(-13, 3, 46)])} />
      <path className="iso-left" d={path([p(-13, 3, 0), p(13, 3, 0), p(13, 3, 46), p(-13, 3, 46)])} />
      <path className="iso-screen" d={path([p(-10, 3, 6), p(10, 3, 6), p(10, 3, 41), p(-10, 3, 41)])} />
    </g>
  );
};

const Cylinder: React.FC<{ block: Block }> = ({ block: { w, h } }) => {
  const rx = w * 0.72;
  const ry = rx * 0.5;
  return (
    <>
      <path className="iso-left" d={`M${-rx} ${-h}V0A${rx} ${ry} 0 0 0 ${rx} 0V${-h}Z`} />
      <path className="iso-right" d={`M0 ${-h}V${ry}A${rx} ${ry} 0 0 0 ${rx} 0V${-h}Z`} />
      <path className="iso-edge" d={`M${-rx} ${-h}V0A${rx} ${ry} 0 0 0 ${rx} 0V${-h}`} />
      <ellipse className="iso-top iso-rim" cx={0} cy={-h} rx={rx} ry={ry} />
    </>
  );
};

/** A flat card with some thickness, for tables and stacks. */
const Card: React.FC<{ item: Item }> = ({ item: { shape: s, card } }) => {
  const { x, y, w, h } = card!;
  const T = 9;
  const rows = s.kind === 'table' ? s.rows : s.kind === 'cells' ? s.cells.map((c) => [c]) : [];
  const widths = s.kind === 'table' ? s.widths : [w];
  const rh = s.kind === 'table' ? ROW : h / rows.length;
  return (
    <>
      <path className="iso-card-top" d={path([[x, y], [x + T, y - T * 0.6], [x + w + T, y - T * 0.6], [x + w, y]])} />
      <path className="iso-card-side" d={path([[x + w, y], [x + w + T, y - T * 0.6], [x + w + T, y + h - T * 0.6], [x + w, y + h]])} />
      {rows.map((row, r) => row.map((c, n) => {
        const cx = x + widths.slice(0, n).reduce((a, b) => a + b, 0);
        return (
          <g key={`${r}-${n}`} className={`vz-${c.tone}`}>
            <rect className={s.kind === 'table' && r === 0 ? 'vz-cell vz-cell-head' : 'vz-cell'} x={cx} y={y + r * rh} width={widths[n]} height={rh} />
            <text className="vz-mono" x={cx + widths[n] / 2} y={y + r * rh + rh / 2}>{c.text}</text>
          </g>
        );
      }))}
      <rect className="iso-card-edge" x={x} y={y} width={w} height={h} rx={3} />
    </>
  );
};

const ItemView: React.FC<{ item: Item }> = ({ item }) => {
  const { shape: s, block, model, label, pill, parts, ticks } = item;
  if (s.kind === 'zone') return <><g className="iso-floor"><BlockView block={block!} radius={16} /></g>{pill && <LabelView label={pill} />}</>;
  if (item.card) return <><Card item={item} />{label && <LabelView label={label} />}</>;
  if (parts) {
    /* From the back (right end) to the front, so nearer blocks cover farther ones. */
    return (
      <>
        {parts.map((p, n) => ({ p, n })).reverse().map(({ p, n }) => (
          <g key={n} className={`vz-${p.tone}`}><BlockView block={p} radius={5} /></g>
        ))}
        {parts.map((p, n) => p.text && <g key={n} className={`vz-${p.tone}`}><text className="vz-mono iso-cell" x={p.at[0]} y={p.at[1] - p.h}>{p.text}</text></g>)}
        {ticks?.map((t) => <text key={t.text} className="vz-tick" x={t.at[0]} y={t.at[1]}>{t.text}</text>)}
        {label && <LabelView label={label} />}
      </>
    );
  }
  if (s.kind === 'text') return <LabelView label={label!} />;

  const Icon = s.kind === 'box' && s.icon ? ICONS[s.icon] : undefined;
  return (
    <>
      {model === 'cylinder' ? <Cylinder block={block!} /> : <BlockView block={block!} />}
      {model === 'cube' && Icon && <Icon className="iso-icon" size={24} x={-12} y={label!.area.y - 27} aria-hidden="true" />}
      {model === 'person' && <Person x={0} y={-6} />}
      {model === 'people' && <><Person x={-22} y={-8} tone="blue" /><Person x={20} y={-12} tone="yellow" /><Person x={0} y={6} tone="green" /></>}
      {model === 'laptop' && <LaptopModel />}
      {model === 'phone' && <PhoneModel />}
      {label && <LabelView label={label} />}
      {pill && <LabelView label={pill} />}
    </>
  );
};

const SLOT = 1400;
const REST = 900;

/** Balls travel one after another and then repeat. With reduced motion they wait in the middle of their path. */
const Balls: React.FC<{ balls: Ball[]; paused: boolean }> = ({ balls, paused }) => {
  const group = useRef<SVGGElement>(null);

  useEffect(() => {
    if (!group.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const total = (balls[balls.length - 1].slot + 1) * SLOT + REST;
    const running = [...group.current.children].map((node, n) => {
      const { a, b, slot } = balls[n];
      const at = (ms: number) => (slot * SLOT + ms) / total;
      const start = `translate(${a[0]}px, ${a[1]}px)`;
      const end = `translate(${b[0]}px, ${b[1]}px)`;
      return node.animate([
        { offset: 0, opacity: 0, transform: start },
        { offset: at(0), opacity: 0, transform: start },
        { offset: at(120), opacity: 1, transform: start, easing: 'ease-in-out' },
        { offset: at(1150), opacity: 1, transform: end },
        { offset: at(1350), opacity: 0, transform: end },
        { offset: 1, opacity: 0, transform: end },
      ], { duration: total, iterations: Infinity });
    });
    return () => running.forEach((a) => a.cancel());
  }, [balls]);

  useEffect(() => {
    for (const node of group.current?.children ?? []) {
      for (const a of node.getAnimations()) if (paused) a.pause(); else a.play();
    }
  }, [paused, balls]);

  return (
    <g ref={group}>
      {balls.map((s, n) => {
        const w = s.text.length * 7.4 + 18;
        return (
          <g key={n} className={`iso-ball vz-${s.tone}`} style={{ transform: `translate(${(s.a[0] + s.b[0]) / 2}px, ${(s.a[1] + s.b[1]) / 2}px)` }}>
            <circle r={6.5} />
            {s.text && <><rect x={-w / 2} y={-34} width={w} height={22} rx={11} /><text className="vz-mono" y={-23}>{s.text}</text></>}
          </g>
        );
      })}
    </g>
  );
};

/** Draws one scene. Items keep their id between steps, so they slide to their new place. */
export const Stage: React.FC<{ scene: Scene; title: string; paused: boolean }> = ({ scene, title, paused }) => {
  const { view, items, lines, guides, balls } = scene;
  const id = useId();
  const zones = items.filter((i) => i.shape.kind === 'zone');
  const solid = items.filter((i) => i.shape.kind !== 'zone');
  const show = (list: Item[]) => list.map((i) => (
    <g key={`${scene.scene}-${i.id}`} className={`vz-shape vz-${i.shape.tone}`} style={{ transform: `translate(${i.at[0]}px, ${i.at[1]}px)` }}>
      <g className="vz-enter"><ItemView item={i} /></g>
    </g>
  ));
  const [cx, cy] = [view.x + view.w / 2, view.y + view.h / 2];
  return (
    <svg className="iso" viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`} role="img" aria-label={`Diagram: ${title}`}>
      <defs>
        <marker id={`${id}a`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0 0.5 10 5 0 9.5z" fill="context-stroke" /></marker>
        <pattern id={`${id}g`} width={69.28} height={40} patternUnits="userSpaceOnUse"><path className="iso-grid" d="M0 20 34.64 0 69.28 20 34.64 40Z" /></pattern>
        <radialGradient id={`${id}f`}><stop offset="0.35" stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <mask id={`${id}m`}><ellipse cx={cx} cy={cy} rx={view.w * 0.85} ry={view.h * 0.75} fill={`url(#${id}f)`} /></mask>
      </defs>
      <rect x={cx - view.w} y={cy - view.h} width={view.w * 2} height={view.h * 2} fill={`url(#${id}g)`} mask={`url(#${id}m)`} />
      {show(zones)}
      {guides.map((g, n) => <line key={n} className="vz-guide" x1={g.a[0]} y1={g.a[1]} x2={g.b[0]} y2={g.b[1]} />)}
      {lines.map((l) => (
        <line key={l.id} className={`iso-link vz-${l.tone}`} x1={l.a[0]} y1={l.a[1]} x2={l.b[0]} y2={l.b[1]} strokeDasharray={l.dashed ? '6 6' : undefined} markerEnd={l.arrow ? `url(#${id}a)` : undefined} />
      ))}
      {show(solid)}
      {lines.map((l) => l.label && <g key={l.id} className={`vz-${l.tone}`} style={{ transform: `translate(${l.at[0]}px, ${l.at[1]}px)` }}><LabelView label={l.label} /></g>)}
      {balls.length > 0 && <Balls balls={balls} paused={paused} />}
    </svg>
  );
};
