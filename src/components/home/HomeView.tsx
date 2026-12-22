import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDownWideNarrow,
  BarChart3,
  BookOpen,
  CalendarDays,
  Check,
  Filter,
  FolderTree,
  Group,
  Layers,
  ListFilter,
  Medal,
  Merge,
  Parentheses,
  PenLine,
  Play,
  Send,
  Table2,
  TrendingUp,
  UserX,
} from 'lucide-react';
import type { NavPage } from '../layout/Navbar';
import type { QueryResult } from '../../types';
import { ALL_CHALLENGES } from '../../data/challenges';
import { executeQuery } from '../../services/sqlEngine';
import { Reveal } from '../common/Reveal';
import { CLAUSES, DEMOS, DEMO_TABLES, FAQS, TRACKS } from './homeContent';
import { Arrow, PassSticker, Plane, TableSticker, TOPICS } from './HomeArt';
import './home.css';

interface HomeViewProps {
  onNavigate: (page: NavPage, questionId?: number, trackId?: string) => void;
}

const TOTAL = ALL_CHALLENGES.length;
const TRACK_TOTAL = TRACKS.length;

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const KEYWORDS = /\b(SELECT|DISTINCT|FROM|WHERE|GROUP BY|ORDER BY|PARTITION BY|LEFT JOIN|JOIN|ON|HAVING|AS|OVER|DESC|LIMIT|OFFSET|BETWEEN|AND|IS NULL|EXISTS|COUNT|SUM|AVG|RANK)\b/;

const Sql: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(KEYWORDS).map((part, i) => (i % 2 ? <span key={i} className="kw">{part}</span> : part))}
  </>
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
      { threshold: 0.35 }
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return ref;
}

const Mark = () => (
  <span className="sq-mark">
    <img src="/squidql-ink.png" alt="" />
  </span>
);

/* ------------------------------ Live query ------------------------------ */

const RIBBONS = [
  { cls: '', style: { left: 0, top: 40, transform: 'rotate(-4deg)' }, icon: Medal },
  { cls: 'alt', style: { left: 40, top: 200, transform: 'rotate(3deg)' }, icon: BarChart3 },
  { cls: 'gold', style: { left: 10, top: 360, transform: 'rotate(-2deg)' }, icon: UserX },
  { cls: 'alt', style: { right: 0, top: 70, transform: 'rotate(4deg)' }, icon: TrendingUp },
  { cls: 'gold', style: { right: 34, top: 230, transform: 'rotate(-3deg)' }, icon: CalendarDays },
  { cls: '', style: { right: 8, top: 390, transform: 'rotate(2deg)' }, icon: ArrowDownWideNarrow },
];

