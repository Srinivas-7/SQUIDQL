import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Flame, Lightbulb, Target, Trophy, X, Zap } from 'lucide-react';
import type { NavPage } from '../layout/Navbar';
import type { QueryResult } from '../../types';
import { CHALLENGES } from '../../data/challenges';
import { DSA_SLUGS } from '../../data/dsa';
import { executeQuery } from '../../services/sqlEngine';
import { ResultTable } from '../ide/WorkspaceParts';
import { DEMO, DEMO_TABLES, TRACKS } from './homeContent';
import { Sql } from './Sql';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------------- Previews ------------------------------- */
/* Each preview is a text column (.sq-task, hidden on phones) and a visual (.sq-code). */

const EditorPreview: React.FC = () => {
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<QueryResult | null>(null);
  const runId = useRef(0);
  const ref = useRef<HTMLDivElement>(null);

  // Types the query into the editor, then runs it on the real SQLite engine.
  const play = useCallback(async () => {
    const id = ++runId.current;
    setResult(null);
    setBusy(true);
    if (!reducedMotion()) {
      for (let n = 0; n < DEMO.sql.length; n += 3) {
        setTyped(DEMO.sql.slice(0, n));
        await new Promise((r) => setTimeout(r, 22));
        if (runId.current !== id) return;
      }
    }
    setTyped(DEMO.sql);
    const res = await executeQuery(DEMO.sql, DEMO_TABLES);
    if (runId.current !== id) return;
    setResult(res);
    setBusy(false);
  }, []);

  // Plays by itself the first time it is on screen.
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          void play();
        }
      },
      { threshold: 0.3 }
    );
    io.observe(ref.current);
    return () => {
      io.disconnect();
      runId.current++;
    };
  }, [play]);

  return (
    <>
      <div className="sq-task">
        <small>Example task</small>
        <h3>{DEMO.label}</h3>
        <p>{DEMO.task}</p>
        {DEMO_TABLES.map((t) => (
          <React.Fragment key={t.name}>
            <h4>Table: {t.name}</h4>
            <ul>{t.columns.map((c) => <li key={c.name}>{c.name} <span>{c.type}</span></li>)}</ul>
          </React.Fragment>
        ))}
      </div>
      <div className="sq-code" ref={ref}>
        <div className="sq-code-bar">
          <span>query.sql</span>
          <button className="nb-btn nb-btn-white nb-btn-sm" disabled={busy} aria-busy={busy} onClick={() => void play()}>{busy ? 'Running' : 'Run'}</button>
        </div>
        <div className="sq-sql"><Sql text={typed} />{busy && <span className="sq-caret" />}</div>
        {result && (result.error ? <p>{result.error}</p> : <div className="sq-res"><ResultTable result={result} /></div>)}
      </div>
    </>
  );
};

const LEVELS = [...new Set(CHALLENGES.map((c) => c.section || ''))].map((s) => s.replace(/^LEVEL \d+: /, ''));

const PlansPreview: React.FC = () => (
  <>
    <div className="sq-task">
      <small>SQL 50</small>
      <h3>Five levels, in order</h3>
      <p>Start with simple filters and finish with interview questions.</p>
      <ol>{LEVELS.map((l) => <li key={l}>{l}</li>)}</ol>
    </div>
    <div className="sq-code">
      <div className="sq-code-bar"><span>Study plans</span></div>
      <dl className="sq-lines">
        {TRACKS.map((t) => <div key={t.name}><dt>{t.name}</dt><dd>{t.count} problems</dd></div>)}
      </dl>
    </div>
  </>
);

const CASES: [string, boolean][] = [
  ['Sample data', true],
  ['Larger dataset', true],
  ['Shuffled rows', true],
  ['NULL values', true],
  ['Ties and duplicates', false],
];

const TestsPreview: React.FC = () => (
  <>
    <div className="sq-task">
      <small>Example submission</small>
      <h3>Who has the highest salary?</h3>
      <p>The query used LIMIT 1, so it misses the second person when two salaries tie.</p>
      <h4>Expected</h4>
      <div className="sq-res"><ResultTable result={{ columns: ['name', 'salary'], values: [['Alex', 145000], ['Omar', 145000]] }} /></div>
      <h4>Your output</h4>
      <div className="sq-res"><ResultTable result={{ columns: ['name', 'salary'], values: [['Alex', 145000]] }} /></div>
    </div>
    <div className="sq-code">
      <div className="sq-code-bar"><span>Test cases</span><small>4 / 5 passed</small></div>
      <dl className="sq-lines">
        {CASES.map(([name, ok]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd className={ok ? 'pass' : 'fail'}>{ok ? <Check size={14} aria-hidden="true" /> : <X size={14} aria-hidden="true" />}{ok ? 'Passed' : 'Failed'}</dd>
          </div>
        ))}
      </dl>
    </div>
  </>
);

