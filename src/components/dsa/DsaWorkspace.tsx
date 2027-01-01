import React, { useEffect, useRef, useState } from 'react';
import Editor from '@monaco-editor/react';
import confetti from 'canvas-confetti';
import { AlertTriangle, Check, ExternalLink, FileText, ListOrdered, RotateCcw } from 'lucide-react';
import type { DsaPattern, DsaProblem } from '../../data/dsa';
import tasksJson from '../../data/dsaTasks.json';
import { runSolution } from '../../services/dsa/runner';
import { isCorrect, showInput, showOutput, starterCode } from '../../services/dsa/task';
import type { DsaLanguage, DsaTask, RunResult } from '../../services/dsa/types';
import { Fold, ProblemLinks, ProblemNav, RunButtons, Workspace } from '../common/Workspace';
import { Inline } from '../core/NoteBody';
import { EDITOR_OPTIONS, defineEditorTheme, remeasureEditorFont } from '../ide/editorSetup';

const TASKS = tasksJson as unknown as Record<string, DsaTask>;
const SAMPLES = 2;

const LANGUAGES: { id: DsaLanguage; label: string; file: string }[] = [
  { id: 'python', label: 'Python', file: 'py' },
  { id: 'java', label: 'Java', file: 'java' },
  { id: 'javascript', label: 'JavaScript', file: 'js' },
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
  isSolved: (slug: string) => boolean;
  onSolved: () => void;
  /** Name of the page that onBack opens. */
  backLabel: string;
  onBack: () => void;
  onOpen: (slug: string) => void;
  onPrev?: () => void;
  onNext?: () => void;
}

