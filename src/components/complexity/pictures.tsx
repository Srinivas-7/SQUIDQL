import React, { useState } from 'react';
import { GROWTHS, showSteps, type Notation } from '../../data/complexity';

/* ------------------------------ Growth chart ------------------------------ */

const MAX_N = 20;
const MAX_STEPS = 100;
const BOX = { left: 44, top: 26, width: 530, height: 300 };
const px = (n: number) => BOX.left + (n / MAX_N) * BOX.width;
const py = (steps: number) => BOX.top + BOX.height - (Math.min(steps, MAX_STEPS) / MAX_STEPS) * BOX.height;

/** The path of a curve, cut where it leaves the top, and the place for its name. */
function curve(steps: (n: number) => number) {
  const points: [number, number][] = [];
  for (let n = 1; n <= MAX_N; n += 0.1) {
    const s = steps(n);
    points.push([px(n), py(s)]);
    if (s >= MAX_STEPS) break;
  }
  return { d: `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`, end: points[points.length - 1] };
}
/** n! between whole numbers, so that the curve is smooth. */
const smoothFactorial = (n: number) => {
  const low = Math.floor(n);
  const f = GROWTHS[6].steps(low);
  return f * (low + 1) ** (n - low);
};
const CURVES = GROWTHS.map((g) => ({ ...g, ...curve(g.id === 'fact' ? smoothFactorial : g.steps) }));

/** All growth curves. One is lit, and the slider moves n. */
export const GrowthChart: React.FC = () => {
  const [n, setN] = useState(10);
  const [lit, setLit] = useState('square');
  const on = CURVES.find((c) => c.id === lit)!;
  const steps = on.steps(n);
  return (
    <div className="cx-growth">
      <svg viewBox="0 0 660 366" role="img" aria-label="Steps against input size for seven growth rates. The table beside it has the numbers." onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        const at = (((e.clientX - box.left) / box.width) * 660 - BOX.left) / BOX.width * MAX_N;
        if (at >= 0.5 && at <= MAX_N + 0.5) setN(Math.round(at));
      }}>
        {[0, 25, 50, 75, 100].map((s) => (
          <g key={s}><line x1={BOX.left} x2={BOX.left + BOX.width} y1={py(s)} y2={py(s)} className="cx-grid" /><text x={BOX.left - 8} y={py(s) + 4} textAnchor="end">{s}</text></g>
        ))}
        {[1, 5, 10, 15, 20].map((v) => <text key={v} x={px(v)} y={BOX.top + BOX.height + 18} textAnchor="middle">{v}</text>)}
        <text x={BOX.left + BOX.width / 2} y={BOX.top + BOX.height + 36} textAnchor="middle">Input size n</text>
        <text x={BOX.left - 34} y={12}>Steps</text>
        <line x1={px(n)} x2={px(n)} y1={BOX.top} y2={BOX.top + BOX.height} className="cx-cross" />
        {[...CURVES].sort((a, b) => Number(a.id === lit) - Number(b.id === lit)).map((c) => {
          const top = c.end[1] <= BOX.top + 1;
          // The two lowest curves end close together, so their names move apart.
          const shift = c.id === 'const' ? 9 : c.id === 'log' ? -2 : 4;
          return (
            <g key={c.id} className={c.id === lit ? 'is-lit' : ''} onClick={() => setLit(c.id)}>
              <path d={c.d} className="cx-hit" /><path d={c.d} className="cx-line" />
              <text x={c.end[0] + (c.id === 'fact' ? -14 : top ? 0 : 8)} y={top ? BOX.top - 8 : c.end[1] + shift} textAnchor={top ? 'middle' : 'start'} className="cx-name">{c.label}</text>
            </g>
          );
        })}
        {steps <= MAX_STEPS && <circle cx={px(n)} cy={py(steps)} r="5" className="cx-dot" />}
      </svg>
      <div>
        <label className="cx-slider">Input size <b>n = {n}</b>
          <input type="range" min={1} max={MAX_N} value={n} onChange={(e) => setN(Number(e.target.value))} />
        </label>
        <ul>
          {GROWTHS.map((g) => (
            <li key={g.id}><button aria-pressed={g.id === lit} onClick={() => setLit(g.id)}><span>{g.label}<small>{g.name}</small></span><b>{showSteps(g.steps(n))}</b></button></li>
          ))}
        </ul>
      </div>
    </div>
  );
};

/* ------------------------------- Notations -------------------------------- */

