import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Pause, Play, RotateCcw, Sparkles } from 'lucide-react';
import type { Visual } from '../../data/core/visual';
import { Checklist, Timeline } from '../common/CourseNav';
import { Inline } from './NoteBody';
import { layout } from './iso';
import { Stage } from './Stage';

interface LessonProps {
  visual: Visual;
  subject: string;
  studied: boolean;
  onToggle: () => void;
  next?: { title: string; open: () => void };
}

/** One lesson: the stage, its steps, and the explanation beside it. */
export const Lesson: React.FC<LessonProps> = ({ visual, subject, studied, onToggle, next }) => {
  const [index, setIndex] = useState(0);
  const [seen, setSeen] = useState(0);
  const [paused, setPaused] = useState(false);
  const [run, setRun] = useState(0);
  const scenes = useMemo(() => layout(visual).scenes, [visual]);
  const { steps } = visual;
  const step = steps[index];
  const last = index === steps.length - 1;

  const go = (n: number) => {
    if (n < 0 || n >= steps.length) return;
    setIndex(n);
    setSeen(Math.max(seen, n));
    setPaused(false);
  };
  const replay = () => { setRun(run + 1); setPaused(false); };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (e.ctrlKey || e.metaKey || e.altKey || target.closest('input, select, textarea, pre, [role="tab"]')) return;
      if (e.key === 'ArrowRight') go(index + 1);
      else if (e.key === 'ArrowLeft') go(index - 1);
      else if (e.key.toLowerCase() === 'r') replay();
      else if (e.key === ' ' && !target.closest('button, a, summary')) setPaused(!paused);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="cs-lesson">
      <div className="cs-visual">
        <section className="cs-stage" aria-label={`Visual: ${visual.topic}`}>
          <div className="cs-stage-bar">
            <dl>{step.stats.map((s) => <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}</dl>
            {step.sends.length > 0 && (
              <div className="cs-stage-buttons">
                <button className="nb-btn" onClick={replay} title="Replay this step (R)"><RotateCcw size={15} /> Replay</button>
                <button className="nb-btn" onClick={() => setPaused(!paused)} title="Pause or play (Space)">{paused ? <Play size={15} /> : <Pause size={15} />} {paused ? 'Play' : 'Pause'}</button>
              </div>
            )}
          </div>
          <div className="cs-canvas"><Stage key={run} scene={scenes[index]} title={step.title} paused={paused} /></div>
        </section>

        <Timeline title="In this lesson" note={`Step ${index + 1} of ${steps.length}`} steps={steps.map((s, n) => ({ label: s.title, past: n < index }))} current={index} onPick={go} />
      </div>

      <aside className="cs-side">
        <section className="cs-panel cs-explain">
          <header><span>Step {index + 1} / {steps.length}</span><b className="cs-chip vz-blue">{subject}</b></header>
          <div className="cs-explain-text" aria-live="polite" key={index}>
            <h2>{step.title}</h2>
            {step.text.map((t) => <p key={t}><Inline text={t} /></p>)}
            {step.key && <div className="cs-key"><Sparkles size={18} aria-hidden="true" /><p><b>Key idea</b><Inline text={step.key} /></p></div>}
            {last && (
              <button className="nb-btn" aria-pressed={studied} onClick={onToggle}><Check size={15} /> {studied ? 'Revised' : 'Mark as revised'}</button>
            )}
          </div>
          <div className="cs-move">
            <button className="nb-btn" disabled={index === 0} onClick={() => go(index - 1)}><ArrowLeft size={16} /> Back</button>
            {!last && <button className="nb-btn nb-btn-primary cs-go" onClick={() => go(index + 1)}><span>Next: {steps[index + 1].title}</span><ArrowRight size={16} /></button>}
            {last && next && <button className="nb-btn nb-btn-primary cs-go" onClick={next.open}><span>{next.title}</span><ArrowRight size={16} /></button>}
          </div>
          <p className="cs-hints"><kbd>←</kbd><kbd>→</kbd> step · <kbd>R</kbd> replay · <kbd>Space</kbd> pause</p>
        </section>

        <Checklist title="You’ll learn" items={steps.map((s, n) => ({ text: s.title, done: n < seen || (n === seen && seen === steps.length - 1) }))} />
      </aside>
    </div>
  );
};
