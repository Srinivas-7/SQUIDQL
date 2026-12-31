import React, { useEffect, useRef, useState } from 'react';
import Editor from '@monaco-editor/react';
import confetti from 'canvas-confetti';
import { AlertTriangle, ArrowLeft, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, ExternalLink, Play, RotateCcw, Zap } from 'lucide-react';
import type { DsaPattern, DsaProblem } from '../../data/dsa';
import tasksJson from '../../data/dsaTasks.json';
import { runSolution } from '../../services/dsa/runner';
import { isCorrect, showInput, showOutput, starterCode } from '../../services/dsa/task';
import type { DsaLanguage, DsaTask, RunResult } from '../../services/dsa/types';
import { Inline } from '../core/NoteBody';
import { EDITOR_OPTIONS, defineEditorTheme, remeasureEditorFont } from '../ide/editorSetup';

const TASKS = tasksJson as unknown as Record<string, DsaTask>;
const SAMPLES = 2;

const LANGUAGES: { id: DsaLanguage; label: string }[] = [
  { id: 'python', label: 'Python' },
  { id: 'java', label: 'Java' },
  { id: 'javascript', label: 'JavaScript' },
];

const LOADING: Record<DsaLanguage, string> = {
  python: 'Running… The first Python run takes a few seconds, because Python has to load.',
  java: 'Compiling and running… The first Java run takes longer, because the compiler has to load.',
  javascript: 'Running…',
};

// Code is kept on this device only. Storage can be full or blocked, and then the editor still works.
const LANGUAGE_KEY = 'squidql_dsa_language';
const draftKey = (slug: string, language: DsaLanguage) => `squidql_dsa_code:${slug}:${language}`;
const read = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key: string, value: string | null) => {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch (err) {
    console.warn('Could not save the code', err);
  }
};

const Block: React.FC<{ label: string; children: string }> = ({ label, children }) => (
  <div>
    <div className="nb-label mb-1">{label}</div>
    <pre className="nb-box p-3 text-xs whitespace-pre-wrap break-words nb-text">{children}</pre>
  </div>
);

interface DsaWorkspaceProps {
  problem: DsaProblem;
  pattern: DsaPattern;
  position: number;
  total: number;
  solved: boolean;
  onSolved: () => void;
  /** Name of the page that onBack opens. */
  backLabel: string;
  onBack: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}

