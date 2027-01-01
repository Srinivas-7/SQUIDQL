import React from 'react';
import { ArrowRight, CircleCheck, Flame, Target, Trophy, Zap } from 'lucide-react';
import { ALL_CHALLENGES } from '../../data/challenges';
import { DSA_PATTERNS, DSA_SLUGS } from '../../data/dsa';
import { isStudied } from '../../services/storage';
import type { UserProfile, UserProgress } from '../../types';
import { DoodleAvatar } from '../common/DoodleAvatar';
import { ProblemTable, SheetPage, type ProblemRow } from '../common/Sheet';
import type { NavPage } from '../layout/Navbar';

interface ProfileViewProps {
  profile: UserProfile;
  progress: UserProgress;
  onNavigate: (page: NavPage, questionId?: number, trackId?: string) => void;
  onOpenGoogleAuth: () => void;
  onSignOut: () => void;
}

const DSA_TITLES = new Map(DSA_PATTERNS.flatMap((p) => p.problems.map((x) => [x.slug, { ...x, topic: p.name }] as const)));

export const ProfileView: React.FC<ProfileViewProps> = ({ profile, progress, onNavigate, onOpenGoogleAuth, onSignOut }) => {
  const dsaSolved = DSA_SLUGS.filter((slug) => isStudied(progress, `dsa:${slug}`));
  const sqlSolved = ALL_CHALLENGES.filter((c) => !!progress.completedChallenges[c.id]);
  const lessons = Object.entries(progress.studyMarks ?? {}).filter(([key, mark]) => key.startsWith('core:') && mark.done).length;

  const stats = [
    { icon: Target, label: 'Problems solved', value: dsaSolved.length + sqlSolved.length },
    { icon: Zap, label: 'XP from SQL', value: progress.totalXp || 0 },
    { icon: Flame, label: 'Current streak', value: `${progress.currentStreak || 0}d` },
    { icon: Trophy, label: 'Best streak', value: `${progress.bestStreak || 0}d` },
  ];
  const courses: { name: string; content: string; page: NavPage; done: string; percent?: number }[] = [
    { name: 'DSA sheet', content: `${DSA_PATTERNS.length} topics, ${DSA_SLUGS.length} problems`, page: 'dsa', done: `${dsaSolved.length} / ${DSA_SLUGS.length}`, percent: (dsaSolved.length / DSA_SLUGS.length) * 100 },
    { name: 'SQL practice', content: `${ALL_CHALLENGES.length} problems`, page: 'resources', done: `${sqlSolved.length} / ${ALL_CHALLENGES.length}`, percent: (sqlSolved.length / ALL_CHALLENGES.length) * 100 },
    { name: 'Core subjects', content: 'OOP, DBMS, OS and networks', page: 'core', done: `${lessons} revised` },
  ];
  const solved: ProblemRow[] = [
    ...dsaSolved.map((slug) => ({ key: slug, ...DSA_TITLES.get(slug)!, topics: [DSA_TITLES.get(slug)!.topic], open: () => onNavigate('dsa', undefined, slug) })),
    ...sqlSolved.map((c) => ({ key: c.id, title: c.title, difficulty: c.difficulty, topics: ['SQL'], open: () => onNavigate('questions', c.id) })),
  ].map((row, i) => ({ ...row, number: i + 1, done: true }));
  const nextSlug = DSA_SLUGS.find((slug) => !dsaSolved.includes(slug));
  const next = nextSlug ? DSA_TITLES.get(nextSlug) : undefined;

  return (
    <SheetPage progress={progress} onChallenge={() => onNavigate('challenge')} next={next && { title: next.title, note: `${next.topic} · ${next.difficulty}`, open: () => onNavigate('dsa', undefined, next.slug) }}>
      <header className="sh-hello">
        {!profile.isGuest && <DoodleAvatar name={profile.username} avatarUrl={profile.avatarUrl} size="md" />}
        <div>
          <h1>{profile.isGuest ? 'Your dashboard' : `Hi, ${profile.username}`}</h1>
          <p>{profile.isGuest ? 'Your progress is saved in this browser. Log in to keep it on every device.' : `${profile.email} · Since ${profile.memberSince}`}</p>
        </div>
        {profile.isGuest ? <button className="nb-btn nb-btn-white" onClick={onOpenGoogleAuth}>Log in with Google</button> : <button className="nb-btn" onClick={onSignOut}>Sign out</button>}
      </header>

      <dl className="sh-stats">
        {stats.map((s) => <div key={s.label} className="sh-card"><dt><s.icon size={14} aria-hidden="true" /> {s.label}</dt><dd>{s.value}</dd></div>)}
      </dl>

      <h2 className="sh-title">Your courses</h2>
      <div className="sh-table sh-courses">
        <table>
          <thead><tr><th scope="col">Course</th><th scope="col" className="sh-wide">Content</th><th scope="col">Progress</th></tr></thead>
          <tbody>
            {courses.map((c) => (
              <tr key={c.page} onClick={() => onNavigate(c.page)}>
                <td><CircleCheck size={14} aria-hidden="true" /><button>{c.name}</button></td>
                <td className="sh-wide">{c.content}</td>
                <td><span className="sh-bar">{c.percent !== undefined && <span className="nb-progress"><span style={{ width: `${c.percent}%` }} /></span>}{c.done}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="sh-title">Solved problems</h2>
      {solved.length > 0 ? <ProblemTable groups={[{ rows: solved }]} /> : (
        <div className="sh-card sh-empty">
          <p>No problems solved yet.</p>
          <button className="nb-btn mt-3" onClick={() => onNavigate('dsa')}>Open the DSA sheet <ArrowRight size={14} aria-hidden="true" /></button>
        </div>
      )}
    </SheetPage>
  );
};