const LiveQuery: React.FC = () => {
  const [active, setActive] = useState(0);
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<QueryResult | null>(null);
  const runId = useRef(0);

  // Types the query into the composer, then runs it on the real SQLite engine.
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
    <div className="sq-camp" ref={ref}>
      {RIBBONS.map((r, i) => (
        <button key={DEMOS[i].label} className={`sq-ribbon ${r.cls}`} style={r.style} aria-pressed={active === i} onClick={() => void play(i)}>
          <span className="ic"><r.icon size={16} /></span>
          {DEMOS[i].label}
        </button>
      ))}

      <div className="sq-mac">
        <div className="sq-mac-bar"><i /><i /><i /></div>
        <div className="sq-notch">
          <span className={`sq-bars ${busy ? 'on' : ''}`}><i /><i /><i /><i /><i /></span>
          <span>{busy ? 'running' : 'ready'}</span>
        </div>
        <div className="sq-chat">
          <div className="sq-msg">
            <span className="sq-av"><BookOpen size={16} /></span>
            <div>
              <b>Your task</b>
              <p>{DEMOS[active].task}</p>
            </div>
          </div>
          <div className="sq-msg" aria-live="polite">
            {result && (
              <>
                <span className="sq-av dark"><Table2 size={16} /></span>
                <div>
                  <b>SQLite</b>
                  <small>{result.rowCount} {result.rowCount === 1 ? 'row' : 'rows'} in {Math.max(1, result.executionTimeMs)}ms</small>
                  {result.error ? (
                    <p>{result.error}</p>
                  ) : (
                    <div className="sq-res">
                      <table>
                        <thead><tr>{result.columns.map((c) => <th key={c}>{c}</th>)}</tr></thead>
                        <tbody>
                          {result.values.map((row, i) => (
                            <tr key={i}>{row.map((v, j) => <td key={j}>{String(v)}</td>)}</tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
          <div className="sq-composer"><Sql text={typed} />{busy && <span className="sq-caret" />}</div>
        </div>
      </div>

      <div className="sq-hint">
        <button className="sq-kbd" disabled={busy} onClick={() => void play(active)}>Run</button>
        Runs for real, right here
      </div>
    </div>
  );
};

/* --------------------------------- Dial --------------------------------- */

const PARTS = [
  { name: 'Read', sub: 'the task', icon: BookOpen, left: '50%', top: '11%' },
  { name: 'Write', sub: 'your query', icon: PenLine, left: '89%', top: '50%' },
  { name: 'Run', sub: 'on sample data', icon: Play, left: '50%', top: '89%' },
  { name: 'Submit', sub: 'to test cases', icon: Send, left: '11%', top: '50%' },
];
const STEPS = [
  'Read a plain-English task with its tables and the exact output you need.',
  'Write your query in a full SQL editor. Drafts save as you type.',
  'Run it on the sample data as often as you like.',
  'Submit it against up to 10 test datasets. Fix what fails, side by side.',
];
const ORBIT = 2 * Math.PI * 172;

const Dial: React.FC<{ onTry: () => void }> = ({ onTry }) => {
  const [step, setStep] = useState(0);
  const timer = useRef(0);

  const play = () => {
    clearInterval(timer.current);
    if (reducedMotion()) return setStep(4);
    setStep(0);
    let n = 0;
    timer.current = window.setInterval(() => {
      setStep(++n);
      if (n === 4) clearInterval(timer.current);
    }, 750);
  };
  useEffect(() => () => clearInterval(timer.current), []);
  const ref = useOnSeen(play);

  return (
    <div className="sq-dial-wrap" ref={ref}>
      <div className="sq-dial" aria-hidden="true">
        <svg viewBox="0 0 440 440">
          <circle className="track" cx="220" cy="220" r="172" />
          <circle className="inner" cx="220" cy="220" r="118" />
          <circle className="orbit" cx="220" cy="220" r="172" transform="rotate(-90 220 220)" strokeDasharray={ORBIT} strokeDashoffset={ORBIT * (1 - step / 4)} />
        </svg>
        <div className={`sq-core ${step === 4 ? 'done' : ''}`}><img src="/squidql-ink.png" alt="" /></div>
        {PARTS.map((p, i) => (
          <div key={p.name} className={`sq-part ${step > i ? 'on' : ''}`} style={{ left: p.left, top: p.top }}>
            <span className="pi"><p.icon size={24} /></span>
            <span className="lb"><b>{p.name}</b><small>{p.sub}</small></span>
          </div>
        ))}
      </div>

      <div className="sq-steps-card">
        <h3 className="sq-q">“Which employees earn more than the company average?”</h3>
        <ol className="sq-steps">
          {STEPS.map((s, i) => (
            <li key={s} className={step > i ? 'on' : ''}><span className="n">{i + 1}</span>{s}</li>
          ))}
        </ol>
        <div className="sq-acts">
          <button className="sq-btn sq-btn-dark" onClick={play}>Play it again</button>
          <button className="sq-ulink" onClick={onTry}>Try it yourself</button>
        </div>
      </div>
    </div>
  );
};

/* ----------------------------- Clause tiles ----------------------------- */

const CLAUSE_ICONS = [Filter, ArrowDownWideNarrow, Group, ListFilter, Merge, Parentheses, Check, Layers];

const Clauses: React.FC<{ onPractice: (id: number) => void }> = ({ onPractice }) => {
  const [picked, setPicked] = useState(0);
  const clause = CLAUSES[picked];
  return (
    <div className="sq-market">
      <Reveal className="sq-tiles">
        {CLAUSES.map((c, i) => {
          const Icon = CLAUSE_ICONS[i];
          return (
            <button key={c.name} className="sq-tile" aria-pressed={picked === i} aria-label={`${c.name}: ${c.hint}`} onClick={() => setPicked(i)}>
              <span className="sq-turn">
                <span className="sq-face"><Icon size={26} /><b>{c.name}</b></span>
                <span className="sq-face back"><span>“{c.hint}”</span><b>{c.name}</b></span>
              </span>
            </button>
          );
        })}
      </Reveal>
      <Reveal className="sq-preview" delay={120}>
        <div className="sq-lab">The question</div>
        <p className="sq-said">“{clause.question}”</p>
        <div className="sq-lab">The query</div>
        <div className="sq-out"><Sql text={clause.sql} /></div>
        <div className="sq-acts">
          <button className="sq-btn sq-btn-dark" onClick={() => onPractice(clause.questionId)}>Practice {clause.name}</button>
          <button className="sq-btn sq-btn-line" onClick={() => setPicked((picked + 1) % CLAUSES.length)}>Next clause</button>
        </div>
      </Reveal>
    </div>
  );
};

/* --------------------------------- Page --------------------------------- */

const Heading: React.FC<{ kicker: string; children: React.ReactNode; lede?: string }> = ({ kicker, children, lede }) => (
  <div className="sq-center">
    <Reveal className="sq-kicker">{kicker}</Reveal>
    <Reveal delay={80}><h2 className="sq-title">{children}</h2></Reveal>
    {lede && <Reveal delay={160}><p className="sq-lede">{lede}</p></Reveal>}
  </div>
);

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate }) => {
  const problem = (id: number) => onNavigate('questions', id);
  const openTrack = (id: string) => (id ? onNavigate('resources', undefined, id) : onNavigate('questions'));
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView();

  return (
    <div className="sq-home">
      {/* Hero */}
      <section className="sq-hero">
        <div className="sq-poster">
          <Plane />
          <div className="sq-sticker sq-s1" aria-hidden="true"><span className="frame" /><TableSticker /></div>
          <Arrow className="sq-arrow sq-a1" />
          <div className="sq-sticker sq-s2" aria-hidden="true"><span className="frame" /><PassSticker /></div>
          <Arrow className="sq-arrow sq-a2" flip />

          <div className="sq-meet">MEET</div>
          <h1 className="sq-word-box" aria-label="SquidQL">
            <span className="sq-guides" aria-hidden="true">
              <i className="h" style={{ top: '13%' }} /><i className="h" style={{ bottom: '13%' }} />
              <i className="v" style={{ left: '6%' }} /><i className="v" style={{ left: '30%' }} />
              <i className="v" style={{ left: '66%' }} /><i className="v" style={{ left: '94%' }} />
              <i className="slash" />
            </span>
            <span className="sq-word" aria-hidden="true">
              <span className="sq-ch" style={{ animationDelay: '.15s' }}>S</span>
              <span className="sq-ring"><img src="/squidql-ink.png" alt="" /></span>
              {[...'UIDQL'].map((c, i) => (
                <span key={i} className="sq-ch" style={{ animationDelay: `${0.29 + i * 0.07}s` }}>{c}</span>
              ))}
            </span>
          </h1>
          <br />
          <p className="sq-tag">Stop reading. <span className="sq-em">Start querying.</span></p>
          <div className="sq-cta">
            <button className="sq-btn sq-btn-dark" onClick={() => problem(1)}><Play size={15} fill="currentColor" /> Start solving free</button>
            <button className="sq-btn sq-btn-line" onClick={() => onNavigate('questions')}><Table2 size={16} /> Problems</button>
            <button className="sq-btn sq-btn-line" onClick={() => onNavigate('resources')}><FolderTree size={16} /> Tracks</button>
            <button className="sq-ulink" onClick={() => scrollTo('how')}>See how it works</button>
          </div>
          <p className="sq-note">{TOTAL} SQL problems with real test cases. Nothing to install, no account needed.</p>
        </div>

        <div className="sq-stage">
          <div className="sq-horizon" />
          {TOPICS.map((t, i) => (
            <button
              key={t.label}
              className="sq-topic"
              aria-label={t.label}
              onClick={() => problem(t.questionId)}
              style={{ '--x': `${t.x}px`, '--y': `${t.y}px`, '--r': `${t.r}deg`, animationDelay: `${0.05 + i * 0.07}s` } as React.CSSProperties}
            >
              <svg viewBox="0 0 76 76" aria-hidden="true">{t.art}</svg>
              <span className="tip">{t.label}</span>
            </button>
          ))}
          <button className="sq-key" onClick={() => scrollTo('playground')} aria-label="Run a live query">
            <span className="shell"><span className="cap"><b>Run</b><em>any query</em></span></span>
          </button>
        </div>
      </section>

      {/* Live query */}
      <section className="sq-sec sq-night" id="playground">
        <div className="sq-wrap">
          <Heading kicker="Runs in your browser" lede="SquidQL runs SQLite inside your browser. Pick a question and watch the query run for real.">
            A real database, <span className="sq-em">in one tab.</span>
          </Heading>
          <LiveQuery />
        </div>
      </section>

      {/* How it works */}
      <section className="sq-sec" id="how">
        <div className="sq-wrap">
          <Heading kicker="How SquidQL works">Four steps. <span className="sq-em">One query.</span></Heading>
          <Dial onTry={() => problem(1)} />
        </div>
      </section>

      {/* Clauses */}
      <section className="sq-sec sq-sec-cream" id="clauses">
        <div className="sq-wrap">
          <Heading kicker="Building blocks" lede="Every query is a few clauses put together. Tap a tile to see what each one answers.">
            Your question. <span className="sq-em">Your clause.</span> Your answer.
          </Heading>
          <Clauses onPractice={problem} />
        </div>
      </section>

      {/* Tracks */}
      <section className="sq-sec" id="tracks">
        <div className="sq-wrap">
          <Heading kicker="Pick your own path" lede="Start with SQL 50, or practice in the style of the sites you already know. Your progress counts everywhere.">
            {TRACK_TOTAL} tracks. <span className="sq-em">Switch anytime.</span>
          </Heading>
          <Reveal className="sq-wall" delay={120}>
            {TRACKS.map((t) => (
              <button key={t.name} className={`sq-card sq-c-${t.tone}`} style={{ gridColumn: `span ${t.cols}`, gridRow: t.tall ? 'span 2' : undefined }} onClick={() => openTrack(t.id)}>
                <small className="up">{t.kind} · {t.count} problems</small>
                <b>{t.name}</b>
                {t.note && <small>{t.note}</small>}
              </button>
            ))}
            <button className="sq-card sq-c-ink" style={{ gridColumn: 'span 8' }} onClick={() => onNavigate('resources')}>
              <small className="up">All together · {TOTAL} problems</small>
              <b>Browse every track</b>
            </button>
          </Reveal>
        </div>
      </section>

      {/* No setup */}
      <section className="sq-sec sq-sec-tight" id="private">
        <div className="sq-wrap">
          <Heading kicker="No setup" lede="Queries run on your own machine, not on a shared server. There is no queue and no run limit.">
            Your queries. Your browser. <span className="sq-em">Your pace.</span>
          </Heading>
          <div className="sq-priv">
            {[
              ['No account', 'Open a problem and type. No sign-up, no email.'],
              ['Nothing to install', 'SQLite is built into the page. No server, no connection string.'],
              ['Sync if you want', 'Sign in with Google to keep your streak on every device.'],
            ].map(([title, body], i) => (
              <Reveal key={title} delay={i * 80}>
                <article><span>0{i + 1}</span><h3>{title}</h3><p>{body}</p></article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="sq-sec sq-sec-tight" id="faq">
        <div className="sq-wrap">
          <Heading kicker="FAQ">Questions, answered.</Heading>
          <Reveal className="sq-faq" delay={120}>
            {FAQS.map(([q, a]) => (
              <details key={q}><summary>{q}<span className="plus" /></summary><p>{a}</p></details>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Banner */}
      <Reveal className="sq-wrap">
        <div className="sq-banner">
          <Mark />
          <h2 className="sq-title">Stop reading about SQL.<br />Start writing it.</h2>
          <p className="sq-lede">Open the first problem and have a query running in under a minute.</p>
          <button className="sq-btn sq-btn-paper" onClick={() => problem(1)}>Open the editor. It's free.</button>
        </div>
      </Reveal>

      {/* Footer */}
      <footer className="sq-foot">
        <div className="sq-wrap">
          <div className="sq-fgrid">
            <div>
              <span className="sq-logo"><Mark /><span>squid<b>ql</b></span></span>
              <p>Free SQL practice in your browser. Write it. Run it. Prove it.</p>
            </div>
            <div>
              <h2>Product</h2>
              <ul>
                <li><a href="#playground">Live query</a></li>
                <li><a href="#how">How it works</a></li>
                <li><a href="#clauses">Clauses</a></li>
                <li><a href="#faq">FAQ</a></li>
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
                <li><button onClick={() => onNavigate('profile')}>Your progress</button></li>
                <li><button onClick={() => onNavigate('login')}>Sign in</button></li>
              </ul>
            </div>
          </div>
          <div className="sq-flegal">
            <span>© {new Date().getFullYear()} SquidQL</span>
            <span>Made for people who learn by running it.</span>
          </div>
          <div className="sq-giant" aria-hidden="true">squidql</div>
        </div>
      </footer>
    </div>
  );
};
