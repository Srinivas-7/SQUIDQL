import React, { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import type { QueryResult, SubmissionResult, UserProgress, UserProfile, Difficulty, Challenge, TestCaseRun } from '../../types';
import { CHALLENGES, ALL_CHALLENGES } from '../../data/challenges';
import { executeQuery, submitChallengeQuery, getChallengeTestCases } from '../../services/sqlEngine';
import { ProblemStatement, SampleTable, ExpectedOutputCard, TestCasesPanel, ResultTable } from './WorkspaceParts';
import { recordChallengeSolved, saveQueryDraft, getQueryDraft } from '../../services/storage';
import { EDITOR_OPTIONS, defineEditorTheme, remeasureEditorFont } from './editorSetup';
import { PlanCard } from '../common/PlanCard';
import { SqlTabs } from '../layout/SqlTabs';
import confetti from 'canvas-confetti';
import {
  Play,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Search,
  Check,
  Zap,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Terminal,
  Database,
  Layers,
  Sparkles,
  Link2,
  Trophy,
  Wrench,
  type LucideIcon
} from 'lucide-react';

interface SqlQuestionsViewProps {
  initialQuestionId?: number | null;
  initialTrackId?: string | null;
  progress: UserProgress;
  profile: UserProfile;
  onNavigate?: (page: any, questionId?: number, trackId?: string) => void;
  onProgressUpdated: (updated: UserProgress) => void;
  onOpenGoogleAuth?: () => void;
}

/** The five SQL 50 levels. `section` is the value used in the problem data. */
const LEVELS: { section: string; title: string; description: string; icon: LucideIcon; tag?: string }[] = [
  { section: 'LEVEL 1: Foundation Mode', title: 'Foundation Mode', description: 'Filter rows, group them and find totals, averages and the highest salary.', icon: Sparkles, tag: 'Recommended start' },
  { section: 'LEVEL 2: JOIN Detective', title: 'JOIN Detective', description: 'Combine tables with inner, left and self joins, and find the rows that have no match.', icon: Link2 },
  { section: 'LEVEL 3: Subquery Sense', title: 'Subquery Sense', description: 'Put one query inside another to compare rows with averages and check what exists.', icon: Layers },
  { section: 'LEVEL 4: Query Builder', title: 'Query Builder', description: 'Mix joins, groups and subqueries to answer real sales and staff questions.', icon: Wrench },
  { section: 'LEVEL 5: Interview Arena', title: 'Interview Arena', description: 'Harder questions in interview style: ranking, first and latest rows, and login streaks.', icon: Trophy, tag: 'Hardest' },
];

const difficultyRange = (questions: Challenge[]) => {
  const found = (['Easy', 'Medium', 'Hard'] as const).filter((d) => questions.some((q) => q.difficulty === d));
  return found.length > 1 ? `${found[0]} to ${found[found.length - 1]}` : found[0];
};

export const SqlQuestionsView: React.FC<SqlQuestionsViewProps> = ({
  initialQuestionId = null,
  initialTrackId: _initialTrackId = null,
  progress,
  profile,
  onNavigate,
  onProgressUpdated,
}) => {
  // Active selected question ID: if null, shows the problem list!
  const [activeQuestionId, setActiveQuestionId] = useState<number | null>(initialQuestionId);
  // Open level of SQL 50. Null shows the level cards.
  const [openSection, setOpenSection] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'All' | Difficulty>('All');

  useEffect(() => {
    if (initialQuestionId) {
      setActiveQuestionId(initialQuestionId);
    }
  }, [initialQuestionId]);

  // Active question object from all challenges
  const activeQuestion = activeQuestionId
    ? ALL_CHALLENGES.find((c) => c.id === activeQuestionId) || CHALLENGES[0]
    : null;

  // Editor code state
  const [code, setCode] = useState<string>('');
  const [queryResult, setQueryResult] = useState<QueryResult | null>(null);
  const [submissionResult, setSubmissionResult] = useState<SubmissionResult | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showHints, setShowHints] = useState(false);
  const [hintsUnlocked, setHintsUnlocked] = useState(0);
  const [mobileWorkspaceTab, setMobileWorkspaceTab] = useState<'problem' | 'editor'>('editor');
  const [testCases, setTestCases] = useState<TestCaseRun[]>([]);
  const [testsLoading, setTestsLoading] = useState(false);
  const [outputTab, setOutputTab] = useState<'result' | 'tests'>('result');
  const [selectedTestId, setSelectedTestId] = useState(1);

  // Sync draft when active question changes
  useEffect(() => {
    if (activeQuestion) {
      const draft = getQueryDraft(activeQuestion.id, profile.isGuest);
      setCode(draft || activeQuestion.initialQuery);
      setQueryResult(null);
      setSubmissionResult(null);
      setShowHints(false);
      setHintsUnlocked(0);
      setOutputTab('result');
      setSelectedTestId(1);
    }
  }, [activeQuestionId, profile.isGuest]);

  // Build the test cases (and the expected output shown in the problem panel)
  useEffect(() => {
    if (!activeQuestion) return;
    let cancelled = false;
    setTestCases([]);
    setTestsLoading(true);
    getChallengeTestCases(activeQuestion)
      .then((tests) => {
        if (!cancelled) setTestCases(tests);
      })
      .catch((err) => console.error('Could not build test cases', err))
      .finally(() => {
        if (!cancelled) setTestsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeQuestionId]);

  const handleSelectQuestion = (id: number) => {
    setActiveQuestionId(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToList = () => {
    if (activeQuestion?.track && activeQuestion.track !== 'workout-50' && onNavigate) {
      onNavigate('resources', undefined, activeQuestion.track);
    } else {
      setOpenSection(activeQuestion?.section ?? null);
      setActiveQuestionId(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEditorChange = (value: string | undefined) => {
    const val = value || '';
    setCode(val);
    if (activeQuestion) {
      saveQueryDraft(activeQuestion.id, val, profile.isGuest);
    }
  };

  const handleRunQuery = async () => {
    if (!activeQuestion) return;
    setIsExecuting(true);
    try {
      const res = await executeQuery(code, activeQuestion.tables);
      setQueryResult(res);
      setSubmissionResult(null);
      setOutputTab('result');
    } catch (err: any) {
      setQueryResult({
        columns: [],
        values: [],
        rowCount: 0,
        executionTimeMs: 0,
        error: err.message || 'Execution error.',
      });
    } finally {
      setIsExecuting(false);
    }
  };

  const handleSubmitQuery = async () => {
    if (!activeQuestion) return;
    setIsSubmitting(true);
    try {
      const subResult = await submitChallengeQuery(code, activeQuestion);
      setSubmissionResult(subResult);
      const firstFail = subResult.testResults?.find((t) => !t.passed);
      if (firstFail) {
        setSelectedTestId(firstFail.id);
        setOutputTab('tests');
      } else {
        setOutputTab('result');
      }

      if (subResult.success) {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#4A8BF7', '#31D25E', '#F3BE43', '#C4B1FD', '#FFFFFF'],
        });

        const { progress: updated } = recordChallengeSolved(
          activeQuestion.id,
          subResult.executionTimeMs || 0,
          hintsUnlocked,
          progress
        );

        // App saves it locally and to the cloud (for signed-in users).
        onProgressUpdated(updated);
      }
    } catch (err: any) {
      setSubmissionResult({
        success: false,
        message: err.message || 'Submission error.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    if (!activeQuestion) return;
    setCode(activeQuestion.initialQuery);
    saveQueryDraft(activeQuestion.id, activeQuestion.initialQuery, profile.isGuest);
    setQueryResult(null);
    setSubmissionResult(null);
  };

  // Filter 50 challenges by search and difficulty
  const filteredQuestions = CHALLENGES.filter((c) => {
    const matchesSearch =
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.section || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDifficulty =
      selectedDifficulty === 'All' || c.difficulty === selectedDifficulty;
    return matchesSearch && matchesDifficulty && (!openSection || c.section === openSection);
  });

  // Group filtered questions by section
  const sectionsMap = React.useMemo(() => {
    const map: Record<string, Challenge[]> = {};
    filteredQuestions.forEach((q) => {
      const sec = q.section || 'General';
      if (!map[sec]) map[sec] = [];
      map[sec].push(q);
    });
    return map;
  }, [filteredQuestions]);

  const solvedCount = CHALLENGES.filter((c) => !!progress.completedChallenges[c.id]).length;
  const totalCount = CHALLENGES.length;
  const solvedPct = Math.round((solvedCount / totalCount) * 100);

  // -------------------------------------------------------------
  // VIEW 1: PROBLEM LIST (When no problem is active)
  // -------------------------------------------------------------
  if (!activeQuestion) {
    const level = LEVELS.find((l) => l.section === openSection);
    const showCards = !level && searchQuery.trim() === '' && selectedDifficulty === 'All';
    const solvedIn = (questions: Challenge[]) => questions.filter((q) => !!progress.completedChallenges[q.id]).length;
    const changeLevel = (section: string | null) => {
      setOpenSection(section);
      setSearchQuery('');
      setSelectedDifficulty('All');
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    return (
      <div className="flex-1 py-8 sm:py-12 nb-page">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-7">
          {onNavigate && <SqlTabs active="questions" onNavigate={onNavigate} />}
          {/* Header */}
          <section className="nb-card overflow-hidden">
            <div className="nb-head">
              <span>Implementation workout</span>
              <span className="text-xs">
                {solvedCount} / {totalCount} solved
              </span>
            </div>
            <div className="p-5 sm:p-6 space-y-4">
              <h1 className="font-display text-2xl sm:text-[32px] leading-tight nb-text">SQL 50</h1>
              <p className="text-base font-medium max-w-xl nb-muted">
                Stop knowing SQL only in theory. Start recognizing the right approach and writing it.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <span className="nb-tag">
                  <Layers className="w-3 h-3" /> 50 problems
                </span>
                <span className="nb-tag">
                  <Sparkles className="w-3 h-3" /> 5 levels
                </span>
                <span className="nb-tag">Expected output shown</span>
                <span className="nb-tag">Up to 10 test cases</span>
              </div>
              <div className="nb-progress">
                <span style={{ width: `${solvedPct}%` }} />
              </div>
            </div>
          </section>

          {level && (
            <div className="flex flex-wrap items-center gap-4">
              <button onClick={() => changeLevel(null)} className="nb-btn nb-btn-sm">
                <ArrowLeft className="w-4 h-4 stroke-[3]" /> All levels
              </button>
              <p className="text-sm font-medium flex-1 min-w-60 nb-muted">{level.description}</p>
            </div>
          )}

          {/* Search & difficulty filter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 z-10 nb-muted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={level ? `Search ${level.title}…` : `Search ${totalCount} problems…`}
                className="nb-input !pl-10"
                aria-label="Search problems"
              />
            </div>
            <div role="tablist" aria-label="Difficulty" className="flex items-center gap-2 self-start sm:self-auto">
              {(['All', 'Easy', 'Medium', 'Hard'] as const).map((diff) => (
                <button key={diff} role="tab" aria-selected={selectedDifficulty === diff} onClick={() => setSelectedDifficulty(diff)} className="nb-tab">
                  {diff}
                </button>
              ))}
            </div>
          </div>

          {/* Level cards, or the matching problems when a level or a filter is on */}
          {showCards ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {LEVELS.map((l, i) => {
                const questions = CHALLENGES.filter((c) => c.section === l.section);
                return (
                  <PlanCard
                    key={l.section}
                    label={`Level ${i + 1}`}
                    title={l.title}
                    description={l.description}
                    icon={l.icon}
                    tag={l.tag}
                    level={difficultyRange(questions)}
                    solved={solvedIn(questions)}
                    total={questions.length}
                    onOpen={() => changeLevel(l.section)}
                  />
                );
              })}
            </div>
          ) : (
          <div className="space-y-7">
            {Object.keys(sectionsMap).length === 0 ? (
              <div className="nb-card p-8 text-center text-sm font-medium nb-muted">No problems match your search.</div>
            ) : (
              Object.entries(sectionsMap).map(([sectionTitle, questions]) => (
                <section key={sectionTitle} className="nb-card overflow-hidden">
                  <div className="nb-head">
                    <span>{sectionTitle}</span>
                    <span className="text-xs nb-muted">
                      {solvedIn(questions)} / {questions.length} solved
                    </span>
                  </div>
                  <div>
                    {questions.map((c) => {
                      const isSolved = !!progress.completedChallenges[c.id];
                      return (
                        <div key={c.id} onClick={() => handleSelectQuestion(c.id)} className="nb-row group">
                          <div className="flex items-center gap-3 min-w-0">
                            <span className={`nb-check ${isSolved ? 'nb-check-on' : ''}`}>
                              {isSolved && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                            </span>
                            <span className="text-xs font-medium nb-muted w-6 shrink-0">{String(CHALLENGES.indexOf(c) + 1).padStart(2, '0')}</span>
                            <span className="text-sm font-medium truncate nb-text group-hover:translate-x-0.5 transition-transform">
                              {c.title}
                            </span>
                          </div>
                          <span className={`nb-diff nb-diff-${c.difficulty.toLowerCase()} min-w-[64px] justify-center shrink-0`}>{c.difficulty}</span>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ))
            )}
          </div>
          )}
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // VIEW 2: TWO-PANEL PROBLEM-SOLVING WORKSPACE
  // -------------------------------------------------------------
  const currentTrackList = activeQuestion.track
    ? ALL_CHALLENGES.filter((c) => c.track === activeQuestion.track)
    : CHALLENGES;

  const currentIndex = currentTrackList.findIndex((c) => c.id === activeQuestion.id);
  const prevQuestion = currentIndex > 0 ? currentTrackList[currentIndex - 1] : null;
  const nextQuestion = currentIndex >= 0 && currentIndex < currentTrackList.length - 1 ? currentTrackList[currentIndex + 1] : null;
  const isCurrentSolved = !!progress.completedChallenges[activeQuestion.id];
  const sampleTest = testCases.find((t) => t.name === 'Sample data');
  const shownTests = submissionResult?.testResults ?? testCases;

  const trackBadgeName = activeQuestion.levelTitle || (
    activeQuestion.track === 'leetcode-50'
      ? 'LeetCode SQL 50'
      : activeQuestion.track === 'hackerrank-sql'
      ? 'HackerRank SQL'
      : activeQuestion.track === 'datalemur-sql'
      ? 'DataLemur SQL'
      : activeQuestion.track === 'stratascratch'
      ? 'StrataScratch'
      : activeQuestion.track === 'sqlzoo'
      ? 'SQLZoo'
      : activeQuestion.track === 'w3schools-sql'
      ? 'W3Schools'
      : 'SQL 50 workout'
  );

  return (
    <div className="flex-1 flex flex-col nb-page">
      {/* Workspace navigation bar */}
      <div className="nb-surface px-4 sm:px-6 py-3 flex items-center justify-between gap-3" style={{ borderBottom: '1px solid var(--nb-ink)' }}>
        <button onClick={handleBackToList} className="nb-btn nb-btn-sm shrink-0">
          <ArrowLeft className="w-3.5 h-3.5 stroke-[2.5]" />
          <span className="hidden sm:inline">{activeQuestion.track && activeQuestion.track !== 'workout-50' ? 'Study plan' : 'Problems'}</span>
        </button>

        <div className="flex items-center gap-2 min-w-0 max-w-md">
          <span className="nb-tag shrink-0 hidden sm:inline-flex">{trackBadgeName}</span>
          <span className="font-display text-xs sm:text-base truncate nb-text">{activeQuestion.title}</span>
          {isCurrentSolved && (
            <span className="nb-diff nb-diff-easy shrink-0">
              <Check className="w-3 h-3 stroke-[3] mr-1" /> Solved
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => prevQuestion && handleSelectQuestion(prevQuestion.id)}
            disabled={!prevQuestion}
            className="nb-btn nb-btn-sm nb-btn-icon !w-8 !h-8"
            title="Previous problem"
            aria-label="Previous problem"
          >
            <ChevronLeft className="w-4 h-4 stroke-[3]" />
          </button>
          <span className="text-xs font-medium nb-muted">
            {currentIndex >= 0 ? currentIndex + 1 : 1}/{currentTrackList.length}
          </span>
          <button
            onClick={() => nextQuestion && handleSelectQuestion(nextQuestion.id)}
            disabled={!nextQuestion}
            className="nb-btn nb-btn-sm nb-btn-icon !w-8 !h-8"
            title="Next problem"
            aria-label="Next problem"
          >
            <ChevronRight className="w-4 h-4 stroke-[3]" />
          </button>
        </div>
      </div>

      {/* Mobile panel switcher */}
      <div role="tablist" className="flex md:hidden gap-2 p-2 nb-surface" style={{ borderBottom: '1px solid var(--nb-ink)' }}>
        <button role="tab" aria-selected={mobileWorkspaceTab === 'problem'} onClick={() => setMobileWorkspaceTab('problem')} className="nb-tab flex-1">
          Problem
        </button>
        <button role="tab" aria-selected={mobileWorkspaceTab === 'editor'} onClick={() => setMobileWorkspaceTab('editor')} className="nb-tab flex-1">
          SQL editor
        </button>
      </div>

      {/* Two-panel layout */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* LEFT: problem */}
        <div
          className={`w-full md:w-1/2 p-5 sm:p-7 overflow-y-auto nb-panel space-y-7 nb-page-solid ${mobileWorkspaceTab === 'editor' ? 'hidden md:block' : 'block'}`}
          style={{ borderRight: '1px solid var(--nb-ink)' }}
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`nb-diff nb-diff-${activeQuestion.difficulty.toLowerCase()}`}>{activeQuestion.difficulty}</span>
              {activeQuestion.levelTitle && <span className="text-xs font-medium nb-muted">{activeQuestion.levelTitle}</span>}
              <span className="text-xs font-medium nb-muted ml-auto">+{activeQuestion.xp} XP</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl nb-text">{activeQuestion.title}</h2>
          </div>

          <ProblemStatement challenge={activeQuestion} expectedColumns={sampleTest?.expected.columns} testCount={testCases.length || undefined} />

          <div className="space-y-4">
            <div className="nb-label flex items-center gap-2 !text-[var(--nb-text)]">
              <Database className="w-3.5 h-3.5 nb-accent" /> Sample data
            </div>
            {activeQuestion.tables.map((table) => (
              <SampleTable key={table.name} table={table} />
            ))}
          </div>

          <ExpectedOutputCard expected={sampleTest?.expected} explanation={activeQuestion.explanation} loading={testsLoading} />

          {/* Hints */}
          <div className="space-y-3">
            <button onClick={() => setShowHints(!showHints)} className="nb-btn nb-btn-sm" aria-expanded={showHints}>
              {showHints ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              {showHints ? 'Hide hints' : 'Need a hint?'}
            </button>
            {showHints &&
              activeQuestion.hints.map((hint, idx) => (
                <div key={idx} className="nb-card p-3.5 text-sm font-medium leading-relaxed" style={{ borderWidth: 1, boxShadow: 'var(--nb-soft)' }}>
                  <span className="nb-label mr-1.5">Hint {idx + 1}</span>
                  {hint}
                </div>
              ))}
          </div>
        </div>

        {/* RIGHT: editor + output */}
        <div className={`w-full md:w-1/2 flex flex-col justify-between overflow-hidden nb-panel nb-surface ${mobileWorkspaceTab === 'problem' ? 'hidden md:flex' : 'flex'}`}>
          <div className="nb-head !py-2">
            <span className="flex items-center gap-2">
              <Terminal className="w-4 h-4" /> query.sql
            </span>
            <button onClick={handleReset} className="flex items-center gap-1 hover:underline underline-offset-4" title="Reset query">
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>

          <div className="h-[260px] md:h-auto md:flex-1 md:min-h-[160px]">
            <Editor
              height="100%"
              defaultLanguage="sql"
              value={code}
              onChange={handleEditorChange}
              onMount={remeasureEditorFont}
              theme="squidql"
              beforeMount={defineEditorTheme}
              options={EDITOR_OPTIONS}
            />
          </div>

          {/* Run / Submit */}
          <div className="p-3 flex items-center justify-end gap-3 nb-surface-2" style={{ borderTop: '1px solid var(--nb-ink)', borderBottom: '1px solid var(--nb-ink)' }}>
            <button onClick={handleRunQuery} disabled={isExecuting} className="nb-btn">
              <Play className="w-3.5 h-3.5 fill-current" />
              {isExecuting ? 'Running…' : 'Run'}
            </button>
            <button onClick={handleSubmitQuery} disabled={isSubmitting} className="nb-btn nb-btn-primary">
              <Zap className="w-3.5 h-3.5 fill-current" />
              {isSubmitting ? 'Checking…' : 'Submit'}
            </button>
          </div>

          {/* Output tabs */}
          <div role="tablist" className="flex items-center gap-2 px-4 pt-3 pb-1">
            <button role="tab" aria-selected={outputTab === 'result'} onClick={() => setOutputTab('result')} className="nb-tab">
              Result
            </button>
            <button role="tab" aria-selected={outputTab === 'tests'} onClick={() => setOutputTab('tests')} className="nb-tab flex items-center gap-1.5">
              Test cases
              <span className="opacity-80">
                {submissionResult?.totalCount ? `${submissionResult.passedCount}/${submissionResult.totalCount}` : testCases.length || ''}
              </span>
            </button>
          </div>

          {/* Output */}
          <div className="h-80 md:h-auto md:flex-1 md:min-h-[160px] overflow-y-auto p-4 text-xs">
            {outputTab === 'tests' ? (
              <TestCasesPanel
                tests={shownTests}
                loading={testsLoading}
                submitted={!!submissionResult?.testResults}
                selectedId={selectedTestId}
                onSelect={setSelectedTestId}
              />
            ) : submissionResult ? (
              submissionResult.success ? (
                <div className="nb-card overflow-hidden" style={{ borderColor: 'var(--nb-pass-edge)', boxShadow: 'var(--nb-soft)' }}>
                  <div className="nb-head nb-head-pass">
                    <span className="flex items-center gap-2">
                      <Check className="w-4 h-4 stroke-[3]" /> Accepted
                    </span>
                    <span className="text-xs">+{activeQuestion.xp} XP</span>
                  </div>
                  <div className="p-4 space-y-3">
                    <p className="text-sm font-medium nb-text">
                      All {submissionResult.totalCount} test cases passed in {submissionResult.executionTimeMs?.toFixed(0)}ms.
                    </p>
                    {nextQuestion && (
                      <button onClick={() => handleSelectQuestion(nextQuestion.id)} className="nb-btn nb-btn-primary nb-btn-sm">
                        Next problem →
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="nb-card overflow-hidden" style={{ borderColor: 'var(--nb-fail-edge)', boxShadow: 'var(--nb-soft)' }}>
                  <div className="nb-head nb-head-fail">
                    <span className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 stroke-[2.5]" /> Wrong answer
                    </span>
                    {submissionResult.totalCount ? (
                      <span className="text-xs">
                        {submissionResult.passedCount}/{submissionResult.totalCount} passed
                      </span>
                    ) : null}
                  </div>
                  <div className="p-4 space-y-3">
                    <p className="text-sm font-medium leading-relaxed nb-text">{submissionResult.message}</p>
                    {submissionResult.testResults && (
                      <button onClick={() => setOutputTab('tests')} className="nb-btn nb-btn-sm">
                        Compare with expected →
                      </button>
                    )}
                  </div>
                </div>
              )
            ) : queryResult ? (
              queryResult.error ? (
                <div className="nb-card overflow-hidden" style={{ borderColor: 'var(--nb-fail-edge)', boxShadow: 'var(--nb-soft)' }}>
                  <div className="nb-head nb-head-fail">SQL error</div>
                  <pre className="p-4 text-xs font-medium whitespace-pre-wrap nb-text">{queryResult.error}</pre>
                </div>
              ) : queryResult.rowCount === 0 ? (
                <div className="nb-card p-4 text-sm font-medium nb-muted">Query returned 0 rows.</div>
              ) : (
                <div className="space-y-3">
                  <div className="nb-label !text-[var(--nb-muted)]">
                    Result · {queryResult.rowCount} rows · {queryResult.executionTimeMs.toFixed(0)}ms
                  </div>
                  <div className="nb-card overflow-hidden" style={{ borderWidth: 1, boxShadow: 'var(--nb-soft)' }}>
                    <ResultTable result={queryResult} maxHeight="max-h-52" />
                  </div>
                  {sampleTest && (
                    <div className="text-xs font-medium nb-muted">
                      Run uses the sample data only. Compare with the expected output, then Submit to check all {testCases.length} test cases.
                    </div>
                  )}
                </div>
              )
            ) : (
              <div className="h-full flex flex-col items-center justify-center gap-2 text-center">
                <Play className="w-6 h-6 nb-muted" />
                <p className="text-xs font-medium nb-muted">Run to see your result · Submit to check all test cases</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
