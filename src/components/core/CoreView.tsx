import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronRight } from 'lucide-react';
import { SUBJECTS, type Subject, type Topic } from '../../data/core';
import { isStudied } from '../../services/storage';
import type { UserProgress } from '../../types';
import { Inline, NoteBody } from './NoteBody';
import { Quiz } from './Quiz';
import { Visual } from './Visual';
import './core.css';

interface CoreViewProps {
  progress: UserProgress;
  onToggle: (key: string) => void;
}

const TABS = [
  ['notes', 'Notes'],
  ['questions', 'Interview questions'],
  ['quiz', 'Quiz'],
] as const;

const keyOf = (subject: Subject, topic: Topic) => `core:${subject.id}/${topic.id}`;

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
  const [subjectId, setSubjectId] = useState<string | null>(null);
  const [tab, setTab] = useState<(typeof TABS)[number][0]>('notes');
  const [topicIndex, setTopicIndex] = useState(0);

  const doneIn = (s: Subject) => s.topics.filter((t) => isStudied(progress, keyOf(s, t))).length;
  const subject = SUBJECTS.find((s) => s.id === subjectId);

  const openSubject = (s: Subject) => {
    const next = s.topics.findIndex((t) => !isStudied(progress, keyOf(s, t)));
    setSubjectId(s.id);
    setTopicIndex(Math.max(next, 0));
    setTab('notes');
    window.scrollTo({ top: 0 });
  };
  const openTopic = (index: number) => {
    setTopicIndex(index);
    window.scrollTo({ top: 0 });
  };

  if (!subject) {
    return (
      <div className="flex-1 py-10 sm:py-14 nb-page">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 space-y-10">
          <div className="pb-6 space-y-3" style={{ borderBottom: '1px solid var(--nb-ink)' }}>
            <h1 className="font-display text-2xl sm:text-[32px] leading-tight nb-text">Core subjects</h1>
            <p className="text-base font-medium max-w-2xl leading-relaxed nb-muted">
              Step-by-step visuals and short notes for placement interviews, with common questions and a quiz for each subject.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {SUBJECTS.map((s) => {
              const done = doneIn(s);
              return (
                <button key={s.id} onClick={() => openSubject(s)} className="nb-card nb-card-hover text-left flex flex-col gap-4 p-6">
                  <h2 className="font-display text-xl leading-tight nb-text">{s.name}</h2>
                  <p className="text-sm font-medium leading-relaxed nb-muted">{s.description}</p>
                  <div className="mt-auto w-full space-y-3 pt-2">
                    <div className="nb-progress"><span style={{ width: `${(done / s.topics.length) * 100}%` }} /></div>
                    <div className="flex items-center justify-between gap-3 text-xs font-medium nb-muted">
                      <span>{done} of {s.topics.length} topics revised</span>
                      <span>{s.quiz.length} quiz questions</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  const topic = subject.topics[topicIndex];
  const studied = isStudied(progress, keyOf(subject, topic));
  const nextTopic = subject.topics[topicIndex + 1];

  return (
    <div className="flex-1 py-8 sm:py-12 nb-page">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-7">
        <button onClick={() => setSubjectId(null)} className="nb-btn nb-btn-sm">
          <ArrowLeft className="w-4 h-4" /> All subjects
        </button>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="font-display text-2xl sm:text-[32px] leading-tight nb-text">{subject.name}</h1>
          <span className="text-sm nb-muted">{doneIn(subject)} of {subject.topics.length} topics revised</span>
        </div>
        <div role="tablist" aria-label={subject.name} className="flex flex-wrap items-center gap-2">
          {TABS.map(([id, label]) => (
            <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className="nb-tab">{label}</button>
          ))}
        </div>

        {tab === 'quiz' && <Quiz questions={subject.quiz} />}

        {tab === 'questions' && (
          <div className="space-y-7 max-w-3xl">
            <p className="text-sm nb-muted">Answer aloud first, then open the question to check.</p>
            {subject.topics.filter((t) => t.questions.length > 0).map((t) => (
              <section key={t.id} className="space-y-3">
                <h2 className="text-base">{t.title}</h2>
                <Questions topic={t} />
              </section>
            ))}
          </div>
        )}

        {tab === 'notes' && (
          <div className="nt-layout">
            <select className="nb-input lg:hidden" aria-label="Topic" value={topicIndex} onChange={(e) => openTopic(Number(e.target.value))}>
              {subject.topics.map((t, n) => <option key={t.id} value={n}>{n + 1}. {t.title}</option>)}
            </select>
            <nav className="nt-toc hidden lg:block" aria-label="Topics">
              {subject.topics.map((t, n) => (
                <button key={t.id} onClick={() => openTopic(n)} aria-current={n === topicIndex ? 'true' : undefined}>
                  <span>{t.title}</span>
                  {isStudied(progress, keyOf(subject, t)) && <Check size={14} aria-label="revised" />}
                </button>
              ))}
            </nav>
            <article className="min-w-0 space-y-7">
              <h2 className="font-display text-xl sm:text-2xl">{topic.title}</h2>
              {topic.visual && <Visual key={topic.id} visual={topic.visual} />}
              <NoteBody lines={topic.lines} />
              {topic.questions.length > 0 && (
                <section className="space-y-3">
                  <h3 className="text-base">Interview questions</h3>
                  <Questions key={topic.id} topic={topic} />
                </section>
              )}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-5" style={{ borderTop: '1px solid var(--nb-ink)' }}>
                <button className="nb-btn" aria-pressed={studied} onClick={() => onToggle(keyOf(subject, topic))}>
                  <Check className={`w-4 h-4 ${studied ? 'text-[var(--color-green)]' : ''}`} /> {studied ? 'Revised' : 'Mark as revised'}
                </button>
                {nextTopic && (
                  <button className="nb-btn nb-btn-primary !whitespace-normal text-left" onClick={() => openTopic(topicIndex + 1)}>
                    Next: {nextTopic.title} <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                )}
              </div>
            </article>
          </div>
        )}
      </div>
    </div>
  );
};
