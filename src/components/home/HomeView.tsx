import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Database,
  Zap,
  Play,
  CheckCircle2,
  Code2,
  Cpu,
  Check,
  Layers,
  ChevronRight,
  TrendingUp,
  Award,
  Sparkles,
  Star,
} from 'lucide-react';
import type { NavPage } from '../layout/Navbar';
import { ALL_CHALLENGES } from '../../data/challenges';
import { Reveal } from '../common/Reveal';

interface HomeViewProps {
  onNavigate: (page: NavPage, questionId?: number, trackId?: string) => void;
}

interface DemoQuery {
  id: string;
  tabLabel: string;
  title: string;
  description: string;
  sql: string;
  targetQuestionId: number;
  columns: string[];
  rows: (string | number)[][];
  executionTime: string;
}

const DEMO_QUERIES: DemoQuery[] = [
  {
    id: 'window-functions',
    tabLabel: 'Window fns',
    title: 'Top earners per department',
    description: 'Rank salaries inside each department with DENSE_RANK() OVER (PARTITION BY ...).',
    sql: `SELECT
  employee_name,
  department,
  salary,
  DENSE_RANK() OVER (
    PARTITION BY department
    ORDER BY salary DESC
  ) AS dept_rank
FROM employees
ORDER BY department, dept_rank;`,
    targetQuestionId: 1,
    columns: ['employee_name', 'department', 'salary', 'dept_rank'],
    rows: [
      ['Alex Rivera', 'Engineering', '$145,000', 1],
      ['Priya Sharma', 'Engineering', '$138,000', 2],
      ['Marcus Vance', 'Analytics', '$120,000', 1],
      ['Sarah Chen', 'Analytics', '$115,000', 2],
      ['Elena Rostova', 'Product', '$130,000', 1],
    ],
    executionTime: '1.2ms',
  },
  {
    id: 'aggregations',
    tabLabel: 'Aggregations',
    title: 'High-volume revenue streams',
    description: 'Filter grouped totals with HAVING to find the biggest revenue categories.',
    sql: `SELECT
  category,
  COUNT(order_id) AS total_orders,
  ROUND(AVG(unit_price), 2) AS avg_price,
  ROUND(SUM(amount), 2) AS total_revenue
FROM sales_records
GROUP BY category
HAVING total_revenue > 75000
ORDER BY total_revenue DESC;`,
    targetQuestionId: 10,
    columns: ['category', 'total_orders', 'avg_price', 'total_revenue'],
    rows: [
      ['Cloud Infrastructure', 1420, '$185.50', '$263,410.00'],
      ['Developer Tooling', 890, '$140.00', '$124,600.00'],
      ['Enterprise Support', 310, '$280.00', '$86,800.00'],
    ],
    executionTime: '0.9ms',
  },
  {
    id: 'joins',
    tabLabel: 'Joins',
    title: 'Active customer retention',
    description: 'LEFT JOIN users to their sessions to see who keeps coming back.',
    sql: `SELECT
  u.username,
  u.tier,
  COUNT(DISTINCT s.session_id) AS active_days,
  MAX(s.login_date) AS last_active
FROM users u
LEFT JOIN user_sessions s ON u.id = s.user_id
GROUP BY u.id, u.username, u.tier
ORDER BY active_days DESC;`,
    targetQuestionId: 21,
    columns: ['username', 'tier', 'active_days', 'last_active'],
    rows: [
      ['sql_ninja', 'PRO', 28, '2026-10-11'],
      ['byte_master', 'PRO', 24, '2026-10-10'],
      ['dev_sam', 'FREE', 19, '2026-10-09'],
      ['query_queen', 'ENTERPRISE', 17, '2026-10-08'],
    ],
    executionTime: '1.5ms',
  },
];

const KEYWORDS = /\b(SELECT|FROM|WHERE|GROUP BY|ORDER BY|LEFT JOIN|JOIN|ON|HAVING|AS|OVER|PARTITION BY|DESC|ASC|DISTINCT|COUNT|SUM|AVG|MAX|ROUND|DENSE_RANK)\b/g;
const IS_KEYWORD = new RegExp(`^(${KEYWORDS.source.slice(3, -3)})$`);

const highlight = (line: string) =>
  line.split(KEYWORDS).map((part, i) =>
    IS_KEYWORD.test(part) ? (
      <span key={i} className="font-black" style={{ color: 'var(--pop-pink)' }}>
        {part}
      </span>
    ) : (
      <span key={i}>{part}</span>
    )
  );