/** The algorithm in white, and the bound that the notation draws in blue. */
export const NotationPicture: React.FC<{ id: Notation['id'] }> = ({ id }) => {
  const X0 = 78;
  const work = 'M16 118 C40 92 52 112 78 92 S150 74 226 48';
  const bounds: Record<Notation['id'], { lines: [string, number, string][]; area: string }> = {
    O: { lines: [['M16 132 L226 18', 16, 'c · g(n)']], area: 'M78 98 L226 18 V48 C150 74 104 72 78 92Z' },
    Omega: { lines: [['M16 100 C60 106 130 98 226 82', 84, 'c · g(n)']], area: 'M78 102 C130 98 180 90 226 82 V48 C150 74 104 72 78 92Z' },
    Theta: { lines: [['M16 124 L226 18', 16, 'c₂ · g(n)'], ['M16 124 C60 112 130 100 226 82', 84, 'c₁ · g(n)']], area: 'M78 93 L226 18 V82 C150 94 110 102 78 108Z' },
    o: { lines: [['M16 130 C110 124 150 70 176 8', 12, 'g(n)']], area: '' },
    omega: { lines: [['M16 124 C80 117 150 114 226 112', 114, 'g(n)']], area: '' },
  };
  const { lines, area } = bounds[id];
  const strict = id === 'o' || id === 'omega';
  return (
    <svg viewBox="0 0 290 158" className="cx-bound" role="img" aria-label={{ O: 'The bound stays above the work', Omega: 'The bound stays below the work', Theta: 'The work stays between two bounds', o: 'The bound climbs away above the work', omega: 'The bound falls far behind the work' }[id]}>
      {area && <path d={area} className="cx-area" />}
      <path d="M16 6 V136 H236" className="cx-axis" />
      {!strict && <><line x1={X0} x2={X0} y1="14" y2="136" className="cx-cross" /><text x={X0} y="151" textAnchor="middle">n₀</text></>}
      <text x="226" y="151" textAnchor="middle">n</text>
      {lines.map(([d, y, name]) => <g key={name}><path d={d} className="cx-blue" /><text x={id === 'o' ? 184 : 232} y={y + 4} className="cx-name">{name}</text></g>)}
      <path d={strict ? 'M16 118 C80 102 150 84 226 60' : work} className="cx-white" />
      <text x="232" y={strict ? 64 : 52} className="cx-name">f(n)</text>
    </svg>
  );
};

/** Cost of each add to a dynamic array that doubles when it is full. */
export const AmortizedPicture: React.FC = () => {
  const costs = Array.from({ length: 17 }, (_, i) => (i > 0 && (i & (i - 1)) === 0 ? i + 1 : 1));
  return (
    <svg viewBox="0 0 420 170" className="cx-bound" role="img" aria-label="17 adds. Most cost 1 step. The adds that find the array full cost more, and they become rarer.">
      {costs.map((c, i) => <rect key={i} x={12 + i * 22} y={140 - c * 6.4} width="16" height={c * 6.4} rx="2" className={c > 1 ? 'cx-fill-note' : 'cx-fill-blue'} />)}
      <line x1="8" x2="390" y1="140.5" y2="140.5" className="cx-axis" />
      {[0, 4, 8, 16].map((i) => <text key={i} x={20 + i * 22} y="157" textAnchor="middle">{i + 1}</text>)}
      <text x="306" y="22" textAnchor="end" className="cx-name">Full: copy 16, then add</text>
      <path d="M312 18 H352" className="cx-axis" />
      <text x="216" y="124" className="cx-name">Most adds: 1 step</text>
    </svg>
  );
};

/* ------------------------------ Time classes ------------------------------ */

const Row: React.FC<{ y: number; count: number; on: (i: number) => boolean; gap?: (i: number) => number }> = ({ y, count, on, gap = () => 0 }) => (
  <>{Array.from({ length: count }, (_, i) => <rect key={i} x={10 + i * 16 + gap(i)} y={y} width="13" height="13" rx="3" className={on(i) ? 'cx-fill-blue' : 'cx-fill-off'} />)}</>
);

/** A tree where a node on level d has `branches[d]` children. */
const Tree: React.FC<{ branches: number[] }> = ({ branches }) => {
  const levels: { x: number; from?: number }[][] = [[{ x: 138 }]];
  branches.forEach((b) => {
    const above = levels[levels.length - 1];
    const count = above.length * b;
    levels.push(Array.from({ length: count }, (_, i) => ({ x: 8 + ((i + 0.5) * 260) / count, from: above[Math.floor(i / b)].x })));
  });
  const step = 110 / branches.length;
  return (
    <>
      {levels.map((l, d) => l.map((p, i) => p.from !== undefined && <line key={`${d}-${i}`} x1={p.from} y1={16 + (d - 1) * step} x2={p.x} y2={16 + d * step} className="cx-axis" />))}
      {levels.map((l, d) => l.map((p, i) => <circle key={`${d}-${i}`} cx={p.x} cy={16 + d * step} r="5.5" className="cx-fill-blue" />))}
    </>
  );
};

