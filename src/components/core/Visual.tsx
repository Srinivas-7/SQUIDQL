import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft, ArrowRight, Bell, Box, Bug, Check, Clock, Cloud, Cpu, Database, File, Folder, Globe, HardDrive, Key, Laptop,
  Lock, Mail, MemoryStick, Network, Pause, Play, Printer, RotateCcw, Router, Server, Shield, Smartphone, Sparkles, User, Users, X,
  type LucideIcon,
} from 'lucide-react';
import { CANVAS, pathBetween, ROW, type Cell, type Send, type Shape, type Step, type Visual as VisualData } from '../../data/core/visual';
import { Inline } from './NoteBody';
import './visual.css';

const ICONS: Record<string, LucideIcon> = {
  bell: Bell, box: Box, bug: Bug, check: Check, clock: Clock, cloud: Cloud, cpu: Cpu, db: Database, disk: HardDrive, file: File,
  folder: Folder, globe: Globe, key: Key, laptop: Laptop, lock: Lock, mail: Mail, memory: MemoryStick, network: Network,
  phone: Smartphone, printer: Printer, router: Router, server: Server, shield: Shield, user: User, users: Users, x: X,
};

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const CellBox: React.FC<{ cell: Cell; x: number; y: number; w: number; h: number; head?: boolean }> = ({ cell, x, y, w, h, head }) => (
  <g className={`vz-${cell.tone}`}>
    <rect className={head ? 'vz-cell vz-cell-head' : 'vz-cell'} x={x} y={y} width={w} height={h} />
    <text className="vz-mono" x={x + w / 2} y={y + h / 2}>{cell.text}</text>
  </g>
);

const ShapeView: React.FC<{ shape: Shape }> = ({ shape: s }) => {
  const title = 'label' in s && s.label && (s.kind === 'cells' || s.kind === 'table' || s.kind === 'gantt')
    ? <text className="vz-title" x={0} y={-10}>{s.label}</text> : null;
  switch (s.kind) {
    case 'zone':
      return <><rect className="vz-zone" width={s.w} height={s.h} rx={12} /><text className="vz-title" x={12} y={16}>{s.label}</text></>;
    case 'text':
      return <text className="vz-note">{s.label}</text>;
    case 'bar':
      return (
        <>
          <text className="vz-title" x={0} y={-10}>{s.label}</text>
          <rect className="vz-track" width={s.w} height={s.h} rx={s.h / 2} />
          <rect className="vz-fill" width={(s.w * s.percent) / 100} height={s.h} rx={s.h / 2} />
        </>
      );
    case 'cells': {
      const w = s.down ? s.w : s.w / s.cells.length;
      const h = s.down ? s.h / s.cells.length : s.h;
      return <>{title}{s.cells.map((c, n) => <CellBox key={n} cell={c} x={s.down ? 0 : n * w} y={s.down ? n * h : 0} w={w} h={h} />)}</>;
    }
    case 'table':
      return (
        <>
          {title}
          {s.rows.map((row, r) => row.map((c, n) => (
            <CellBox key={`${r}-${n}`} cell={c} head={r === 0} x={s.widths.slice(0, n).reduce((a, b) => a + b, 0)} y={r * ROW} w={s.widths[n]} h={ROW} />
          )))}
        </>
      );
    case 'gantt':
      return (
        <>
          {title}
          <text className="vz-tick" x={0} y={s.h + 12}>0</text>
          {s.cells.map((c, n) => (
            <React.Fragment key={n}>
              <CellBox cell={c} x={c.from * s.unit} y={0} w={(c.to - c.from) * s.unit} h={s.h} />
              <text className="vz-tick" x={c.to * s.unit} y={s.h + 12}>{c.to}</text>
            </React.Fragment>
          ))}
        </>
      );
    case 'box': {
      const Icon = s.icon ? ICONS[s.icon] : undefined;
      const above = Icon && s.h >= 74;
      const cx = Icon && !above ? s.w / 2 + 12 : s.w / 2;
      const cy = above ? s.h / 2 + 13 : s.h / 2;
      return (
        <>
          <rect className="vz-box" width={s.w} height={s.h} rx={10} />
          {Icon && <Icon className="vz-icon" size={above ? 22 : 18} x={above ? s.w / 2 - 11 : 10} y={above ? 10 : s.h / 2 - 9} aria-hidden="true" />}
          <text className="vz-label" x={cx} y={s.sub ? cy - 8 : cy}>{s.label}</text>
          {s.sub && <text className="vz-sub" x={cx} y={cy + 10}>{s.sub}</text>}
        </>
      );
    }
  }
};