const FEATURES = [
  { fill: 'nb-fill-cyan', icon: Cpu, title: 'Real SQLite in your browser', body: 'Queries run on a WebAssembly SQLite engine on your machine. No server, no rate limits, works offline.', span: 'md:col-span-2' },
  { fill: 'nb-fill-pink', icon: Code2, title: 'Expected output + test cases', body: 'See the exact output you need, then submit against up to 10 test datasets with a side-by-side diff.', span: '' },
  { fill: 'nb-fill-lime', icon: Award, title: 'Interview-style tracks', body: 'Modelled on LeetCode SQL 50, HackerRank, DataLemur, StrataScratch, SQLZoo and W3Schools.', span: '' },
  { fill: 'nb-fill-orange', icon: Zap, title: 'Drafts + cloud sync', body: 'Every draft saves as you type. Sign in with Google to keep your progress on any device.', span: 'md:col-span-2' },
];

const TRACKS = [
  { q: 1, diff: 'easy', count: 10, icon: Database, fill: 'nb-fill-yellow', title: 'Foundation mode', body: 'Filters, aggregates, GROUP BY and HAVING basics.' },
  { q: 11, diff: 'easy', count: 10, icon: Layers, fill: 'nb-fill-cyan', title: 'Join detective', body: 'INNER, LEFT and self joins across related tables.' },
  { q: 21, diff: 'medium', count: 20, icon: TrendingUp, fill: 'nb-fill-pink', title: 'Subqueries & builders', body: 'Scalar, correlated, EXISTS and multi-step queries.' },
  { q: 41, diff: 'hard', count: 10, icon: Sparkles, fill: 'nb-fill-purple', title: 'Interview arena', body: 'Ties, per-group maximums, relational division and dates.' },
] as const;

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<string>('window-functions');
  const [isRunning, setIsRunning] = useState(false);
  const [runKey, setRunKey] = useState(0);
  const totalProblems = ALL_CHALLENGES.length;
  const activeDemo = DEMO_QUERIES.find((q) => q.id === activeTab) || DEMO_QUERIES[0];

  // Scroll-linked hero parallax (via the --sy CSS variable).
  // Written straight to the DOM in rAF, no re-renders.
  const heroRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      heroRef.current?.style.setProperty('--sy', String(Math.min(y, 900)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  const handleRunQuery = () => {
    setIsRunning(true);
    setTimeout(() => {
      setIsRunning(false);
      setRunKey((prev) => prev + 1);
    }, 240);
  };

  return (
    <div className="w-full flex flex-col overflow-x-clip nb-page">

      {/* ============================== HERO ============================== */}
      <section ref={heroRef} className="px-5 sm:px-8 pt-12 sm:pt-16 pb-16 sm:pb-20" style={{ ['--sy' as any]: 0 }}>
        <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-12 items-center">
          {/* Left: copy */}
          <div className="lg:col-span-7 space-y-7">
            <span className="nb-badge nb-badge-lime nb-drop-in" style={{ animationDelay: '50ms' }}>
              <Star className="w-3.5 h-3.5 fill-current" /> {totalProblems}+ free SQL problems
            </span>
            <h1 className="font-display uppercase leading-[0.95] text-5xl sm:text-6xl lg:text-7xl nb-text">
              <span className="block nb-drop-in" style={{ animationDelay: '120ms' }}>Learn SQL</span>
              <span className="block nb-drop-in" style={{ animationDelay: '220ms' }}>
                by{' '}
                <span className="nb-highlight my-2 nb-drop-in" style={{ ['--r' as any]: '-2deg', animationDelay: '420ms' }}>
                  writing
                </span>
              </span>
              <span className="block nb-drop-in" style={{ animationDelay: '320ms' }}>real queries.</span>
            </h1>
            <p className="font-sans text-lg sm:text-xl max-w-xl leading-relaxed font-medium nb-muted nb-drop-in" style={{ animationDelay: '480ms' }}>
              Read the task, see the exact output you need, write the query, and get graded on real test data. All in your browser.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 nb-drop-in" style={{ animationDelay: '580ms' }}>
              <button onClick={() => onNavigate('questions')} className="nb-btn nb-btn-primary nb-btn-lg">
                Start solving <ArrowRight className="w-5 h-5 stroke-[3]" />
              </button>
              <button onClick={() => onNavigate('resources')} className="nb-btn nb-btn-ghost nb-btn-lg">
                Browse tracks <Layers className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Right: sticker composition. Outer layers move with scroll
              (parallax, different speeds); inner layers drop in, then float. */}
          <div className="lg:col-span-5 relative h-[380px] sm:h-[420px] hidden md:block" aria-hidden="true">
            <div className="absolute top-0 left-4 right-10" style={{ translate: '0 calc(var(--sy) * -0.18px)' }}>
              <div className="nb-drop-in" style={{ ['--r' as any]: '-4deg', animationDelay: '300ms' }}>
                <div className="nb-card nb-fill-yellow overflow-hidden nb-float" style={{ animationDelay: '0s' }}>
                  <div className="nb-head nb-head-pink">
                    <span>Your task</span>
                    <span>Easy</span>
                  </div>
                  <div className="p-4 font-sans text-sm font-semibold text-black">
                    Find every employee who earns more than the company average.
                    <div className="mt-3 flex gap-2">
                      {['id', 'name', 'salary'].map((c) => (
                        <span key={c} className="px-2 py-0.5 font-mono text-xs font-bold bg-white border-2 border-black rounded-md">
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute top-40 left-0 right-16" style={{ translate: '0 calc(var(--sy) * -0.08px)' }}>
              <div className="nb-drop-in" style={{ ['--r' as any]: '3deg', animationDelay: '520ms' }}>
                <div className="nb-card overflow-hidden nb-float" style={{ background: '#1E1E1E', color: '#FFF6E5', animationDelay: '-1.3s' }}>
                  <div className="px-4 py-3 font-mono text-[13px] leading-relaxed">
                    <span style={{ color: 'var(--pop-pink)' }}>SELECT</span> id, name, salary
                    <br />
                    <span style={{ color: 'var(--pop-pink)' }}>FROM</span> Employee
                    <br />
                    <span style={{ color: 'var(--pop-pink)' }}>WHERE</span> salary &gt; (<span style={{ color: 'var(--pop-cyan)' }}>SELECT AVG</span>(salary) …)
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute bottom-0 right-0 w-64" style={{ translate: '0 calc(var(--sy) * 0.06px)' }}>
              <div className="nb-drop-in" style={{ ['--r' as any]: '-2deg', animationDelay: '740ms' }}>
                <div className="nb-card nb-fill-lime p-4 space-y-2 nb-float" style={{ animationDelay: '-2.4s' }}>
                  <div className="flex items-center gap-2 font-mono text-xs font-black uppercase">
                    <CheckCircle2 className="w-5 h-5" /> Accepted
                  </div>
                  <div className="font-display text-3xl">8 / 8</div>
                  <div className="font-mono text-[11px] font-bold uppercase">test cases passed</div>
                </div>
              </div>
            </div>

            <div className="absolute top-28 -right-2" style={{ translate: '0 calc(var(--sy) * -0.3px)' }}>
              <span className="nb-badge nb-badge-cyan nb-drop-in" style={{ ['--r' as any]: '12deg', animationDelay: '900ms' }}>
                +100 XP
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ============================== STATS ============================== */}
      <section className="px-5 sm:px-8 py-14">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-5">
          {[
            ['nb-fill-yellow', `${totalProblems}+`, 'Problems'],
            ['nb-fill-cyan', '7', 'Tracks'],
            ['nb-fill-lime', '≤10', 'Test cases each'],
            ['nb-fill-orange', '100%', 'Free to practice'],
          ].map(([fill, big, small], i) => (
            <Reveal key={small} variant="pop" delay={i * 110}>
              <div className={`nb-card nb-card-hover ${fill} p-5`}>
                <div className="font-display text-4xl">{big}</div>
                <div className="font-mono text-xs font-black uppercase mt-1">{small}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============================== PLAYGROUND ============================== */}
      <section className="px-5 sm:px-8 pb-20 max-w-6xl mx-auto w-full">
        <Reveal variant="left" className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="space-y-3">
            <span className="nb-badge nb-badge-cyan">Live preview</span>
            <h2 className="font-display text-4xl sm:text-5xl uppercase nb-text">See it run.</h2>
          </div>
          <p className="font-sans text-base max-w-sm font-medium nb-muted">Pick a query type and hit run. Then open a real problem in the editor.</p>
        </Reveal>

        <Reveal variant="tilt" delay={120}>
        <div className="nb-card nb-card-accent overflow-hidden">
          <div className="nb-head nb-head-cyan flex-wrap">
            <div className="flex items-center gap-2">
              {['#FF6B6B', '#FFD23F', '#B9FF66'].map((c) => (
                <span key={c} className="w-4 h-4 rounded-full" style={{ background: c, border: '2px solid #000' }} />
              ))}
              <span className="ml-2 hidden sm:inline">playground.sql</span>
            </div>
            <div role="tablist" className="flex items-center gap-2 overflow-x-auto">
              {DEMO_QUERIES.map((demo) => (
                <button key={demo.id} role="tab" aria-selected={activeTab === demo.id} onClick={() => setActiveTab(demo.id)} className="nb-tab !py-1">
                  {demo.tabLabel}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-5 lg:border-r-[3px]" style={{ borderColor: 'var(--nb-ink)' }}>
              <div className="space-y-4">
                <div>
                  <h3 className="font-display text-xl uppercase nb-text">{activeDemo.title}</h3>
                  <p className="font-sans text-sm font-medium nb-muted">{activeDemo.description}</p>
                </div>
                <div className="nb-box p-4 overflow-x-auto text-xs sm:text-sm" style={{ background: '#1E1E1E', color: '#FFF6E5' }}>
                  <pre className="font-mono leading-relaxed font-semibold">
                    {activeDemo.sql.split('\n').map((line, idx) => (
                      <div key={idx} className="flex">
                        <span className="w-6 shrink-0 text-right pr-3 select-none opacity-40">{idx + 1}</span>
                        <span>{highlight(line)}</span>
                      </div>
                    ))}
                  </pre>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3">
                <button onClick={handleRunQuery} disabled={isRunning} className="nb-btn nb-btn-lime">
                  <Play className="w-4 h-4 fill-current" />
                  {isRunning ? 'Running…' : 'Run query'}
                </button>
                <button onClick={() => onNavigate('questions', activeDemo.targetQuestionId)} className="nb-btn nb-btn-sm">
                  Open in editor <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 p-5 sm:p-6 flex flex-col justify-between gap-4 border-t-[3px] lg:border-t-0" style={{ borderColor: 'var(--nb-ink)' }}>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="nb-label !text-[var(--nb-text)]">Result · {activeDemo.rows.length} rows</span>
                  <span className="nb-diff nb-diff-easy">⚡ {activeDemo.executionTime}</span>
                </div>
                <div className="nb-box overflow-x-auto">
                  <table className="nb-table">
                    <thead>
                      <tr>
                        {activeDemo.columns.map((c) => (
                          <th key={c}>{c}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody key={runKey}>
                      {activeDemo.rows.map((row, r) => (
                        <tr key={r}>
                          {row.map((v, c) => (
                            <td key={c}>{v}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="nb-card nb-card-flat nb-fill-lime px-4 py-2.5 flex items-center justify-between font-mono text-xs font-black uppercase">
                <span className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 stroke-[3]" /> Matches expected output
                </span>
                <span>Passed</span>
              </div>
            </div>
          </div>
        </div>
        </Reveal>
      </section>

      {/* ============================== FEATURES (BENTO) ============================== */}
      <section className="px-5 sm:px-8 py-20">
        <div className="max-w-6xl mx-auto space-y-10">
          <Reveal variant="left" className="space-y-3">
            <span className="nb-badge nb-badge-pink">Why SquidQL</span>
            <h2 className="font-display text-4xl sm:text-5xl uppercase nb-text">No setup. Just SQL.</h2>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <Reveal key={f.title} variant={i % 2 === 0 ? 'left' : 'right'} delay={i * 120} className={`${f.span} flex`}>
              <div className={`nb-card nb-card-hover ${f.fill} p-7 space-y-4 w-full`}>
                <span className="w-14 h-14 flex items-center justify-center bg-white rounded-xl" style={{ border: '3px solid #000' }}>
                  <f.icon className="w-7 h-7 text-black stroke-[2.5]" />
                </span>
                <h3 className="font-display text-2xl uppercase" style={{ color: '#000' }}>
                  {f.title}
                </h3>
                <p className="font-sans text-base leading-relaxed font-semibold">{f.body}</p>
              </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============================== TRACKS ============================== */}
      <section className="px-5 sm:px-8 py-20">
        <div className="max-w-6xl mx-auto space-y-10">
          <Reveal variant="right" className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-3">
              <span className="nb-badge">SQL 50 path</span>
              <h2 className="font-display text-4xl sm:text-5xl uppercase nb-text">Pick a level.</h2>
            </div>
            <button onClick={() => onNavigate('resources')} className="nb-btn nb-btn-sm self-start md:self-auto">
              All tracks <ArrowRight className="w-4 h-4" />
            </button>
          </Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TRACKS.map((t, i) => (
              <Reveal key={t.title} variant="tilt" delay={i * 130} className="flex">
              <button onClick={() => onNavigate('questions', t.q)} className={`nb-card nb-card-hover ${t.fill} p-6 text-left flex flex-col justify-between gap-6 min-h-[240px] w-full`}>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-4xl">0{i + 1}</span>
                    <t.icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-display text-xl uppercase" style={{ color: '#000' }}>
                    {t.title}
                  </h3>
                  <p className="font-sans text-sm font-semibold">{t.body}</p>
                </div>
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full bg-white border-2 border-black font-mono text-[10px] font-black uppercase">
                    {t.diff} · {t.count}
                  </span>
                  <span className="w-9 h-9 rounded-full bg-black text-white flex items-center justify-center">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============================== HOW IT WORKS ============================== */}
      <section className="px-5 sm:px-8 py-20">
        <div className="max-w-5xl mx-auto space-y-10">
          <Reveal variant="up">
            <h2 className="font-display text-4xl sm:text-5xl uppercase text-center nb-text">Three steps.</h2>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              ['nb-fill-yellow', 'Read', 'A plain-English task, the sample tables, and the exact output you need.'],
              ['nb-fill-cyan', 'Write', 'A full SQL editor. Run against the sample data as often as you like.'],
              ['nb-fill-pink', 'Prove', 'Submit and get checked on several test datasets. Fix what fails.'],
            ].map(([fill, title, body], i) => (
              <Reveal key={title} variant="pop" delay={i * 180} className="flex">
              <div className="nb-card p-6 space-y-4 relative w-full">
                <span className={`${fill} absolute -top-5 -left-3 w-12 h-12 rounded-full flex items-center justify-center font-display text-xl`} style={{ border: '3px solid #000' }}>
                  {i + 1}
                </span>
                <h3 className="font-display text-2xl uppercase pt-3 nb-text">{title}</h3>
                <p className="font-sans text-base font-medium leading-relaxed nb-muted">{body}</p>
              </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============================== CTA ============================== */}
      <section className="px-5 sm:px-8 py-20">
        <Reveal variant="drop" className="max-w-5xl mx-auto">
        <div className="nb-card nb-fill-yellow p-10 sm:p-14 grid md:grid-cols-3 gap-8 items-center" style={{ boxShadow: '12px 12px 0 0 var(--nb-shadow)' }}>
          <div className="md:col-span-2 space-y-4">
            <h2 className="font-display text-4xl sm:text-5xl uppercase leading-tight" style={{ color: '#000' }}>
              Stop reading about SQL. Start writing it.
            </h2>
            <p className="font-sans text-lg font-semibold">No account needed to practice. Sign in only when you want to keep your progress.</p>
          </div>
          <button onClick={() => onNavigate('questions')} className="nb-btn nb-btn-primary nb-btn-lg w-full" style={{ boxShadow: '6px 6px 0 0 #000', borderColor: '#000' }}>
            Open the editor <ArrowRight className="w-5 h-5 stroke-[3]" />
          </button>
        </div>
        </Reveal>
      </section>

      {/* ============================== FOOTER ============================== */}
      <footer className="px-5 sm:px-8 py-10 bg-black text-[#FFF6E5]" style={{ borderTop: '3px solid var(--nb-ink)' }}>
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-5">
          <div className="flex items-center gap-3">
            <span className="w-4 h-4 rounded-full" style={{ background: 'var(--pop-yellow)' }} />
            <span className="font-display text-2xl">SQUIDQL</span>
            <span className="font-mono text-xs font-bold opacity-70">Write it. Run it. Prove it.</span>
          </div>
          <div className="flex items-center gap-3">
            {(['questions', 'resources', 'profile'] as NavPage[]).map((p, i) => (
              <button
                key={p}
                onClick={() => onNavigate(p)}
                className={`px-3 py-1 rounded-full border-2 border-[#FFF6E5] font-mono text-xs font-black uppercase text-black ${['nb-fill-yellow', 'nb-fill-cyan', 'nb-fill-pink'][i]}`}
              >
                {p === 'questions' ? 'Problems' : p}
              </button>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
};
