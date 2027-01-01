import React, { useRef, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, ChevronUp, Play, Rocket, type LucideIcon } from 'lucide-react';
import './workspace.css';

export interface PaneTab { id: string; label: string; icon: LucideIcon; content: React.ReactNode }

export const PaneTabs: React.FC<{ label: string; tabs: Pick<PaneTab, 'id' | 'label' | 'icon'>[]; current: string; onPick: (id: string) => void }> = ({ label, tabs, current, onPick }) => (
  <div role="tablist" aria-label={label} className="ws-tabs">
    {tabs.map((t) => (
      <button key={t.id} role="tab" aria-selected={t.id === current} onClick={() => onPick(t.id)}><t.icon size={16} strokeWidth={1.5} aria-hidden="true" /> {t.label}</button>
    ))}
  </div>
);

interface WorkspaceProps {
  tabs: PaneTab[];
  tab: string;
  onTab: (id: string) => void;
  /** Left end of the bar under the problem. */
  foot: React.ReactNode;
  file: string;
  /** Right end of the file tab row. */
  fileNote?: React.ReactNode;
  tools: React.ReactNode;
  editor: React.ReactNode;
  panel: { tabs: { id: string; label: string }[]; current: string; onPick: (id: string) => void; open: boolean; onOpen: (open: boolean) => void; content: React.ReactNode };
  status: React.ReactNode;
}

const MIN = 28;
const MAX = 72;
/** Kept while the user moves from problem to problem. */
let lastSplit = 50;

/** Problem on the left, editor and test cases on the right. The line between them can be dragged. */
export const Workspace: React.FC<WorkspaceProps> = ({ tabs, tab, onTab, foot, file, fileNote, tools, editor, panel, status }) => {
  const root = useRef<HTMLDivElement>(null);
  const [split, setSplit] = useState(lastSplit);
  const [side, setSide] = useState<'problem' | 'code'>('problem');
  const resize = (n: number) => {
    lastSplit = Math.min(MAX, Math.max(MIN, Math.round(n)));
    setSplit(lastSplit);
  };

  return (
    <div ref={root} className={`ws ap-full is-${side}`} style={{ '--split': `${split}%` } as React.CSSProperties}>
      <div role="group" aria-label="Show" className="ws-switch nb-segment">
        <button aria-pressed={side === 'problem'} onClick={() => setSide('problem')}>Problem</button>
        <button aria-pressed={side === 'code'} onClick={() => setSide('code')}>Code</button>
      </div>

      <section className="ws-pane ws-left" aria-label="Problem">
        <PaneTabs label="Problem" tabs={tabs} current={tab} onPick={onTab} />
        <div className="ws-scroll" key={tab}>{tabs.find((t) => t.id === tab)?.content}</div>
        <footer className="ws-foot">{foot}</footer>
      </section>

      <div
        className="ws-split"
        role="separator"
        aria-label="Resize the panes"
        aria-orientation="vertical"
        aria-valuenow={split}
        aria-valuemin={MIN}
        aria-valuemax={MAX}
        tabIndex={0}
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const box = root.current!.getBoundingClientRect();
          resize(((e.clientX - box.left) / box.width) * 100);
        }}
        onDoubleClick={() => resize(50)}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
          e.preventDefault();
          resize(split + (e.key === 'ArrowLeft' ? -2 : 2));
        }}
      />

      <section className="ws-pane ws-right" aria-label="Code editor">
        <div className="ws-file"><span>{file}</span>{fileNote}</div>
        <div className="ws-tools">{tools}</div>
        <div className="ws-editor">{editor}</div>
        <section className={`ws-panel ${panel.open ? 'is-open' : ''}`} aria-label="Test cases">
          <header>
            <span>Test case</span><ChevronRight size={14} aria-hidden="true" />
            <div role="tablist" aria-label="Output">
              {panel.tabs.map((t) => (
                <button key={t.id} role="tab" aria-selected={panel.current === t.id} onClick={() => { panel.onPick(t.id); panel.onOpen(true); }}>{t.label}</button>
              ))}
            </div>
            <button className="ap-icon ws-fold" aria-expanded={panel.open} aria-label={panel.open ? 'Hide test cases' : 'Show test cases'} onClick={() => panel.onOpen(!panel.open)}><ChevronUp size={16} /></button>
          </header>
          {/* Stays in the page so that results are announced */}
          <div className="ws-output" aria-live="polite" hidden={!panel.open}>{panel.content}</div>
        </section>
        <footer className="ws-foot">{status}</footer>
      </section>
    </div>
  );
};

/** Left footer: the way back, and the problems before and after. */
export const ProblemNav: React.FC<{ back: string; onBack: () => void; position: number; total: number; onPrev?: () => void; onNext?: () => void }> = ({ back, onBack, position, total, onPrev, onNext }) => (
  <>
    <button className="ws-back" onClick={onBack}><ArrowLeft size={14} aria-hidden="true" /> {back}</button>
    <i aria-hidden="true" />
    <button className="ap-icon" onClick={onPrev} disabled={!onPrev} aria-label="Previous problem" title="Previous problem"><ChevronLeft size={16} /></button>
    <span>{position} / {total}</span>
    <button className="ap-icon" onClick={onNext} disabled={!onNext} aria-label="Next problem" title="Next problem"><ChevronRight size={16} /></button>
  </>
);

/** Right end of the editor toolbar. */
export const RunButtons: React.FC<{ running: 'run' | 'submit' | null; onRun: () => void; onSubmit: () => void }> = ({ running, onRun, onSubmit }) => (
  <>
    <button className="nb-btn nb-btn-icon" onClick={onRun} disabled={!!running} aria-busy={running === 'run'} aria-label="Run" title="Run the sample"><Play size={14} fill="currentColor" aria-hidden="true" /></button>
    <button className="nb-btn ws-submit" onClick={onSubmit} disabled={!!running} aria-busy={running === 'submit'}><Rocket size={14} aria-hidden="true" /> {running === 'submit' ? 'Checking…' : 'Submit'}</button>
  </>
);

/** Other problems of the same topic or track. */
export const ProblemLinks: React.FC<{ items: { key: string | number; title: string; difficulty: string; done: boolean; current: boolean; open: () => void }[] }> = ({ items }) => (
  <ol className="ws-links">
    {items.map((p, n) => (
      <li key={p.key}>
        <button onClick={p.open} aria-current={p.current ? 'true' : undefined} className={p.done ? 'is-done' : ''}>
          <span>{n + 1}. {p.title}{p.done && <span className="sr-only"> (solved)</span>}</span>
          <span className={`nb-diff nb-diff-${p.difficulty.toLowerCase()}`}>{p.difficulty}</span>
        </button>
      </li>
    ))}
  </ol>
);

/** A row that opens, for hints and explanations. */
export const Fold: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <details className="ws-fold-row"><summary>{title}<ChevronRight size={16} aria-hidden="true" /></summary><div>{children}</div></details>
);