const SLOT = 1300;
const REST = 900;

/** Messages move one after another and then repeat. With reduced motion they stay in the middle of their path. */
const Sends: React.FC<{ step: Step; paused: boolean }> = ({ step, paused }) => {
  const group = useRef<SVGGElement>(null);
  const { sends, shapes } = step;

  useEffect(() => {
    if (!group.current || reducedMotion()) return;
    const total = (sends[sends.length - 1]?.slot + 1) * SLOT + REST;
    const running = [...group.current.children].map((node, n) => {
      const path = pathBetween(shapes, sends[n].from, sends[n].to)!;
      const at = (ms: number) => (sends[n].slot * SLOT + ms) / total;
      const start = `translate(${path.a.x}px, ${path.a.y}px)`;
      const end = `translate(${path.b.x}px, ${path.b.y}px)`;
      return node.animate([
        { offset: 0, opacity: 0, transform: start },
        { offset: at(0), opacity: 0, transform: start },
        { offset: at(120), opacity: 1, transform: start, easing: 'ease-in-out' },
        { offset: at(1050), opacity: 1, transform: end },
        { offset: at(1250), opacity: 0, transform: end },
        { offset: 1, opacity: 0, transform: end },
      ], { duration: total, iterations: Infinity });
    });
    return () => running.forEach((a) => a.cancel());
  }, [sends, shapes]);

  useEffect(() => {
    for (const node of group.current?.children ?? []) {
      for (const a of node.getAnimations()) if (paused) a.pause(); else a.play();
    }
  }, [paused, sends]);

  return (
    <g ref={group}>
      {sends.map((s: Send, n) => {
        const path = pathBetween(shapes, s.from, s.to)!;
        const w = Math.max(s.label.length * 6.8 + 16, 14);
        return (
          <g key={n} className={`vz-send vz-${s.tone}`} style={{ transform: `translate(${(path.a.x + path.b.x) / 2}px, ${(path.a.y + path.b.y) / 2}px)` }}>
            <rect x={-w / 2} y={s.label ? -11 : -7} width={w} height={s.label ? 22 : 14} rx={11} />
            <text className="vz-mono">{s.label}</text>
          </g>
        );
      })}
    </g>
  );
};

const Stage: React.FC<{ step: Step; paused: boolean }> = ({ step, paused }) => {
  const layer = (zones: boolean) => step.shapes.filter((s) => (s.kind === 'zone') === zones).map((s) => (
    <g key={s.id} className={`vz-shape vz-${s.tone}`} style={{ transform: `translate(${s.x}px, ${s.y}px)` }}>
      <g className="vz-enter"><ShapeView shape={s} /></g>
    </g>
  ));
  /* A faint line under each path that messages use, unless a link is already there. */
  const joins = (x: { from: string; to: string }, y: { from: string; to: string }) =>
    (x.from === y.from && x.to === y.to) || (x.from === y.to && x.to === y.from);
  const guides = step.sends.filter((s, n) => !step.links.some((l) => joins(l, s)) && step.sends.findIndex((o) => joins(o, s)) === n);

  return (
    <svg viewBox={`0 0 ${CANVAS.w} ${CANVAS.h}`} role="img" aria-label={`Diagram: ${step.title}`}>
      <defs>
        <marker id="vz-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0.5 8 4 0 7.5z" fill="context-stroke" />
        </marker>
      </defs>
      {layer(true)}
      {guides.map((s) => {
        const { a, b } = pathBetween(step.shapes, s.from, s.to)!;
        return <line key={`>`} className="vz-guide" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
      })}
      {step.links.map((l) => {
        const path = pathBetween(step.shapes, l.from, l.to);
        if (!path) return null;
        const { a, b } = path;
        return (
          <g key={l.id} className={`vz-link vz-${l.tone} vz-enter`}>
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeDasharray={l.dashed ? '5 5' : undefined} markerEnd={l.arrow ? 'url(#vz-arrow)' : undefined} />
            {l.label && <text className="vz-note" x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - (Math.abs(b.y - a.y) < 24 ? 10 : 0)}>{l.label}</text>}
          </g>
        );
      })}
      {layer(false)}
      {step.sends.length > 0 && <Sends step={step} paused={paused} />}
    </svg>
  );
};

