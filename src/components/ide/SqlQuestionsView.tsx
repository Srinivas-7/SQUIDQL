import React, { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import type { QueryResult, SubmissionResult, UserProgress, UserProfile, TestCaseRun } from '../../types';
import { CHALLENGES, ALL_CHALLENGES } from '../../data/challenges';
import { executeQuery, submitChallengeQuery, getChallengeTestCases } from '../../services/sqlEngine';
import { ProblemStatement, SampleTable, ExpectedOutputCard, TestCasesPanel, ResultTable } from './WorkspaceParts';
import { cameFromChallenge } from '../../services/challenge';
import { recordChallengeSolved, saveQueryDraft, getQueryDraft } from '../../services/storage';
import { EDITOR_OPTIONS, defineEditorTheme, remeasureEditorFont } from './editorSetup';
import { SqlSheet } from '../resources/SqlSheet';
import confetti from 'canvas-confetti';
import { AlertTriangle, Check, FileText, ListOrdered, RotateCcw } from 'lucide-react';
import { Fold, ProblemLinks, ProblemNav, RunButtons, Workspace } from '../common/Workspace';
import { scrollTop } from '../layout/scrollTop';

interface SqlQuestionsViewProps {
  initialQuestionId?: number | null;
  progress: UserProgress;
  profile: UserProfile;
  onNavigate?: (page: any, questionId?: number, trackId?: string) => void;
  onProgressUpdated: (updated: UserProgress) => void;
  onOpenGoogleAuth?: () => void;
}

export const SqlQuestionsView: React.FC<SqlQuestionsViewProps> = ({
  initialQuestionId = null,
  progress,
  profile,
  onNavigate,
  onProgressUpdated,
}) => {
  // Active selected question ID: if null, shows the problem list!
  const [activeQuestionId, setActiveQuestionId] = useState<number | null>(initialQuestionId);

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
  const [tab, setTab] = useState('problem');
  const [panelOpen, setPanelOpen] = useState(false);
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
      setTab('problem');
      setPanelOpen(false);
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
    scrollTop();
  };

  const handleBackToList = () => {
    if (cameFromChallenge()) onNavigate?.('challenge');
    else onNavigate?.('resources', undefined, activeQuestion?.track || 'workout-50');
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
    setPanelOpen(true);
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
    setPanelOpen(true);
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
          0,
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

  if (!activeQuestion) {
    return <SqlSheet progress={progress} onOpen={(p) => handleSelectQuestion(p.id)} onTrack={(id) => onNavigate?.('resources', undefined, id)} onChallenge={() => onNavigate?.('challenge')} />;
  }

  // -------------------------------------------------------------
  // Two-panel workspace for one problem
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

  const totals = submissionResult?.totalCount ? ` ${submissionResult.passedCount}/${submissionResult.totalCount}` : testCases.length ? ` ${testCases.length}` : '';

  return (
    <Workspace
      key={activeQuestion.id}
      tab={tab}
      onTab={setTab}
      tabs={[
        {
          id: 'problem',
          label: 'Problem',
          icon: FileText,
          content: (
            <article className="pb">
              <h1>{currentIndex + 1}. {activeQuestion.title}</h1>
              <div className="pb-tags">
                <span className={`nb-diff nb-diff-${activeQuestion.difficulty.toLowerCase()}`}>{activeQuestion.difficulty}</span>
                <span className="nb-tag">{trackBadgeName}</span>
                <span className="nb-tag">+{activeQuestion.xp} XP</span>
              </div>
              <ProblemStatement challenge={activeQuestion} expectedColumns={sampleTest?.expected.columns} />
              <h2>Sample data:</h2>
              <div className="space-y-3">{activeQuestion.tables.map((table) => <SampleTable key={table.name} table={table} />)}</div>
              <ExpectedOutputCard expected={sampleTest?.expected} explanation={activeQuestion.explanation} loading={testsLoading} />
              {activeQuestion.hints.length > 0 && <h2>Stuck?</h2>}
              {activeQuestion.hints.map((hint, n) => <Fold key={hint} title={`Hint ${n + 1}`}><p>{hint}</p></Fold>)}
            </article>
          ),
        },
        {
          id: 'track',
          label: 'Track',
          icon: ListOrdered,
          content: <ProblemLinks items={currentTrackList.map((c) => ({ key: c.id, title: c.title, difficulty: c.difficulty, done: !!progress.completedChallenges[c.id], current: c.id === activeQuestion.id, open: () => handleSelectQuestion(c.id) }))} />,
        },
      ]}
      foot={
        <ProblemNav
          back={cameFromChallenge() ? 'Challenge' : 'Problems'}
          onBack={handleBackToList}
          position={currentIndex + 1}
          total={currentTrackList.length}
          onPrev={prevQuestion ? () => handleSelectQuestion(prevQuestion.id) : undefined}
          onNext={nextQuestion ? () => handleSelectQuestion(nextQuestion.id) : undefined}
        />
      }
      file="query.sql"
      fileNote={isCurrentSolved && <span className="nb-diff nb-diff-easy"><Check size={12} aria-hidden="true" /> Solved</span>}
      tools={
        <>
          <span className="ws-lang">SQLite</span>
          <RunButtons running={isExecuting ? 'run' : isSubmitting ? 'submit' : null} onRun={handleRunQuery} onSubmit={handleSubmitQuery} />
        </>
      }
      editor={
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
      }
      panel={{
        tabs: [{ id: 'result', label: 'Result' }, { id: 'tests', label: `Tests${totals}` }],
        current: outputTab,
        onPick: (id) => setOutputTab(id as 'result' | 'tests'),
        open: panelOpen,
        onOpen: setPanelOpen,
        content: outputTab === 'tests' ? (
          <TestCasesPanel tests={shownTests} loading={testsLoading} submitted={!!submissionResult?.testResults} selectedId={selectedTestId} onSelect={setSelectedTestId} />
        ) : submissionResult ? (
          <div className={`ws-verdict ${submissionResult.success ? 'is-pass' : 'is-fail'}`}>
            {submissionResult.success ? <Check size={16} aria-hidden="true" /> : <AlertTriangle size={16} aria-hidden="true" />}
            <p>
              <b>{submissionResult.success ? 'Accepted' : 'Wrong answer'}</b>
              {submissionResult.success
                ? `All ${submissionResult.totalCount} test cases passed in ${submissionResult.executionTimeMs?.toFixed(0)}ms. +${activeQuestion.xp} XP`
                : submissionResult.message}
            </p>
            {submissionResult.success && nextQuestion && <button onClick={() => handleSelectQuestion(nextQuestion.id)} className="nb-btn nb-btn-primary">Next problem</button>}
            {!submissionResult.success && submissionResult.testResults && <button onClick={() => setOutputTab('tests')} className="nb-btn">Compare</button>}
          </div>
        ) : queryResult?.error ? (
          <div className="ws-verdict is-fail"><AlertTriangle size={16} aria-hidden="true" /><p><b>SQL error</b>{queryResult.error}</p></div>
        ) : queryResult ? (
          <div className="space-y-3">
            <p className="nb-label">{queryResult.rowCount} {queryResult.rowCount === 1 ? 'row' : 'rows'} · {queryResult.executionTimeMs.toFixed(0)}ms</p>
            {queryResult.rowCount > 0 && <div className="nb-box"><ResultTable result={queryResult} maxHeight="" /></div>}
            {sampleTest && <p className="nb-muted">Run uses the sample data only. Submit checks all {testCases.length} test cases.</p>}
          </div>
        ) : (
          <div className="ws-empty">
            <b>You have not run your query yet</b>
            <p>Run shows its result on the sample data. Submit checks all test cases.</p>
          </div>
        ),
      }}
      status={
        <>
          <span>Draft saved on this device</span>
          <button className="ap-icon" onClick={handleReset} aria-label="Reset the query" title="Reset the query"><RotateCcw size={14} /></button>
        </>
      }
    />
  );
};
