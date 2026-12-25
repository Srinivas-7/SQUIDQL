import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, ChevronRight } from 'lucide-react';
import type { NavPage } from '../layout/Navbar';
import type { QueryResult } from '../../types';
import { ALL_CHALLENGES } from '../../data/challenges';
import { executeQuery } from '../../services/sqlEngine';
import { Reveal } from '../common/Reveal';
import { ResultTable } from '../ide/WorkspaceParts';
import { CLAUSES, DEMOS, DEMO_TABLES, FAQS, TRACKS } from './homeContent';
import './home.css';

interface HomeViewProps {
  onNavigate: (page: NavPage, questionId?: number, trackId?: string) => void;
}

const TOTAL = ALL_CHALLENGES.length;

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const KEYWORDS = /\b(SELECT|DISTINCT|FROM|WHERE|GROUP BY|ORDER BY|PARTITION BY|LEFT JOIN|JOIN|ON|HAVING|AS|OVER|DESC|LIMIT|OFFSET|BETWEEN|AND|IS NULL|EXISTS|COUNT|SUM|AVG|RANK)\b/;

const Sql: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(KEYWORDS).map((part, i) => (i % 2 ? <span key={i} className="kw">{part}</span> : part))}
  </>
);

const Tape: React.FC<{ color: 'green' | 'orange' | 'purple' | 'teal' }> = ({ color }) => (
  <span className="sq-tape" aria-hidden="true" style={{ '--tape': `var(--tape-${color})` } as React.CSSProperties} />
);

/** Calls back once, the first time the element is on screen. */
function useOnSeen(onSeen: () => void) {
  const ref = useRef<HTMLDivElement | null>(null);
  const cb = useRef(onSeen);
  cb.current = onSeen;
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          cb.current();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return ref;
}

/* ------------------------------ Live query ------------------------------ */

