import React, { useEffect, useState } from 'react';
import { ArrowRight, ClipboardList, Clock, Gauge, ListChecks, MemoryStick, Sigma } from 'lucide-react';
import { CASES, COMPLEXITY_QUIZ, GRAPHS, GROWTHS, LIMITS, MASTER, NOTATIONS, RULES, SORTS, SPACE_CLASSES, STRUCTURES, TIME_CLASSES, TRADE_OFF, WALKTHROUGH, showSteps } from '../../data/complexity';
import { Fold, PaneTabs } from '../common/Workspace';
import { NoteBody } from '../core/NoteBody';
import { Quiz } from '../core/Quiz';
import '../core/core.css';
import { scrollTop } from '../layout/scrollTop';
import { AmortizedPicture, CallStack, GrowthChart, NotationPicture, SpacePicture, TimePicture } from './pictures';
import './complexity.css';

const TABS = [
  { id: 'basics', label: 'Start here', icon: Gauge },
  { id: 'notations', label: 'Notations', icon: Sigma },
  { id: 'time', label: 'Time', icon: Clock },
  { id: 'space', label: 'Space', icon: MemoryStick },
  { id: 'cheat-sheet', label: 'Cheat sheet', icon: ClipboardList },
  { id: 'quiz', label: 'Quiz', icon: ListChecks },
];
const readTab = () => TABS.find((t) => t.id === window.location.pathname.toLowerCase().split('/')[2])?.id ?? 'basics';

const Head: React.FC<{ title: string; text: string }> = ({ title, text }) => <header className="cx-head"><h1>{title}</h1><p>{text}</p></header>;

const Basics = () => (
  <>
    <Head title="How much slower does it get when the input grows?" text="That one question is what complexity answers. It counts steps, not seconds, so the answer is the same on a slow phone and a fast server." />
    <div className="cx-two">
      <section className="cx-card"><h2>Time complexity</h2><p>How the number of <strong>steps</strong> grows as the input grows.</p></section>
      <section className="cx-card"><h2>Space complexity</h2><p>How the <strong>extra memory</strong> grows as the input grows.</p></section>
    </div>
    <h2>See it grow</h2>
    <p>Move n, and pick a line. At n = 20 the slowest one needs quintillions of steps, while O(log n) needs about 4.</p>
    <GrowthChart />
    <h2>Read it in three parts</h2>
    <div className="cx-read" aria-label="O of n squared">
      <p><b>O</b><span>the notation: “at most”</span></p>
      <p><b>n</b><span>the size of the input</span></p>
      <p><b>²</b><span>how the work grows with it</span></p>
    </div>
    <p>So O(n²) says: “the work grows at most like the square of the input.” Twice the input, four times the work.</p>
  </>
);

const Notations = () => (
  <>
    <Head title="The five notations" text="Each one compares your algorithm’s work f(n) with a simple curve g(n), just like ≤, ≥, =, < and > compare two numbers. In the pictures, white is your algorithm and blue is the bound." />
    {NOTATIONS.map((n) => (
      <section key={n.id} className="cx-card cx-split">
        <NotationPicture id={n.id} />
        <div>
          <h2><i>{n.symbol}</i> {n.name} <small>like {n.like}</small></h2>
          <p><strong>{n.short}</strong></p>
          <p className="cx-quote">{n.everyday}</p>
          <p>{n.example}</p>
          <Fold title="Exact definition"><p>{n.formal}</p></Fold>
        </div>
      </section>
    ))}
    <NoteBody lines={['! In interviews people say “Big O” but usually mean Θ, the exact growth. Give the tightest bound you can. You may also see Õ(n), “soft O”: it is O(n) with the log factors left out.']} />
    <h2>Best, average and worst case</h2>
    <p>These are not notations. The <strong>case</strong> picks the input. The <strong>notation</strong> describes the growth on that input. If nobody names a case, they mean the worst one.</p>
    <NoteBody lines={CASES} />
    <h2>Amortized: the cost spread over many steps</h2>
    <section className="cx-card cx-split">
      <AmortizedPicture />
      <div>
        <p>A dynamic array doubles when it is full. That one add is slow, because everything is copied. But copies get rarer and rarer.</p>
        <p>Share the cost over all adds and each costs fewer than 3 steps, so an add is <strong>O(1) amortized</strong>.</p>
        <p className="cx-quote">Like a yearly bus pass: one big payment, and a small price per ride.</p>
      </div>
    </section>
  </>
);