/** Problem on the left, code editor and test results on the right. Mount it with the slug as key. */
export const DsaWorkspace: React.FC<DsaWorkspaceProps> = ({ problem, pattern, position, total, isSolved, onSolved, backLabel, onBack, onOpen, onPrev, onNext }) => {
  const task = TASKS[problem.slug];
  const [language, setLanguage] = useState<DsaLanguage>(() => LANGUAGES.find((l) => l.id === read(LANGUAGE_KEY))?.id ?? 'python');
  const loadCode = (lang: DsaLanguage) => read(draftKey(problem.slug, lang)) ?? starterCode(task, lang);
  const [code, setCode] = useState(() => loadCode(language));
  const [running, setRunning] = useState<'run' | 'submit' | null>(null);
  const [result, setResult] = useState<(RunResult & { submitted: boolean }) | null>(null);
  const [selected, setSelected] = useState(0);
  const [tab, setTab] = useState('problem');
  const [output, setOutput] = useState<'sample' | 'result'>('sample');
  const [panelOpen, setPanelOpen] = useState(false);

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
    setOutput('result');
    setPanelOpen(true);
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

  const number = pattern.problems.findIndex((x) => x.slug === problem.slug) + 1;

  return (
    <Workspace
      tab={tab}
      onTab={setTab}
      tabs={[
        {
          id: 'problem',
          label: 'Problem',
          icon: FileText,
          content: (
            <article className="pb">
              <h1>{number}. {problem.title}</h1>
              <div className="pb-tags">
                <span className={`nb-diff nb-diff-${problem.difficulty.toLowerCase()}`}>{problem.difficulty}</span>
                <span className="nb-tag">{pattern.name}</span>
                <a href={leetcode} target="_blank" rel="noopener noreferrer" className="nb-tag hover:underline underline-offset-4">LeetCode <ExternalLink size={12} aria-hidden="true" /></a>
              </div>
              <p><Inline text={task.text} /></p>
              {task.cases.slice(0, SAMPLES).map(([input, expected], i) => (
                <section key={i}>
                  <h2>Example {i + 1}:</h2>
                  <div className="pb-io">
                    <p><b>Input:</b> {showInput(task, input).replace(/\n/g, ', ')}</p>
                    <p><b>Output:</b> {showOutput(task, input, expected)}</p>
                  </div>
                </section>
              ))}
              <h2>Stuck?</h2>
              <Fold title="Which pattern is it?"><p>{pattern.name}. {pattern.spot}</p></Fold>
              <Fold title="How does the pattern work?"><p>{pattern.approach}</p></Fold>
              <Fold title="What should I watch for?"><p>{pattern.watch}</p></Fold>
              <Fold title="What should it cost?"><p>Typical cost: {pattern.cost}</p></Fold>
            </article>
          ),
        },
        {
          id: 'topic',
          label: 'Topic',
          icon: ListOrdered,
          content: <ProblemLinks items={pattern.problems.map((x) => ({ key: x.slug, title: x.title, difficulty: x.difficulty, done: isSolved(x.slug), current: x.slug === problem.slug, open: () => onOpen(x.slug) }))} />,
        },
      ]}
      foot={<ProblemNav back={backLabel} onBack={onBack} position={position} total={total} onPrev={onPrev} onNext={onNext} />}
      file={`solution.${LANGUAGES.find((l) => l.id === language)!.file}`}
      fileNote={isSolved(problem.slug) && <span className="nb-diff nb-diff-easy"><Check size={12} aria-hidden="true" /> Solved</span>}
      tools={
        <>
          <select className="ws-lang" aria-label="Language" value={language} disabled={!!running} onChange={(e) => changeLanguage(e.target.value as DsaLanguage)}>
            {LANGUAGES.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
          </select>
          <RunButtons running={running} onRun={() => run(false)} onSubmit={() => run(true)} />
        </>
      }
      editor={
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
      }
      panel={{
        tabs: [{ id: 'sample', label: 'Sample' }, { id: 'result', label: 'Result' }],
        current: output,
        onPick: (id) => setOutput(id as 'sample' | 'result'),
        open: panelOpen,
        onOpen: setPanelOpen,
        content: output === 'sample' ? (
          <div className="space-y-4">
            {task.cases.slice(0, SAMPLES).map(([input, expected], i) => (
              <div key={i} className="space-y-3">
                <p className="nb-label">Case {i + 1}</p>
                <Block label="Input">{showInput(task, input)}</Block>
                <Block label="Expected">{showOutput(task, input, expected)}</Block>
              </div>
            ))}
          </div>
        ) : running ? (
          <p className="ws-empty">{LOADING[language]}</p>
        ) : !result ? (
          <div className="ws-empty">
            <b>You have not run your code yet</b>
            <p>Run checks the {SAMPLES} examples. Submit checks all {task.cases.length} test cases.</p>
          </div>
        ) : result.error ? (
          <div className="nb-box !border-[var(--nb-fail-edge)]">
            <div className="nb-head nb-head-fail">Your code did not run</div>
            <pre className="p-4 text-xs whitespace-pre-wrap nb-text">{result.error}</pre>
          </div>
        ) : (
          <div className="space-y-4">
            <div className={`ws-verdict ${allPassed ? 'is-pass' : 'is-fail'}`}>
              {allPassed ? <Check size={16} aria-hidden="true" /> : <AlertTriangle size={16} aria-hidden="true" />}
              <p>
                <b>{allPassed ? (result.submitted ? 'All tests passed' : 'Examples passed') : 'Not correct yet'}</b>
                {passedCount}/{passed.length} passed.{' '}
                {allPassed && (result.submitted ? 'These tests are small, so submit on LeetCode as well to check the speed.' : `Now submit to check all ${task.cases.length} test cases.`)}
              </p>
              {allPassed && result.submitted && onNext && <button onClick={onNext} className="nb-btn nb-btn-primary">Next problem</button>}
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
          </div>
        ),
      }}
      status={
        <>
          <span>Saved on this device</span>
          <button className="ap-icon" onClick={reset} disabled={!!running} aria-label="Reset to the starter code" title="Reset to the starter code"><RotateCcw size={14} /></button>
        </>
      }
    />
  );
};
