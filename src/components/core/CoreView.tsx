import React, { useState } from 'react';
import { ArrowRight, Check, ChevronRight, Clock, HelpCircle, ListOrdered } from 'lucide-react';
import { SUBJECTS, type Subject, type Topic } from '../../data/core';
import { isStudied } from '../../services/storage';
import type { UserProgress } from '../../types';
import { CourseNav } from '../common/CourseNav';
import { Lesson } from './Lesson';
import { Inline, NoteBody } from './NoteBody';
import { Quiz } from './Quiz';
import './core.css';

interface CoreViewProps {
  progress: UserProgress;
  onToggle: (key: string) => void;
}

type Tab = 'visual' | 'notes' | 'questions' | 'quiz';
const TABS: [Tab, string][] = [['visual', 'Visual'], ['notes', 'Notes'], ['questions', 'Interview questions'], ['quiz', 'Quiz']];
const SHORT: Record<string, string> = { oop: 'OOP', dbms: 'DBMS', os: 'OS', cn: 'Networks' };
const LAST_KEY = 'squidql:last-lesson';

const keyOf = (subject: Subject, topic: Topic) => `core:${subject.id}/${topic.id}`;
const ALL = SUBJECTS.flatMap((subject) => subject.topics.map((topic) => ({ subject, topic, key: keyOf(subject, topic) })));

/** The lesson open last time, or the first one that is not revised yet. */
function firstLesson(progress: UserProgress) {
  let saved: string | null = null;
  try { saved = localStorage.getItem(LAST_KEY); } catch { /* storage is blocked */ }
  return ALL.find((l) => l.key === saved)?.key ?? ALL.find((l) => !isStudied(progress, l.key))?.key ?? ALL[0].key;
}

const Questions: React.FC<{ topic: Topic }> = ({ topic }) => (
  <div className="nb-card overflow-hidden nt-qa">
    {topic.questions.map(({ q, a }) => (
      <details key={q}>
        <summary><ChevronRight size={16} aria-hidden="true" /><span><Inline text={q} /></span></summary>
        <p><Inline text={a} /></p>
      </details>
    ))}
  </div>
);

export const CoreView: React.FC<CoreViewProps> = ({ progress, onToggle }) => {
  const [current, setCurrent] = useState(() => firstLesson(progress));
  const [tab, setTab] = useState<Tab>('visual');
  const at = ALL.findIndex((l) => l.key === current);
  const { subject, topic } = ALL[at];

  const doneIn = (s: Subject) => s.topics.filter((t) => isStudied(progress, keyOf(s, t))).length;
  const done = ALL.filter((l) => isStudied(progress, l.key)).length;
  const studied = isStudied(progress, current);
  const tabs = topic.visual ? TABS : TABS.slice(1);
  const shown: Tab = tab === 'visual' && !topic.visual ? 'notes' : tab;

  const openLesson = (key: string) => {
    setCurrent(key);
    try { localStorage.setItem(LAST_KEY, key); } catch { /* storage is blocked */ }
    window.scrollTo({ top: 0 });
  };

  const following = ALL[at + 1];
  const next = following && { title: following.topic.title, open: () => openLesson(following.key) };
  const steps = topic.visual?.steps.length ?? 0;

  return (
    <div className="cs">
      <CourseNav
        title="Core subjects"
        count={`${ALL.length} lessons`}
        groups={SUBJECTS.map((s) => ({ id: s.id, name: s.name, hint: s.description, done: doneIn(s), total: s.topics.length, items: s.topics.map((t) => ({ key: keyOf(s, t), title: t.title, done: isStudied(progress, keyOf(s, t)) })) }))}
        group={subject.id}
        current={current}
        done={done}
        total={ALL.length}
        onItem={openLesson}
      />

      <div className="cs-main">
        <select className="nb-input cs-select" aria-label="Lesson" value={current} onChange={(e) => openLesson(e.target.value)}>
          {SUBJECTS.map((s) => (
            <optgroup key={s.id} label={s.name}>
              {s.topics.map((t, n) => <option key={t.id} value={keyOf(s, t)}>{n + 1}. {t.title}</option>)}
            </optgroup>
          ))}
        </select>

        <header className="cs-head">
          <p className="cs-crumbs">{subject.name} <i>/</i> Lesson {subject.topics.indexOf(topic) + 1} of {subject.topics.length}</p>
          <div className="cs-title">
            <h1>{topic.title}</h1>
            <p className="cs-chips">
              {steps > 0 && <span className="cs-chip vz-yellow"><Clock size={14} aria-hidden="true" /> {Math.max(2, Math.round(steps * 0.6))} min</span>}
              {steps > 0 && <span className="cs-chip vz-violet"><ListOrdered size={14} aria-hidden="true" /> {steps} steps</span>}
              {topic.questions.length > 0 && <span className="cs-chip vz-green"><HelpCircle size={14} aria-hidden="true" /> {topic.questions.length} {topic.questions.length === 1 ? 'question' : 'questions'}</span>}
            </p>
          </div>
          <div className="cs-under">
            {topic.visual && <p>{topic.visual.about}</p>}
            <div role="tablist" aria-label={topic.title}>
              {tabs.map(([id, label]) => <button key={id} role="tab" aria-selected={shown === id} onClick={() => setTab(id)} className="nb-tab">{label}</button>)}
            </div>
          </div>
        </header>

        {shown === 'visual' && topic.visual && (
          <Lesson key={current} visual={topic.visual} subject={SHORT[subject.id] ?? subject.name} studied={studied} onToggle={() => onToggle(current)} next={next} />
        )}
        {shown !== 'visual' && (
          <div className="cs-read" key={`${current}-${shown}`} tabIndex={-1}>
            {shown === 'notes' && (
              <article className="space-y-7">
                <NoteBody lines={topic.lines} />
                <div className="cs-read-end">
                  <button className="nb-btn" aria-pressed={studied} onClick={() => onToggle(current)}><Check size={15} /> {studied ? 'Revised' : 'Mark as revised'}</button>
                  {next && <button className="nb-btn nb-btn-primary cs-go" onClick={next.open}><span>Next: {next.title}</span><ArrowRight size={16} /></button>}
                </div>
              </article>
            )}
            {shown === 'questions' && (
              <div className="space-y-4">
                <p className="text-sm nb-muted">Answer aloud first, then open the question to check.</p>
                {topic.questions.length > 0 ? <Questions topic={topic} /> : <p>This lesson has no interview questions.</p>}
              </div>
            )}
            {shown === 'quiz' && (
              <div className="space-y-4">
                <p className="text-sm nb-muted">Questions from all of {subject.name}.</p>
                <Quiz questions={subject.quiz} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
