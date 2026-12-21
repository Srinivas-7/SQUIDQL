import React from 'react';
import type { UserProfile, UserProgress } from '../../types';
import { CHALLENGES, ALL_CHALLENGES } from '../../data/challenges';
import { Check, LogOut, ArrowRight, Zap, Flame, Trophy, Target } from 'lucide-react';
import { DoodleAvatar } from '../common/DoodleAvatar';
import type { NavPage } from '../layout/Navbar';

interface ProfileViewProps {
  profile: UserProfile;
  progress: UserProgress;
  onNavigate: (page: NavPage, questionId?: number) => void;
  onOpenGoogleAuth: () => void;
  onSignOut: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ profile, progress, onNavigate, onOpenGoogleAuth, onSignOut }) => {
  const solved = progress.completedChallenges || {};
  const solvedChallenges = ALL_CHALLENGES.filter((c) => !!solved[c.id]);
  // SQL 50 progress counts only SQL 50 problems (other tracks are listed below).
  const sql50Solved = CHALLENGES.filter((c) => !!solved[c.id]).length;
  const sql50Percent = Math.round((sql50Solved / CHALLENGES.length) * 100);

  const stats = [
    { icon: Target, fill: 'nb-fill-yellow', label: 'Solved (all tracks)', value: solvedChallenges.length },
    { icon: Zap, fill: 'nb-fill-pink', label: 'Total XP', value: progress.totalXp || 0 },
    { icon: Flame, fill: 'nb-fill-orange', label: 'Current streak', value: `${progress.currentStreak || 0}d` },
    { icon: Trophy, fill: 'nb-fill-cyan', label: 'Best streak', value: `${progress.bestStreak || 0}d` },
  ];

  return (
    <div className="flex-1 py-12 sm:py-16 nb-page">
      <div className="max-w-3xl mx-auto px-5 sm:px-8 space-y-8">
        <div className="flex items-center justify-between gap-3 pb-4" style={{ borderBottom: '3px solid var(--nb-ink)' }}>
          <h1 className="font-display text-3xl sm:text-5xl uppercase nb-text">Profile</h1>
          <span className="nb-badge">
            {sql50Solved}/{CHALLENGES.length} SQL 50
          </span>
        </div>

        {/* Identity */}
        <section className="nb-card nb-card-accent overflow-hidden">
          <div className="nb-head nb-head-violet">
            <span>{profile.isGuest ? 'Guest session' : 'Signed in'}</span>
            {!profile.isGuest && <span className="text-[10px]">Since {profile.memberSince}</span>}
          </div>
          <div className="p-6 sm:p-8 space-y-6">
            {profile.isGuest ? (
              <div className="space-y-5 text-center py-2">
                <h2 className="font-display text-xl uppercase nb-text">Playing as a guest</h2>
                <p className="font-sans text-base font-medium max-w-md mx-auto nb-muted">
                  Your progress is saved in this browser. Sign in with Google to keep it safe and use it on any device.
                </p>
                <button onClick={onOpenGoogleAuth} className="nb-btn nb-btn-primary">
                  Continue with Google <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <DoodleAvatar name={profile.username} avatarUrl={profile.avatarUrl} size="lg" />
                  <div className="min-w-0 space-y-1">
                    <h2 className="font-display text-xl sm:text-2xl uppercase truncate nb-text">{profile.username}</h2>
                    <div className="font-mono text-xs font-bold truncate nb-muted">{profile.email}</div>
                  </div>
                </div>
                <button onClick={onSignOut} className="nb-btn nb-btn-sm self-start sm:self-auto">
                  <LogOut className="w-3.5 h-3.5" /> Sign out
                </button>
              </div>
            )}

            <div className="space-y-2 pt-4" style={{ borderTop: '2px dashed var(--nb-grid)' }}>
              <div className="flex items-center justify-between font-mono text-xs font-black uppercase nb-text">
                <span>SQL 50 progress</span>
                <span>
                  {sql50Solved} / {CHALLENGES.length} ({sql50Percent}%)
                </span>
              </div>
              <div className="nb-progress">
                <span style={{ width: `${sql50Percent}%` }} />
              </div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {stats.map((s) => (
            <div key={s.label} className={`nb-card ${s.fill} p-4 space-y-1`}>
              <s.icon className="w-5 h-5" />
              <div className="font-display text-3xl">{s.value}</div>
              <div className="font-mono text-[10px] font-black uppercase">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Solved list */}
        <section className="nb-card overflow-hidden">
          <div className="nb-head nb-head-lime">
            <span>Solved problems</span>
            <span className="text-[10px] nb-muted">{solvedChallenges.length}</span>
          </div>
          {solvedChallenges.length === 0 ? (
            <div className="p-8 text-center space-y-4">
              <p className="font-sans text-base font-medium nb-muted">No problems solved yet.</p>
              <button onClick={() => onNavigate('questions', 1)} className="nb-btn nb-btn-primary nb-btn-sm">
                Start with problem 1 <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div>
              {solvedChallenges.map((c) => (
                <div key={c.id} onClick={() => onNavigate('questions', c.id)} className="nb-row group">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="nb-check nb-check-on">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                    <span className="font-sans text-sm font-semibold truncate nb-text">{c.title}</span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className={`nb-diff nb-diff-${c.difficulty.toLowerCase()}`}>{c.difficulty}</span>
                    <ArrowRight className="w-4 h-4 nb-muted group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