const FIRST = CHALLENGES[0];

const HintsPreview: React.FC = () => (
  <>
    <div className="sq-task">
      <small>Problem 1 · {FIRST.difficulty}</small>
      <h3>{FIRST.title}</h3>
      <p>{FIRST.description.split('\n\n')[0]}</p>
    </div>
    <div className="sq-code">
      <div className="sq-code-bar"><span>Need a hint?</span></div>
      <div className="sq-notes">
        {FIRST.hints.map((h, i) => <p key={h}><b>Hint {i + 1}</b>{h}</p>)}
        <p><b><Lightbulb size={14} aria-hidden="true" /> Why</b>{FIRST.explanation}</p>
      </div>
    </div>
  </>
);

const STATS = [
  { icon: Target, label: 'Solved', value: '18' },
  { icon: Zap, label: 'Total XP', value: '2400' },
  { icon: Flame, label: 'Current streak', value: '6d' },
  { icon: Trophy, label: 'Best streak', value: '11d' },
];

const DashboardPreview: React.FC = () => (
  <>
    <div className="sq-task">
      <small>Dashboard</small>
      <h3>Pick up where you left off</h3>
      <p>Solved problems and unfinished drafts are saved in your browser, with no account.</p>
      <p>Sign in with Google to see the same progress on every device.</p>
    </div>
    <div className="sq-code">
      <div className="sq-code-bar"><span>Example progress</span></div>
      <div className="sq-statgrid">
        {STATS.map((s) => <div key={s.label}><s.icon size={18} aria-hidden="true" /><b>{s.value}</b><small>{s.label}</small></div>)}
      </div>
      <div className="sq-meter"><span>SQL 50 progress</span><span>18 / 50</span></div>
      <div className="nb-progress"><span style={{ width: '36%' }} /></div>
    </div>
  </>
);

const Kw: React.FC<{ children: string }> = ({ children }) => <span className="kw">{children}</span>;

const DsaPreview: React.FC = () => (
  <>
    <div className="sq-task">
      <small>Example problem · Easy</small>
      <h3>Two Sum</h3>
      <p>Return the positions of the two different items that add up to the target.</p>
      <h4>Input</h4>
      <p>nums = [2, 7, 11, 15], target = 9</p>
      <h4>Output</h4>
      <p>[0, 1]</p>
    </div>
    <div className="sq-code">
      <div className="sq-code-bar"><span>Python</span><small>5 / 5 passed</small></div>
      <div className="sq-sql">
        <Kw>class</Kw>{' Solution:\n    '}<Kw>def</Kw>{' twoSum(self, nums, target):\n        seen = {}\n        '}<Kw>for</Kw>{' i, x '}<Kw>in</Kw>{' enumerate(nums):\n            '}
        <Kw>if</Kw>{' target - x '}<Kw>in</Kw>{' seen:\n                '}<Kw>return</Kw>{' [seen[target - x], i]\n            seen[x] = i'}
      </div>
      <dl className="sq-lines">
        <div><dt>All tests</dt><dd className="pass"><Check size={14} aria-hidden="true" />Passed</dd></div>
      </dl>
    </div>
  </>
);

const CorePreview: React.FC = () => (
  <>
    <div className="sq-task">
      <small>Core Subjects</small>
      <h3>Four subjects interviews ask about</h3>
      <p>Each one has short notes, interview questions and a quiz.</p>
      <ul>
        <li>Object-Oriented Programming</li>
        <li>DBMS</li>
        <li>Operating Systems</li>
        <li>Computer Networks</li>
      </ul>
    </div>
    <div className="sq-code">
      <div className="sq-code-bar"><span>Interview questions</span></div>
      <div className="sq-notes">
        <p><b>OOP</b>How is overloading not overriding?</p>
        <p><b>DBMS</b>Why can an index slow down writes?</p>
        <p><b>OS</b>What must be true for a deadlock?</p>
        <p><b>Networks</b>What happens when you open a site?</p>
      </div>
    </div>
  </>
);

/* --------------------------------- Tour --------------------------------- */