/** Problem on the left, code editor and test results on the right. Mount it with the slug as key. */
export const DsaWorkspace: React.FC<DsaWorkspaceProps> = ({ problem, pattern, position, total, solved, onSolved, backLabel, onBack, onPrev, onNext }) => {
  const task = TASKS[problem.slug];
  const [language, setLanguage] = useState<DsaLanguage>(() => LANGUAGES.find((l) => l.id === read(LANGUAGE_KEY))?.id ?? 'python');
  const loadCode = (lang: DsaLanguage) => read(draftKey(problem.slug, lang)) ?? starterCode(task, lang);
  const [code, setCode] = useState(() => loadCode(language));
  const [running, setRunning] = useState<'run' | 'submit' | null>(null);
  const [result, setResult] = useState<(RunResult & { submitted: boolean }) | null>(null);
  const [selected, setSelected] = useState(0);
  const [showHints, setShowHints] = useState(false);
  const [mobileTab, setMobileTab] = useState<'problem' | 'editor'>('problem');

  // A run can end after the user has moved on to another problem.
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const leetcode = `https://leetcode.com/problems/${problem.slug}/`;

  const changeLanguage = (lang: DsaLanguage) => {
    setLanguage(lang);
    setCode(loadCode(lang));
    setResult(null);
    write(LANGUAGE_KEY, lang);
  };

  const changeCode = (value = '') => {
    setCode(value);
    write(draftKey(problem.slug, language), value);
  };

  const reset = () => {
    setCode(starterCode(task, language));
    write(draftKey(problem.slug, language), null);
    setResult(null);
  };

  const run = async (submitted: boolean) => {
    setRunning(submitted ? 'submit' : 'run');
    setResult(null);
    const cases = submitted ? task.cases : task.cases.slice(0, SAMPLES);
    const outcome = await runSolution(language, code, task, cases.map(([input]) => input));
    if (!mounted.current) return;
    setRunning(null);
    setResult({ ...outcome, submitted });
    const firstFail = outcome.results.findIndex((r, i) => r.error || !isCorrect(task, r.output, cases[i][1]));
    setSelected(Math.max(0, firstFail));
    if (submitted && !outcome.error && firstFail === -1) {
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 }, colors: ['#4A8BF7', '#31D25E', '#F3BE43', '#C4B1FD', '#FFFFFF'] });
      onSolved();
    }
  };

  const passed = result?.results.map((r, i) => !r.error && isCorrect(task, r.output, task.cases[i][1])) ?? [];
  const passedCount = passed.filter(Boolean).length;
  const allPassed = !!result && !result.error && passedCount === passed.length;
  const current = result?.results[selected];

  return (
    <div className="flex-1 flex flex-col nb-page">
      <div className="nb-surface px-4 sm:px-6 py-3 flex items-center justify-between gap-3" style={{ borderBottom: '1px solid var(--nb-ink)' }}>
        <button onClick={onBack} className="nb-btn nb-btn-sm shrink-0" aria-label={`Back to ${backLabel}`}>
          <ArrowLeft className="w-3.5 h-3.5 stroke-[2.5]" />
          <span className="hidden sm:inline">{backLabel}</span>
        </button>
        <div className="flex items-center gap-2 min-w-0 max-w-md">
          <span className="font-display text-xs sm:text-base truncate nb-text">{problem.title}</span>
          {solved && (
            <span className="nb-diff nb-diff-easy shrink-0">
              <Check className="w-3 h-3 stroke-[3] mr-1" /> Solved
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button onClick={onPrev} disabled={!onPrev} className="nb-btn nb-btn-sm nb-btn-icon !w-8 !h-8" aria-label="Previous problem">
            <ChevronLeft className="w-4 h-4 stroke-[3]" />
          </button>
          <span className="text-xs font-medium nb-muted hidden sm:inline">
            {position}/{total}
          </span>
          <button onClick={onNext} disabled={!onNext} className="nb-btn nb-btn-sm nb-btn-icon !w-8 !h-8" aria-label="Next problem">
            <ChevronRight className="w-4 h-4 stroke-[3]" />
          </button>
        </div>
      </div>

      <div role="tablist" aria-label="Workspace" className="flex md:hidden gap-2 p-2 nb-surface" style={{ borderBottom: '1px solid var(--nb-ink)' }}>
        <button role="tab" aria-selected={mobileTab === 'problem'} onClick={() => setMobileTab('problem')} className="nb-tab flex-1">
          Problem
        </button>
        <button role="tab" aria-selected={mobileTab === 'editor'} onClick={() => setMobileTab('editor')} className="nb-tab flex-1">
          Code editor
        </button>
      </div>

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Problem */}
        <div
          className={`w-full md:w-1/2 p-5 sm:p-7 overflow-y-auto nb-panel space-y-6 nb-page-solid ${mobileTab === 'editor' ? 'hidden md:block' : 'block'}`}
          style={{ borderRight: '1px solid var(--nb-ink)' }}
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`nb-diff nb-diff-${problem.difficulty.toLowerCase()}`}>{problem.difficulty}</span>
              <span className="text-xs font-medium nb-muted">{pattern.name}</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl nb-text">{problem.title}</h1>
          </div>
          <p className="text-base leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
            <Inline text={task.text} />
          </p>
          <a href={leetcode} target="_blank" rel="noopener noreferrer" className="nb-btn nb-btn-sm">
            Open on LeetCode <ExternalLink className="w-3.5 h-3.5" />
          </a>

          {task.cases.slice(0, SAMPLES).map(([input, expected], i) => (
            <section key={i} className="space-y-3">
              <h2 className="text-sm font-medium nb-text">Example {i + 1}</h2>
              <Block label="Input">{showInput(task, input)}</Block>
              <Block label="Output">{showOutput(task, input, expected)}</Block>
            </section>
          ))}

          <div className="space-y-3">
            <button onClick={() => setShowHints(!showHints)} className="nb-btn nb-btn-sm" aria-expanded={showHints}>
              {showHints ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              {showHints ? 'Hide the pattern' : 'Show the pattern'}
            </button>
            {showHints && (
              <div className="nb-card p-4 space-y-3 text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                <p>{pattern.approach}</p>
                <p>{pattern.watch}</p>
                <p className="nb-muted">Typical cost: {pattern.cost}</p>
              </div>
            )}
          </div>
        </div>

        {/* Editor and results */}
        <div className={`w-full md:w-1/2 flex flex-col overflow-hidden nb-panel nb-surface ${mobileTab === 'problem' ? 'hidden md:flex' : 'flex'}`}>
          <div className="nb-head !py-2">
            <span role="group" aria-label="Language" className="flex items-center gap-1">
              {LANGUAGES.map((l) => (
                <button key={l.id} aria-pressed={language === l.id} disabled={!!running} onClick={() => changeLanguage(l.id)} className="nb-tab">
                  {l.label}
                </button>
              ))}
            </span>
            <button onClick={reset} disabled={!!running} className="flex items-center gap-1 hover:underline underline-offset-4" title="Go back to the starter code">
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>

          <div className="h-[320px] md:h-auto md:flex-[3] md:min-h-[180px]">
            <Editor
              key={language}
              height="100%"
              language={language}
              value={code}
              onChange={changeCode}
              onMount={remeasureEditorFont}
              beforeMount={defineEditorTheme}
              theme="squidql"
              options={{ ...EDITOR_OPTIONS, tabSize: language === 'javascript' ? 2 : 4 }}
            />
          </div>

          <div
            className="p-3 flex items-center justify-end gap-3 nb-surface-2"
            style={{ borderTop: '1px solid var(--nb-ink)', borderBottom: '1px solid var(--nb-ink)' }}
          >
            <button onClick={() => run(false)} disabled={!!running} aria-busy={running === 'run'} className="nb-btn">
              <Play className="w-3.5 h-3.5 fill-current" />
              {running === 'run' ? 'Running…' : 'Run'}
            </button>
            <button onClick={() => run(true)} disabled={!!running} aria-busy={running === 'submit'} className="nb-btn nb-btn-primary">
              <Zap className="w-3.5 h-3.5 fill-current" />
              {running === 'submit' ? 'Checking…' : 'Submit'}
            </button>
          </div>

          <div aria-live="polite" className="min-h-64 md:min-h-[160px] md:flex-[2] overflow-y-auto p-4 space-y-4">
            {running ? (
              <p className="text-sm nb-muted">
                {LOADING[language]}
              </p>
            ) : !result ? (
              <p className="text-sm nb-muted">
                Run checks the {SAMPLES} examples. Submit checks all {task.cases.length} test cases and marks the problem solved when they pass. Your code runs in this browser and is saved on this
                device.
              </p>
            ) : result.error ? (
              <div className="nb-card overflow-hidden" style={{ borderColor: 'var(--nb-fail-edge)' }}>
                <div className="nb-head nb-head-fail">Your code did not run</div>
                <pre className="p-4 text-xs whitespace-pre-wrap nb-text">{result.error}</pre>
              </div>
            ) : (
              <>
                <div className="nb-card overflow-hidden" style={{ borderColor: allPassed ? 'var(--nb-pass-edge)' : 'var(--nb-fail-edge)' }}>
                  <div className={`nb-head ${allPassed ? 'nb-head-pass' : 'nb-head-fail'}`}>
                    <span className="flex items-center gap-2">
                      {allPassed ? <Check className="w-4 h-4 stroke-[3]" /> : <AlertTriangle className="w-4 h-4 stroke-[2.5]" />}
                      {allPassed ? (result.submitted ? 'All tests passed' : 'Examples passed') : 'Not correct yet'}
                    </span>
                    <span className="text-xs">
                      {passedCount}/{passed.length} passed
                    </span>
                  </div>
                  {allPassed && (
                    <div className="p-4 flex flex-wrap items-center gap-3 text-sm nb-text">
                      {result.submitted ? (
                        <>
                          <span className="flex-1 min-w-48">These tests are small. Submit on LeetCode as well to check the speed.</span>
                          <a href={leetcode} target="_blank" rel="noopener noreferrer" className="nb-btn nb-btn-sm">
                            LeetCode <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                          {onNext && (
                            <button onClick={onNext} className="nb-btn nb-btn-primary nb-btn-sm">
                              Next problem
                            </button>
                          )}
                        </>
                      ) : (
                        <span>Now submit to check all {task.cases.length} test cases.</span>
                      )}
                    </div>
                  )}
                </div>

                <div role="tablist" aria-label="Test cases" className="flex flex-wrap gap-2">
                  {passed.map((ok, i) => (
                    <button key={i} role="tab" aria-selected={selected === i} onClick={() => setSelected(i)} className={`nb-tab ${ok ? 'nb-tab-pass' : 'nb-tab-fail'}`}>
                      {ok ? '✓' : '✗'} Case {i + 1}
                    </button>
                  ))}
                </div>

                {current && (
                  <div className="space-y-3">
                    <Block label="Input">{showInput(task, task.cases[selected][0])}</Block>
                    <Block label="Expected">{showOutput(task, task.cases[selected][0], task.cases[selected][1])}</Block>
                    {current.error ? <Block label="Error">{current.error}</Block> : <Block label="Your output">{showOutput(task, task.cases[selected][0], current.output)}</Block>}
                    {current.log && <Block label="Printed">{current.log}</Block>}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
