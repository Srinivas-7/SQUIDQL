import React, { useState, useMemo } from 'react';
import { SQL_RESOURCES } from '../../data/resources';
import { LEETCODE_50_CHALLENGES, OTHER_TRACK_CHALLENGES } from '../../data/challenges';
import type { Challenge, UserProgress } from '../../types';
import { loadUserProgress } from '../../services/storage';
import {
  Search,
  ExternalLink,
  X,
  Compass,
  Check,
  FileText,
  Copy,
  Play,
  ArrowLeft,
  ArrowRight,
  Database,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import type { NavPage } from '../layout/Navbar';

interface ResourcesViewProps {
  initialResourceId?: string | null;
  onNavigate?: (page: NavPage, questionId?: number, trackId?: string) => void;
  progress?: UserProgress;
}

const getProblemsForResource = (resourceId: string): Challenge[] =>
  resourceId === 'leetcode-50'
    ? LEETCODE_50_CHALLENGES
    : OTHER_TRACK_CHALLENGES.filter((c) => (c.track || '') === resourceId);

export const ResourcesView: React.FC<ResourcesViewProps> = ({ initialResourceId = null, onNavigate, progress: externalProgress }) => {
  const [selectedResourceId, setSelectedResourceId] = useState<string | null>(initialResourceId);
  const [resourceSearchQuery, setResourceSearchQuery] = useState('');
  const [solutionModalProblem, setSolutionModalProblem] = useState<Challenge | null>(null);
  const [copiedQuery, setCopiedQuery] = useState(false);
  const userProgress = externalProgress || loadUserProgress();

  const handleCopySolution = (query: string) => {
    navigator.clipboard.writeText(query);
    setCopiedQuery(true);
    setTimeout(() => setCopiedQuery(false), 2000);
  };

  const selectedResource = useMemo(
    () => (selectedResourceId ? SQL_RESOURCES.find((r) => r.id === selectedResourceId) || null : null),
    [selectedResourceId]
  );

  const selectedResourceProblems = useMemo(
    () => (selectedResourceId ? getProblemsForResource(selectedResourceId) : []),
    [selectedResourceId]
  );

  const filteredResourceProblems = useMemo(() => {
    if (!resourceSearchQuery.trim()) return selectedResourceProblems;
    const q = resourceSearchQuery.toLowerCase();
    return selectedResourceProblems.filter(
      (p) => p.title.toLowerCase().includes(q) || (p.section || '').toLowerCase().includes(q) || p.difficulty.toLowerCase().includes(q)
    );
  }, [selectedResourceProblems, resourceSearchQuery]);

  const groupedSections = useMemo(() => {
    const groups: Record<string, Challenge[]> = {};
    filteredResourceProblems.forEach((prob) => {
      const sec = prob.section || 'General Practice';
      (groups[sec] ||= []).push(prob);
    });
    return groups;
  }, [filteredResourceProblems]);

  // ---------------------------------------------------------------------------
  // Track page
  // ---------------------------------------------------------------------------
  if (selectedResource) {
    const totalCount = selectedResourceProblems.length;
    const solvedCount = selectedResourceProblems.filter((p) => !!userProgress.completedChallenges[p.id]).length;
    const progressPct = totalCount > 0 ? Math.round((solvedCount / totalCount) * 100) : 0;

    return (
      <div className="flex-1 py-8 sm:py-12 min-h-screen nb-page">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 space-y-8">
          <div className="flex items-center justify-between gap-4">
            <button
              onClick={() => {
                setSelectedResourceId(null);
                setResourceSearchQuery('');
              }}
              className="nb-btn nb-btn-sm"
            >
              <ArrowLeft className="w-4 h-4 stroke-[3]" /> All resources
            </button>
            <a
              href={selectedResource.destination}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-xs font-black uppercase flex items-center gap-1.5 underline decoration-2 underline-offset-4 nb-accent"
            >
              Official site <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <section className="nb-card nb-card-accent overflow-hidden">
            <div className="nb-head nb-head-violet flex-wrap">
              <span className="flex items-center gap-2">
                {selectedResource.category} · {selectedResource.level}
              </span>
              <span className="text-[10px]">
                {solvedCount} / {totalCount} solved ({progressPct}%)
              </span>
            </div>
            <div className="p-6 sm:p-8 space-y-5">
              {selectedResource.tagline && <span className="nb-badge nb-badge-plain">{selectedResource.tagline}</span>}
              <h1 className="font-display text-3xl sm:text-4xl uppercase nb-text">{selectedResource.title}</h1>
              <p className="font-sans text-base font-medium max-w-3xl leading-relaxed nb-muted">{selectedResource.description}</p>
              <div className="nb-progress">
                <span style={{ width: `${progressPct}%` }} />
              </div>
            </div>
          </section>

          <div className="relative max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 nb-muted z-10" />
            <input
              type="text"
              value={resourceSearchQuery}
              onChange={(e) => setResourceSearchQuery(e.target.value)}
              placeholder={`Search ${selectedResource.title} questions…`}
              className="nb-input !pl-10 !pr-9"
              aria-label="Search questions"
            />
            {resourceSearchQuery && (
              <button onClick={() => setResourceSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 nb-muted" aria-label="Clear search">
                <X className="w-4 h-4 stroke-[3]" />
              </button>
            )}
          </div>

          <div className="space-y-7">
            {Object.keys(groupedSections).length === 0 ? (
              <div className="nb-card p-8 text-center space-y-1">
                <p className="font-display uppercase nb-text">No questions found</p>
                <p className="font-sans text-sm nb-muted">Try a different search.</p>
              </div>
            ) : (
              Object.entries(groupedSections).map(([sectionName, sectionProblems]) => (
                <section key={sectionName} className="nb-card overflow-hidden">
                  <div className="nb-head nb-head-cyan">
                    <span>{sectionName}</span>
                    <span className="text-[10px] nb-muted">
                      {sectionProblems.filter((p) => !!userProgress.completedChallenges[p.id]).length} / {sectionProblems.length} solved
                    </span>
                  </div>
                  <div>
                    {sectionProblems.map((problem) => {
                      const isSolved = !!userProgress.completedChallenges[problem.id];
                      return (
                        <div
                          key={problem.id}
                          className="nb-row group"
                          onClick={() => onNavigate && onNavigate('questions', problem.id, selectedResource.id)}
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <span className={`nb-check ${isSolved ? 'nb-check-on' : ''}`}>{isSolved && <Check className="w-3.5 h-3.5 stroke-[3]" />}</span>
                            <span className="font-sans text-sm font-semibold truncate nb-text group-hover:translate-x-0.5 transition-transform">
                              {problem.title}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 sm:gap-5 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSolutionModalProblem(problem);
                              }}
                              className="flex items-center gap-1.5 font-mono text-[11px] font-black uppercase nb-muted hover:underline underline-offset-4"
                              title="View solution"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">Solution</span>
                            </button>
                            <span className={`nb-diff nb-diff-${problem.difficulty.toLowerCase()} min-w-[64px] justify-center`}>{problem.difficulty}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ))
            )}
          </div>

          {solutionModalProblem && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center p-4 nb-overlay"
              onClick={() => setSolutionModalProblem(null)}
              role="dialog"
              aria-modal="true"
              aria-label={`${solutionModalProblem.title} solution`}
            >
              <div className="nb-card nb-card-accent max-w-2xl w-full overflow-hidden" onClick={(e) => e.stopPropagation()}>
                <div className="nb-head nb-head-violet">
                  <span className="flex items-center gap-2 truncate">
                    <FileText className="w-4 h-4" /> {solutionModalProblem.title}
                  </span>
                  <button onClick={() => setSolutionModalProblem(null)} className="nb-btn nb-btn-sm nb-btn-icon !w-7 !h-7" aria-label="Close">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-6 space-y-4">
                  <p className="font-sans text-sm font-medium whitespace-pre-line nb-muted">{solutionModalProblem.description}</p>
                  <div className="relative nb-surface-2 p-4 overflow-x-auto" style={{ border: '2px solid var(--nb-ink)' }}>
                    <pre className="font-mono text-sm font-bold whitespace-pre-wrap pr-20 nb-accent">
                      {solutionModalProblem.solutionQuery || '-- Solution available inside the editor'}
                    </pre>
                    {solutionModalProblem.solutionQuery && (
                      <button onClick={() => handleCopySolution(solutionModalProblem.solutionQuery || '')} className="nb-btn nb-btn-sm absolute top-3 right-3">
                        {copiedQuery ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedQuery ? 'Copied' : 'Copy'}
                      </button>
                    )}
                  </div>
                  <div className="flex items-center justify-end gap-3 pt-1">
                    <button onClick={() => setSolutionModalProblem(null)} className="nb-btn nb-btn-sm">
                      Close
                    </button>
                    <button
                      onClick={() => {
                        const pid = solutionModalProblem.id;
                        setSolutionModalProblem(null);
                        onNavigate?.('questions', pid, selectedResource.id);
                      }}
                      className="nb-btn nb-btn-primary nb-btn-sm"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" /> Open in editor
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Resource grid
  // ---------------------------------------------------------------------------
  return (
    <div className="flex-1 py-10 sm:py-14 min-h-screen nb-page">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-10">
        <div className="pb-6 space-y-3" style={{ borderBottom: '3px solid var(--nb-ink)' }}>
          <div className="flex items-center gap-3">
            <span
              className="w-11 h-11 flex items-center justify-center"
              style={{ background: 'var(--nb-violet)', color: 'var(--nb-violet-text)', border: '3px solid var(--nb-ink-strong)', boxShadow: '3px 3px 0 0 var(--nb-sticker-shadow)' }}
            >
              <Compass className="w-5 h-5 stroke-[2.5]" />
            </span>
            <h1 className="font-display text-3xl sm:text-5xl uppercase nb-text">SQL Resources</h1>
          </div>
          <p className="font-sans text-base font-medium max-w-2xl leading-relaxed nb-muted">
            Pick a track to open its study plan and practice every problem in the SQL editor.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {SQL_RESOURCES.map((resource, idx) => {
            const problems = getProblemsForResource(resource.id);
            const solved = problems.filter((p) => !!userProgress.completedChallenges[p.id]).length;
            const pct = problems.length ? Math.round((solved / problems.length) * 100) : 0;
            const Icon = resource.id === 'leetcode-50' ? Sparkles : resource.id === 'hackerrank-sql' ? Database : BookOpen;
            const featured = resource.id === 'leetcode-50';

            return (
              <button
                key={resource.id}
                onClick={() => setSelectedResourceId(resource.id)}
                className={`nb-card nb-card-hover text-left flex flex-col overflow-hidden ${featured ? 'nb-card-accent' : ''}`}
              >
                <div className={`nb-head ${['nb-head-yellow', 'nb-head-cyan', 'nb-head-pink', 'nb-head-lime', 'nb-head-orange', 'nb-head-purple'][idx % 6]}`}>
                  <span className="truncate">{resource.category}</span>
                  <span className="text-[10px]">{problems.length} Qs</span>
                </div>
                <div className="p-6 flex-1 flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <span
                      className="w-10 h-10 flex items-center justify-center"
                      style={{ background: 'var(--nb-surface-2)', border: '2px solid var(--nb-ink)' }}
                    >
                      <Icon className="w-5 h-5 nb-accent" />
                    </span>
                    {resource.tagline && <span className="nb-tag">{resource.tagline}</span>}
                  </div>
                  <h2 className="font-display text-xl uppercase leading-tight nb-text">{resource.title}</h2>
                  <p className="font-sans text-sm font-medium line-clamp-3 leading-relaxed nb-muted">{resource.description}</p>
                  <div className="mt-auto space-y-3 pt-2">
                    <div className="nb-progress !h-3">
                      <span style={{ width: `${pct}%` }} />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-black uppercase nb-muted">
                        {resource.level} · {solved}/{problems.length}
                      </span>
                      <span className="nb-btn nb-btn-primary nb-btn-sm">
                        Open <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
