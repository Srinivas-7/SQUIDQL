import React, { useState } from 'react';
import { ArrowRight, Check, RotateCcw, X } from 'lucide-react';
import type { QuizQuestion } from '../../data/core';

/** Answer buttons. After a pick they show which one is right. */
export const QuizOptions: React.FC<{ question: QuizQuestion; picked: number | null; onPick: (option: number) => void }> = ({ question, picked, onPick }) => (
  <div className="space-y-2.5">
    {question.options.map((option, n) => {
      const right = picked !== null && n === question.answer;
      const wrong = picked === n && n !== question.answer;
      return (
        <button key={n} disabled={picked !== null} onClick={() => onPick(n)} className={`nt-option ${right ? 'is-right' : ''} ${wrong ? 'is-wrong' : ''}`}>
          <span>{option}</span>
          {right && <Check size={16} aria-label="Correct answer" />}
          {wrong && <X size={16} aria-label="Your answer, not correct" />}
        </button>
      );
    })}
  </div>
);

/** One question at a time, with the answer shown right after each pick. */
export const Quiz: React.FC<{ questions: QuizQuestion[] }> = ({ questions }) => {
  const sections = [...new Set(questions.map((q) => q.section))];
  const [section, setSection] = useState('All');
  const [round, setRound] = useState(questions);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [missed, setMissed] = useState<QuizQuestion[]>([]);

  const start = (list: QuizQuestion[]) => {
    setRound(list);
    setIndex(0);
    setPicked(null);
    setMissed([]);
  };

  const all = section === 'All' ? questions : questions.filter((q) => q.section === section);
  const current = round[index];
  const score = index - missed.length;

  const pick = (option: number) => {
    setPicked(option);
    if (option !== current.answer) setMissed((m) => [...m, current]);
  };

  return (
    <div className="space-y-5 max-w-3xl">
      {sections.length > 1 && (
        <select
          className="nb-input !w-auto max-w-full"
          aria-label="Quiz topic"
          value={section}
          onChange={(e) => {
            const next = e.target.value;
            setSection(next);
            start(next === 'All' ? questions : questions.filter((q) => q.section === next));
          }}
        >
          <option value="All">All topics ({questions.length})</option>
          {sections.map((s) => <option key={s} value={s}>{s} ({questions.filter((q) => q.section === s).length})</option>)}
        </select>
      )}

      {!current ? (
        <section className="nb-card p-8 text-center space-y-4" aria-live="polite">
          <h2 className="font-display text-2xl">{score} of {round.length} correct</h2>
          <p className="nb-muted">{missed.length === 0 ? 'No mistakes. Well done.' : `You missed ${missed.length}. Try those again now while they are fresh.`}</p>
          <div className="flex flex-wrap justify-center gap-3">
            {missed.length > 0 && <button className="nb-btn nb-btn-primary" onClick={() => start(missed)}>Practise the ones I missed</button>}
            <button className="nb-btn" onClick={() => start(all)}><RotateCcw className="w-4 h-4" /> Start again</button>
          </div>
        </section>
      ) : (
        <section className="nb-card overflow-hidden">
          <div className="nb-head">
            <span>Question {index + 1} of {round.length}</span>
            <span className="text-xs nb-muted">{current.section}</span>
          </div>
          <div className="p-5 sm:p-6 space-y-5">
            <h2 className="text-base sm:text-lg leading-relaxed">{current.q}</h2>
            {current.code && <div className="nt-body"><pre tabIndex={0}>{current.code}</pre></div>}
            <QuizOptions question={current} picked={picked} onPick={pick} />
            {picked !== null && (
              <div className="flex flex-wrap items-center justify-between gap-4" aria-live="polite">
                <p className="text-sm flex-1 min-w-[200px]">
                  <b className="font-medium">{picked === current.answer ? 'Correct.' : 'Not quite.'}</b>{' '}
                  <span className="nb-muted">{current.why}</span>
                </p>
                <button className="nb-btn nb-btn-primary" onClick={() => { setIndex(index + 1); setPicked(null); }}>
                  {index + 1 === round.length ? 'See score' : 'Next'} <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