interface Feature {
  name: string;
  hint: string;
  title: string;
  body: string;
  cta: string;
  page: NavPage;
  questionId?: number;
  Preview: React.FC;
}

const FEATURES: Feature[] = [
  { name: 'SQL code editor', hint: 'Write and run queries in your browser', title: 'A real database, in one tab', body: 'SQLite runs inside your browser, so every query is real.', cta: 'Open the editor', page: 'questions', questionId: 1, Preview: EditorPreview },
  { name: 'DSA code editor', hint: `${DSA_SLUGS.length} problems in Python, Java or JavaScript`, title: 'Solve DSA problems here', body: 'Write code, run the tests, then open the same problem on LeetCode.', cta: 'Open the DSA sheet', page: 'dsa', Preview: DsaPreview },
  { name: 'Core subjects', hint: 'OOP, DBMS, OS and Networks', title: 'Revise core subjects', body: 'Short notes with interview questions and a quiz for each subject.', cta: 'Open the notes', page: 'core', Preview: CorePreview },
  { name: 'SQL study plans', hint: `${TRACKS.length} tracks for every stage`, title: 'SQL study plans', body: 'Follow SQL 50, or practice in the style of the sites you know.', cta: 'Explore tracks', page: 'resources', Preview: PlansPreview },
  { name: 'Test cases', hint: 'Up to 10 datasets per problem', title: 'Test cases that catch mistakes', body: 'See your output next to the expected one when a case fails.', cta: 'Try a problem', page: 'questions', questionId: 4, Preview: TestsPreview },
  { name: 'Hints', hint: 'A nudge when you get stuck', title: 'Hints and explanations', body: 'Open a hint when you need it, and see why the answer is right.', cta: 'Browse problems', page: 'questions', Preview: HintsPreview },
  { name: 'Progress dashboard', hint: 'Streaks, XP and solved problems', title: 'Progress dashboard', body: 'Track what you solved, your XP and your streak.', cta: 'Open dashboard', page: 'profile', Preview: DashboardPreview },
];

/**
 * The section stays in place while the page scrolls through it, and each
 * stretch of scrolling shows the next feature. On very short windows the CSS
 * turns pinning off, and the list works as plain buttons.
 */
export const FeatureTour: React.FC<{ onNavigate: (page: NavPage, questionId?: number) => void }> = ({ onNavigate }) => {
  const [active, setActive] = useState(0);
  const tour = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);

  /** Pixels of scrolling the pinned section lasts for. Zero when not pinned. */
  const travel = () => (tour.current && pin.current ? tour.current.offsetHeight - pin.current.offsetHeight : 0);

  useEffect(() => {
    const onScroll = () => {
      const distance = travel();
      if (!tour.current || distance < 100) return;
      const done = -tour.current.getBoundingClientRect().top / distance;
      setActive(Math.min(FEATURES.length - 1, Math.max(0, Math.floor(done * FEATURES.length))));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // On phones the list is one sideways row: keep the active name in view.
  useEffect(() => {
    const item = list.current?.children[active] as HTMLElement | undefined;
    if (item) list.current!.scrollTo({ left: item.offsetLeft - 16 });
  }, [active]);

  const pick = (i: number) => {
    const distance = travel();
    if (!tour.current || distance < 100) return setActive(i);
    const top = tour.current.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + ((i + 0.5) / FEATURES.length) * distance });
  };

  const f = FEATURES[active];

  return (
    <section className="sq-tour" id="features" ref={tour} style={{ '--steps': FEATURES.length } as React.CSSProperties}>
      <div className="sq-pin" ref={pin}>
        <div className="sq-wrap">
          <div className="sq-sechead big">
            <h2>Everything you need to get interview ready</h2>
            <p>SQL, DSA and core subjects, all in one place.</p>
          </div>
          <div className="sq-rounds">
            <div className="sq-roundlist" ref={list}>
              {FEATURES.map((x, i) => (
                <button key={x.name} className="sq-round" aria-pressed={active === i} onClick={() => pick(i)}>
                  <span>{x.name}{active === i && <ArrowRight size={16} aria-hidden="true" />}</span>
                  <small>{x.hint}</small>
                </button>
              ))}
            </div>
            <div className="sq-panel sq-live">
              <div className="sq-live-top" key={f.name}><f.Preview /></div>
              <div className="sq-live-foot">
                <div><h3>{f.title}</h3><p>{f.body}</p></div>
                <button className="nb-btn nb-btn-sm" onClick={() => onNavigate(f.page, f.questionId)}>{f.cta}</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