/** Plays one topic step by step. Arrow keys, R and Space work while the player has focus. */
export const Visual: React.FC<{ visual: VisualData }> = ({ visual }) => {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [run, setRun] = useState(0);
  const { steps } = visual;
  const step = steps[index];

  const go = (n: number) => {
    if (n < 0 || n >= steps.length) return;
    setIndex(n);
    setPaused(false);
  };
  const replay = () => { setRun(run + 1); setPaused(false); };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'ArrowRight') go(index + 1);
    else if (e.key === 'ArrowLeft') go(index - 1);
    else if (e.key.toLowerCase() === 'r') replay();
    else if (e.key === ' ' && e.target === e.currentTarget) setPaused(!paused);
    else return;
    e.preventDefault();
  };

  return (
    <section className="nb-card vz" aria-label={`Visual: ${visual.topic}`} tabIndex={0} onKeyDown={onKeyDown}>
      <header className="vz-head">
        <p>{visual.about}</p>
        {step.sends.length > 0 && (
          <div>
            <button className="nb-btn nb-btn-icon" onClick={replay} aria-label="Replay this step" title="Replay (R)"><RotateCcw size={16} /></button>
            <button className="nb-btn nb-btn-icon" onClick={() => setPaused(!paused)} aria-label={paused ? 'Play' : 'Pause'} title={paused ? 'Play' : 'Pause'}>
              {paused ? <Play size={16} /> : <Pause size={16} />}
            </button>
          </div>
        )}
      </header>

      <div className="vz-stage">
        {step.stats.length > 0 && (
          <dl className="vz-stats">
            {step.stats.map((s) => <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}
          </dl>
        )}
        <div className="vz-canvas"><Stage key={run} step={step} paused={paused} /></div>
      </div>

      <div className="vz-controls">
        <button className="nb-btn nb-btn-sm" disabled={index === 0} onClick={() => go(index - 1)}><ArrowLeft className="w-4 h-4" /> Back</button>
        <span className="vz-count">{index + 1} of {steps.length}</span>
        <ol>
          {steps.map((s, n) => (
            <li key={s.title}>
              <button onClick={() => go(n)} aria-current={n === index ? 'step' : undefined} className={n < index ? 'is-seen' : ''} aria-label={`Step ${n + 1}: ${s.title}`} title={s.title}>{n + 1}</button>
            </li>
          ))}
        </ol>
        <button className="nb-btn nb-btn-sm nb-btn-primary" disabled={index === steps.length - 1} onClick={() => go(index + 1)}>Next <ArrowRight className="w-4 h-4" /></button>
      </div>

      <div className="vz-text" aria-live="polite">
        <h3>{step.title}</h3>
        {step.text.map((t) => <p key={t}><Inline text={t} /></p>)}
        {step.key && (
          <aside><Sparkles size={16} aria-hidden="true" /><p><b>Key idea</b><Inline text={step.key} /></p></aside>
        )}
      </div>
    </section>
  );
};