export const TimePicture: React.FC<{ id: string; label: string }> = ({ id, label }) => {
  const tall = ['nlogn', 'square', 'exp', 'fact', 'log'].includes(id);
  return (
    <svg viewBox={`0 0 276 ${tall ? 142 : 34}`} className="cx-time-pic" role="img" aria-label={label}>
      {id === 'const' && <Row y={10} count={16} on={(i) => i === 5} />}
      {id === 'linear' && <Row y={10} count={16} on={() => true} />}
      {id === 'log' && [[0, 16], [8, 16], [8, 12], [10, 12], [11, 12]].map(([from, to], r) => <Row key={r} y={8 + r * 27} count={16} on={(i) => i >= from && i < to} />)}
      {id === 'nlogn' && [16, 8, 4, 2, 1].map((size, r) => <Row key={r} y={8 + r * 27} count={16} on={() => true} gap={(i) => (size === 1 ? 0 : (Math.floor(i / size) - (16 / size - 1) / 2) * (size >= 4 ? 4 : 1.4))} />)}
      {id === 'square' && Array.from({ length: 8 }, (_, r) => <g key={r} transform="translate(64 0)"><Row y={6 + r * 16} count={8} on={() => true} /></g>)}
      {id === 'exp' && <Tree branches={[2, 2, 2, 2]} />}
      {id === 'fact' && <Tree branches={[3, 2, 1]} />}
    </svg>
  );
};

/* ---------------------------------- Space --------------------------------- */

export const SpacePicture: React.FC<{ id: string }> = ({ id }) => (
  <svg viewBox={`0 0 276 ${id === 'square' ? 164 : 62}`} className="cx-time-pic" role="img" aria-label={{ const: 'Two extra boxes for eight items', linear: 'Eight extra boxes for eight items', square: 'Sixty-four extra boxes for eight items' }[id]}>
    <text x="0" y="17">Input</text>
    <g transform="translate(44 -2)"><Row y={8} count={8} on={() => false} /></g>
    <text x="0" y="45">Extra</text>
    <g transform="translate(44 26)">
      {id === 'square' ? Array.from({ length: 8 }, (_, r) => <Row key={r} y={8 + r * 16 - 1} count={8} on={() => true} />) : <Row y={8} count={id === 'const' ? 2 : 8} on={() => true} />}
    </g>
  </svg>
);

const CALLS = [4, 3, 2, 1];
const RETURNS = [1, 2, 6, 24];

/** fact(4) step by step: calls pile up, then return. */
export const CallStack: React.FC = () => {
  const [step, setStep] = useState(0);
  const last = CALLS.length * 2 - 1;
  const back = Math.max(0, step - CALLS.length + 1);
  const open = CALLS.slice(0, step < CALLS.length ? step + 1 : CALLS.length - back);
  const note = step < CALLS.length - 1
    ? `fact(${CALLS[step]}) cannot finish yet. It waits for fact(${CALLS[step] - 1}).`
    : step === CALLS.length - 1
      ? 'fact(1) knows its answer. Four calls are open now: this is the most memory it ever uses.'
      : step === last
        ? 'fact(4) returns 24. The stack is empty again.'
        : `fact(${back}) returned ${RETURNS[back - 1]}. Its memory is free again.`;
  return (
    <div className="cx-stack">
      <ol aria-hidden="true">
        {CALLS.map((c, i) => <li key={c} className={i < open.length ? (i === open.length - 1 ? 'is-top' : 'is-open') : ''}>{i < open.length ? `fact(${c})` : ''}</li>)}
      </ol>
      <div>
        <pre>{'def fact(n):\n    if n == 1: return 1\n    return n * fact(n - 1)'}</pre>
        <p aria-live="polite"><b>Step {step + 1} of {last + 1}.</b> {note}</p>
        <div className="cx-stack-move">
          <button className="nb-btn" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
          {step === last ? <button className="nb-btn" onClick={() => setStep(0)}>Start again</button> : <button className="nb-btn nb-btn-primary" onClick={() => setStep(step + 1)}>Next step</button>}
        </div>
      </div>
    </div>
  );
};
