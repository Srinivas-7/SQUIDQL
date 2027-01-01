import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, ChevronRight } from 'lucide-react';
import type { NavPage } from '../layout/Navbar';
import type { UserProgress } from '../../types';
import { ALL_CHALLENGES } from '../../data/challenges';
import { CHALLENGE_DAYS, PER_DAY, challengeDay, solvedOn } from '../../services/challenge';
import { Ticket } from '../challenge/Ticket';
import { Reveal } from '../common/Reveal';
import { DSA_SLUGS } from '../../data/dsa';
import { AREAS, CLAUSES, FAQS, TRACKS } from './homeContent';
import { FeatureTour } from './FeatureTour';
import { NightSky } from './NightSky';
import { Sql } from './Sql';
import './home.css';

const TOTAL = ALL_CHALLENGES.length;

const Tape: React.FC<{ color: 'green' | 'orange' | 'purple' | 'teal' }> = ({ color }) => (
  <span className="sq-tape" aria-hidden="true" style={{ '--tape': `var(--tape-${color})` } as React.CSSProperties} />
);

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
          <button className="nb-btn nb-btn-white nb-btn-sm" onClick={() => onPractice(clause.questionId)}>Practice {clause.name}</button>
          <button className="nb-btn nb-btn-sm" onClick={() => setPicked((picked + 1) % CLAUSES.length)}>Next clause</button>
        </div>
      </div>
    </div>
  );
};

/* --------------------------------- Page --------------------------------- */

const SectionHead: React.FC<{ title: string; note: string }> = ({ title, note }) => (
  <Reveal className="sq-sechead">
    <h2>{title}</h2>
    <p>{note}</p>
  </Reveal>
);

const Tick = () => <Check size={16} className="ok" aria-label="passed" />;

interface HomeViewProps {
  progress: UserProgress;
  onNavigate: (page: NavPage, questionId?: number, trackId?: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ progress, onNavigate }) => {
  const day = challengeDay(progress);
  const problem = (id: number) => onNavigate('questions', id);
  const openTrack = (id: string) => (id ? onNavigate('resources', undefined, id) : onNavigate('questions'));

  return (
    <div>
      {/* Hero */}
      <section className="sq-hero">
        <NightSky />
        <div className="sq-wrap">
          <h1>SQL, DSA and core subjects, <br /><span className="sq-taped">everything</span> in one place.</h1>
          <p>Write real queries, solve coding problems and revise for interviews in your browser. Nothing to install, no account needed.</p>
          <div className="sq-cta">
            <button className="nb-btn nb-btn-primary nb-btn-lg" onClick={() => problem(1)}>Start solving <ArrowRight className="go" size={20} strokeWidth={1.5} /></button>
            <button className="nb-btn nb-btn-outline nb-btn-lg" onClick={() => onNavigate('dsa')}>Open the DSA sheet</button>
          </div>
          <div className="sq-stats">
            <button onClick={() => onNavigate('questions')}><b>{TOTAL}</b>SQL problems</button>
            <button onClick={() => onNavigate('dsa')}><b>{DSA_SLUGS.length}</b>DSA problems</button>
            <button onClick={() => onNavigate('core')}><b>4</b>core subjects</button>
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
                <div><dt>Larger dataset</dt><dd><Tick /></dd></div>
                <div><dt>NULL values</dt><dd><Tick /></dd></div>
                <div><dt>Shuffled rows</dt><dd><Tick /></dd></div>
              </dl>
              <span className="sq-hand">Accepted!</span>
            </article>
          </div>
        </div>
      </section>

      {/* 40-day challenge */}
      <section className="sq-sec" id="challenge">
        <div className="sq-wrap">
          <SectionHead title={`The ${CHALLENGE_DAYS}-day challenge.`} note="The whole DSA sheet, a few problems at a time." />
          <Ticket
            stub={day ? [day, `of ${CHALLENGE_DAYS}`] : [CHALLENGE_DAYS, 'days']}
            title={day ? `Day ${day}` : 'Five problems a day'}
            text={day ? `${solvedOn(progress, day)} of ${PER_DAY} done today.` : `Solve them in order, and finish ${CHALLENGE_DAYS * PER_DAY} problems in ${CHALLENGE_DAYS} days.`}
          >
            <div className="ch-acts">
              <button className="nb-btn nb-btn-ink nb-btn-lg" onClick={() => onNavigate('challenge')}>{day ? "Open today's five" : 'See the challenge'}</button>
            </div>
          </Ticket>
        </div>
      </section>

      <FeatureTour onNavigate={onNavigate} />

      {/* The three parts of the site */}
      <section className="sq-sec" id="areas">
        <div className="sq-wrap">
          <SectionHead title="Three parts. One place to prepare." note="Practice first, then revise the theory." />
          <div className="sq-panel sq-grid">
            {AREAS.map((a) => (
              <button key={a.page} className="sq-card" onClick={() => onNavigate(a.page)}>
                <span><b>{a.name}</b><small>{a.note}</small></span>
                <span className="open">Open <ArrowRight size={14} aria-hidden="true" /></span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Clauses */}
      <section className="sq-sec" id="clauses">
        <div className="sq-wrap">
          <SectionHead title="Practice SQL one clause at a time." note="Every query is a few clauses put together." />
          <Clauses onPractice={problem} />
        </div>
      </section>

      {/* Tracks */}
      <section className="sq-sec" id="tracks">
        <div className="sq-wrap">
          <SectionHead title={`${TRACKS.length} SQL tracks. Switch anytime.`} note="Your progress counts everywhere." />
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
          <SectionHead title="Free to learn. Nothing to set up." note="Queries and code run on your own machine." />
          <div className="sq-panel sq-grid">
            {[
              ['No account', 'Open a problem and type. No sign-up, no email.'],
              ['Nothing to install', 'SQLite, Python and Java all run inside the page. No server, no setup.'],
              ['Sync if you want', 'Sign in with Google to keep your progress on every device.'],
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
          <h2>Stop only reading. Start solving.</h2>
          <p>Open a SQL or DSA problem and run your first answer in under a minute.</p>
          <div className="sq-acts">
            <button className="nb-btn nb-btn-white nb-btn-sm" onClick={() => problem(1)}>Start with SQL</button>
            <button className="nb-btn nb-btn-sm" onClick={() => onNavigate('dsa')}>Open the DSA sheet</button>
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
              <li><button onClick={() => onNavigate('challenge')}>{CHALLENGE_DAYS}-day challenge</button></li>
              <li><a href="#features">Features</a></li>
              <li><button onClick={() => onNavigate('dsa')}>DSA Sheet</button></li>
              <li><button onClick={() => onNavigate('core')}>Core Subjects</button></li>
              <li><button onClick={() => onNavigate('complexity')}>Time and space complexity</button></li>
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
            <h2>SQL tracks</h2>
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
            <span className="tn-logo"><img src="/logo.svg" alt="" /><span>Nyt<b>Dev</b></span></span>
            <p>Free SQL, DSA and core subject practice in your browser. Write it. Run it. Prove it.</p>
            <p>Copyright © {new Date().getFullYear()} NytDev</p>
          </div>
        </div>
        <div className="sq-giant" aria-hidden="true">NytDev</div>
      </footer>
    </div>
  );
};