const LiveQuery: React.FC<{ onOpen: () => void }> = ({ onOpen }) => {
  const [active, setActive] = useState(0);
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<QueryResult | null>(null);
  const runId = useRef(0);
  const demo = DEMOS[active];
  const tables = DEMO_TABLES.filter((t) => demo.sql.includes(t.name));

  // Types the query into the editor, then runs it on the real SQLite engine.
  const play = useCallback(async (index: number) => {
    const id = ++runId.current;
    const { sql } = DEMOS[index];
    setActive(index);
    setResult(null);
    setBusy(true);
    if (!reducedMotion()) {
      for (let n = 0; n < sql.length; n += 3) {
        setTyped(sql.slice(0, n));
        await new Promise((r) => setTimeout(r, 22));
        if (runId.current !== id) return;
      }
    }
    setTyped(sql);
    const res = await executeQuery(sql, DEMO_TABLES);
    if (runId.current !== id) return;
    setResult(res);
    setBusy(false);
  }, []);

  useEffect(() => () => { runId.current++; }, []);
  const ref = useOnSeen(() => void play(0));

  return (
    <div className="sq-rounds" ref={ref}>
      <div className="sq-roundlist">
        {DEMOS.map((d, i) => (
          <button key={d.label} className="sq-round" aria-pressed={active === i} onClick={() => void play(i)}>
            <span>{d.label}{active === i && <ArrowRight size={16} aria-hidden="true" />}</span>
            <small>{d.task}</small>
          </button>
        ))}
      </div>

      <div className="sq-panel sq-live">
        <div className="sq-live-top">
          <div className="sq-task">
            <small>Live query · Problem {active + 1}</small>
            <h3>{demo.label}</h3>
            <p>{demo.task}</p>
            <h4>Tables</h4>
            {tables.map((t) => (
              <p key={t.name}>{t.name}: {t.columns.map((c) => c.name).join(', ')}</p>
            ))}
            <div aria-live="polite">
              {result && (
                <>
                  <h4>Result · {result.rowCount} {result.rowCount === 1 ? 'row' : 'rows'} in {Math.max(1, Math.round(result.executionTimeMs))}ms</h4>
                  {result.error ? <p>{result.error}</p> : <div className="sq-res"><ResultTable result={result} /></div>}
                </>
              )}
            </div>
          </div>
          <div className="sq-code">
            <div className="sq-code-bar">
              <span>SQLite</span>
              <button className="sq-btn sq-btn-white sq-btn-sm" disabled={busy} onClick={() => void play(active)}>{busy ? 'Running' : 'Run'}</button>
            </div>
            <div className="sq-sql"><Sql text={typed} />{busy && <span className="sq-caret" />}</div>
          </div>
        </div>
        <div className="sq-live-foot">
          <div>
            <h3>A real database, in one tab</h3>
            <p>SQLite runs inside your browser, so every query here is real.</p>
          </div>
          <button className="sq-btn sq-btn-neutral sq-btn-sm" onClick={onOpen}>Open the editor</button>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------- Clauses -------------------------------- */

const Clauses: React.FC<{ onPractice: (id: number) => void }> = ({ onPractice }) => {
  const [picked, setPicked] = useState(0);
  const clause = CLAUSES[picked];
  return (
    <div className="sq-panel sq-clauses">
      <div className="sq-lab">Pick a clause</div>
      <div className="sq-pills">
        {CLAUSES.map((c, i) => (
          <button key={c.name} className="sq-pill" aria-pressed={picked === i} onClick={() => setPicked(i)}>{c.name}</button>
        ))}
      </div>
      <div className="sq-sheet">
        <Tape color="purple" />
        <header><h3>{clause.name}</h3><span>{clause.hint}</span></header>
        <p className="sq-said">{clause.question}</p>
        <div className="sq-sql"><Sql text={clause.sql} /></div>
        <div className="sq-acts">
          <button className="sq-btn sq-btn-white sq-btn-sm" onClick={() => onPractice(clause.questionId)}>Practice {clause.name}</button>
          <button className="sq-btn sq-btn-neutral sq-btn-sm" onClick={() => setPicked((picked + 1) % CLAUSES.length)}>Next clause</button>
        </div>
      </div>
    </div>
  );
};

/* --------------------------------- Page --------------------------------- */

const SectionHead: React.FC<{ title: string; note: string; big?: boolean }> = ({ title, note, big }) => (
  <Reveal className={`sq-sechead ${big ? 'big' : ''}`}>
    <h2>{title}</h2>
    <p>{note}</p>
  </Reveal>
);

const Tick = () => <Check size={16} className="ok" aria-label="passed" />;

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate }) => {
  const problem = (id: number) => onNavigate('questions', id);
  const openTrack = (id: string) => (id ? onNavigate('resources', undefined, id) : onNavigate('questions'));

  return (
    <div>
      {/* Hero */}
      <section className="sq-hero">
        <div className="sq-wrap">
          <h1>From SELECT to window functions<br /><span className="sq-script">everything</span> you need, all in one place.</h1>
          <p>Read a real task, write the query and run it in your browser. Nothing to install, no account needed.</p>
          <div className="sq-cta">
            <button className="sq-btn sq-btn-brand" onClick={() => problem(1)}>Start solving <ArrowRight className="go" size={20} strokeWidth={1.5} /></button>
            <button className="sq-btn sq-btn-line" onClick={() => onNavigate('resources')}>Explore tracks</button>
          </div>
          <div className="sq-stats">
            <span><b>{TOTAL}</b>SQL problems</span>
            <span><b>{TRACKS.length}</b>practice tracks</span>
            <span><b>Up to 10</b>test cases per problem</span>
          </div>

          <div className="sq-papers" id="how">
            <article className="sq-paper">
              <Tape color="green" />
              <h2>Read the task</h2>
              <p>Which employees earn more than the company average?</p>
              <dl>
                <div><dt>id</dt><dd>INTEGER</dd></div>
                <div><dt>name</dt><dd>TEXT</dd></div>
                <div><dt>team</dt><dd>TEXT</dd></div>
                <div><dt>salary</dt><dd>INTEGER</dd></div>
              </dl>
            </article>
            <article className="sq-paper">
              <Tape color="orange" />
              <h2>Write your query</h2>
              <p>A full SQL editor. Drafts save as you type.</p>
              <pre>{'SELECT name, salary\nFROM employees\nWHERE salary > (\n  SELECT AVG(salary)\n  FROM employees\n);'}</pre>
            </article>
            <article className="sq-paper">
              <Tape color="purple" />
              <h2>Run it</h2>
              <p>On the sample data, as often as you like.</p>
              <dl>
                <div><dt>Priya</dt><dd>138000</dd></div>
                <div><dt>Alex</dt><dd>145000</dd></div>
                <div><dt>Elena</dt><dd>130000</dd></div>
              </dl>
            </article>
            <article className="sq-paper">
              <Tape color="teal" />
              <h2>Submit</h2>
              <p>Checked against up to 10 datasets.</p>
              <dl>
                <div><dt>Sample data</dt><dd><Tick /></dd></div>
                <div><dt>Empty table</dt><dd><Tick /></dd></div>
                <div><dt>NULL values</dt><dd><Tick /></dd></div>
                <div><dt>Tied rows</dt><dd><Tick /></dd></div>
              </dl>
              <span className="sq-hand">Accepted!</span>
            </article>
          </div>
        </div>
      </section>

      {/* Live query */}
      <section className="sq-sec" id="playground">
        <div className="sq-wrap">
          <SectionHead big title="Name the question. Watch the query run" note="Pick one and see it run for real, right on this page." />
          <LiveQuery onOpen={() => problem(1)} />
        </div>
      </section>

      {/* Clauses */}
      <section className="sq-sec" id="clauses">
        <div className="sq-wrap">
          <SectionHead title="Practice one clause at a time." note="Every query is a few clauses put together." />
          <Clauses onPractice={problem} />
        </div>
      </section>

      {/* Tracks */}
      <section className="sq-sec" id="tracks">
        <div className="sq-wrap">
          <SectionHead title={`${TRACKS.length} tracks. Switch anytime.`} note="Your progress counts everywhere." />
          <div className="sq-panel sq-grid">
            {TRACKS.map((t) => (
              <button key={t.name} className="sq-card" onClick={() => openTrack(t.id)}>
                <span>
                  <b>{t.name}{!t.id && <span className="hot">Start here</span>}</b>
                  <small>{t.count} problems{t.note ? ` · ${t.note}` : ''}</small>
                </span>
                <span className="open">Explore <ArrowRight size={14} aria-hidden="true" /></span>
              </button>
            ))}
            <button className="sq-card" onClick={() => onNavigate('resources')}>
              <span><b>Browse every track</b><small>{TOTAL} problems all together</small></span>
              <span className="open">Open <ArrowUpRight size={14} aria-hidden="true" /></span>
            </button>
          </div>
        </div>
      </section>

      {/* No setup */}
      <section className="sq-sec" id="private">
        <div className="sq-wrap">
          <SectionHead title="Free to learn. Nothing to set up." note="Queries run on your own machine." />
          <div className="sq-panel sq-grid">
            {[
              ['No account', 'Open a problem and type. No sign-up, no email.'],
              ['Nothing to install', 'SQLite is built into the page. No server, no connection string.'],
              ['Sync if you want', 'Sign in with Google to keep your streak on every device.'],
            ].map(([title, body]) => (
              <article key={title} className="sq-card"><span><b>{title}</b><small>{body}</small></span></article>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="sq-sec" id="faq">
        <div className="sq-wrap">
          <SectionHead title="FAQs" note="Questions, answered." />
          <div className="sq-panel sq-faq">
            {FAQS.map(([q, a]) => (
              <details key={q}><summary>{q}<ChevronRight size={16} aria-hidden="true" /></summary><p>{a}</p></details>
            ))}
          </div>
        </div>
      </section>

      {/* Closing panel */}
      <div className="sq-wrap">
        <div className="sq-panel sq-end">
          <h2>Stop reading about SQL. Start writing it.</h2>
          <p>Open the first problem and have a query running in under a minute.</p>
          <div className="sq-acts">
            <button className="sq-btn sq-btn-white sq-btn-sm" onClick={() => problem(1)}>Open the editor</button>
            <button className="sq-btn sq-btn-neutral sq-btn-sm" onClick={() => onNavigate('resources')}>Explore tracks</button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="sq-foot">
        <div className="sq-wrap sq-fgrid">
          <div>
            <h2>Learn</h2>
            <ul>
              <li><a href="#how">How it works</a></li>
              <li><a href="#playground">Live query</a></li>
              <li><a href="#clauses">Clauses</a></li>
              <li><a href="#faq">FAQs</a></li>
            </ul>
          </div>
          <div>
            <h2>SQL 50</h2>
            <ul>
              <li><button onClick={() => problem(1)}>Foundations</button></li>
              <li><button onClick={() => problem(11)}>Joins</button></li>
              <li><button onClick={() => problem(53)}>Subqueries</button></li>
              <li><button onClick={() => problem(41)}>Interview arena</button></li>
            </ul>
          </div>
          <div>
            <h2>Tracks</h2>
            <ul>
              {['leetcode-50', 'hackerrank-sql', 'datalemur-sql'].map((id) => (
                <li key={id}><button onClick={() => openTrack(id)}>{TRACKS.find((t) => t.id === id)!.name}</button></li>
              ))}
              <li><button onClick={() => onNavigate('resources')}>All tracks</button></li>
            </ul>
          </div>
          <div>
            <h2>Account</h2>
            <ul>
              <li><button onClick={() => onNavigate('profile')}>Dashboard</button></li>
              <li><button onClick={() => onNavigate('login')}>Sign in</button></li>
            </ul>
          </div>
          <div>
            <span className="tn-logo"><img src="/squidql.png" alt="" /><span>squid<b>QL</b></span></span>
            <p>Free SQL practice in your browser. Write it. Run it. Prove it.</p>
            <p>Copyright © {new Date().getFullYear()} SquidQL</p>
          </div>
        </div>
        <div className="sq-giant" aria-hidden="true">squidQL</div>
      </footer>
    </div>
  );
};