const Time = () => (
  <>
    <Head title="Time complexity, from fast to slow" text="Seven growth rates cover almost every problem you will meet. Each one has a picture, a daily example and real code." />
    {TIME_CLASSES.map((c) => {
      const g = GROWTHS.find((x) => x.id === c.id)!;
      return (
        <section key={c.id} className="cx-card">
          <h2><i>{g.label}</i> {g.name}</h2>
          <div className="cx-split">
            <figure><TimePicture id={c.id} label={c.picture} /><figcaption>{c.picture}</figcaption></figure>
            <div>
              <p><strong>{c.short}</strong></p>
              <p className="cx-quote">{c.everyday}</p>
              <pre tabIndex={0}>{c.code}</pre>
              <p>{c.why}</p>
            </div>
          </div>
          <footer><span>Steps for n = 10: <b>{showSteps(g.steps(10))}</b></span><span>n = 20: <b>{showSteps(g.steps(20))}</b></span><span>Seen in: {c.seen}</span></footer>
        </section>
      );
    })}
    <h2>Find it in any code: six rules</h2>
    <div className="cx-rules">
      {RULES.map((r, i) => <section key={r.title} className="cx-card"><h3>{i + 1}. {r.title}</h3><p>{r.text}</p><pre tabIndex={0}>{r.code}</pre><p className="cx-result">{r.result}</p></section>)}
    </div>
    <h2>Worked example: does the list repeat a number?</h2>
    <p>Write how often each line runs, add it up, then keep the biggest part.</p>
    <NoteBody lines={WALKTHROUGH} />
    <Fold title="Going further: the master theorem for recursion"><NoteBody lines={MASTER} /></Fold>
  </>
);

const Space = () => (
  <>
    <Head title="Space complexity" text="Count the extra memory your code asks for. The input itself is usually not counted; what you add on top is called auxiliary space." />
    {SPACE_CLASSES.map((s) => (
      <section key={s.id} className="cx-card">
        <h2><i>{s.label}</i> {s.title}</h2>
        <div className="cx-split">
          <SpacePicture id={s.id} />
          <div><p>{s.text}</p><pre tabIndex={0}>{s.code}</pre></div>
        </div>
        <footer><span>Seen in: {s.seen}</span></footer>
      </section>
    ))}
    <h2>The hidden cost: the call stack</h2>
    <p>Recursion uses memory even when you create no list. Each call waits in memory until the one it made has finished.</p>
    <CallStack />
    <p>The deepest pile is n calls, so <strong>fact(n) needs O(n) space</strong>. Recursion that halves the input, like binary search, is only O(log n) deep.</p>
    <h2>Trading space for time</h2>
    <p>Often you can go faster by remembering more. Say both numbers in an interview, and say which one matters here.</p>
    <NoteBody lines={TRADE_OFF} />
  </>
);

const CheatSheet = () => (
  <>
    <Head title="Cheat sheet" text="For a quick look before an interview." />
    <h2>Guess the target from the input size</h2>
    <p>A computer does very roughly 100 million simple steps in a second. The limit in the problem tells you which growth rate will fit.</p>
    <NoteBody lines={LIMITS} />
    <h2>Data structures</h2><NoteBody lines={STRUCTURES} />
    <h2>Sorting</h2><NoteBody lines={SORTS} />
    <h2>Graphs and searching</h2><p>V is the number of points and E the number of links.</p><NoteBody lines={GRAPHS} />
  </>
);

const Test = () => (
  <>
    <Head title="Check yourself" text={`${COMPLEXITY_QUIZ.length} short questions. You see the reason after each answer.`} />
    <Quiz questions={COMPLEXITY_QUIZ} />
  </>
);

const PAGES: Record<string, React.FC> = { basics: Basics, notations: Notations, time: Time, space: Space, 'cheat-sheet': CheatSheet, quiz: Test };

/** /complexity: time and space complexity in six short tabs. */
export const ComplexityView: React.FC = () => {
  const [tab, setTab] = useState(readTab);
  useEffect(() => {
    const onPopState = () => setTab(readTab());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);
  const open = (id: string) => {
    if (id === tab) return;
    window.history.pushState({}, '', id === 'basics' ? '/complexity' : `/complexity/${id}`);
    setTab(id);
    scrollTop();
  };
  const Page = PAGES[tab];
  const next = TABS[TABS.findIndex((t) => t.id === tab) + 1];
  return (
    <div className="cx">
      <div className="cx-tabs"><PaneTabs label="Time and space complexity" tabs={TABS} current={tab} onPick={open} /></div>
      <article className="cx-page" key={tab}>
        <Page />
        {next && <button className="nb-btn nb-btn-primary nb-btn-lg cx-next" onClick={() => open(next.id)}>Next: {next.label} <ArrowRight className="go" size={16} aria-hidden="true" /></button>}
      </article>
    </div>
  );
};
