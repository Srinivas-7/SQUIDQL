import React, { useState, useRef, useEffect } from 'react';
import type { UserProfile } from '../../types';
import { DoodleAvatar } from '../common/DoodleAvatar';
import { ThemeToggle } from '../common/ThemeToggle';
import { ChevronDown, Database, Layers, LogOut, Menu, Merge, Parentheses, Play, Route, Shapes, Trophy, User as UserIcon, X } from 'lucide-react';

export type NavPage = 'home' | 'questions' | 'resources' | 'profile' | 'login';

interface NavbarProps {
  currentPage: NavPage;
  onNavigate: (page: NavPage, questionId?: number, trackId?: string) => void;
  profile: UserProfile;
  onSignOut: () => void;
}

const PRODUCT = [
  { href: '#playground', icon: Play, title: 'Live query', body: 'Run real SQL on this page' },
  { href: '#how', icon: Route, title: 'How it works', body: 'Read, write, run, submit' },
  { href: '#clauses', icon: Shapes, title: 'Clauses', body: 'What each one answers' },
  { href: '#tracks', icon: Layers, title: 'Tracks', body: 'Seven ways to practice' },
];

/** First problem of each SQL 50 stage. */
const PRACTICE = [
  { id: 1, icon: Database, title: 'Foundations', body: 'Filters, groups and HAVING' },
  { id: 11, icon: Merge, title: 'Joins', body: 'Match rows across tables' },
  { id: 53, icon: Parentheses, title: 'Subqueries', body: 'Questions inside questions' },
  { id: 41, icon: Trophy, title: 'Interview arena', body: 'Ties, streaks and rankings' },
];

type OpenMenu = 'product' | 'practice' | 'user' | 'mobile' | null;

export const Navbar: React.FC<NavbarProps> = ({ onNavigate, profile, onSignOut }) => {
  const [open, setOpen] = useState<OpenMenu>(null);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const go = (e: React.MouseEvent, page: NavPage, questionId?: number) => {
    e.preventDefault();
    setOpen(null);
    onNavigate(page, questionId);
  };
  const toggle = (menu: OpenMenu) => setOpen((cur) => (cur === menu ? null : menu));
  const signOut = () => {
    setOpen(null);
    onSignOut();
  };

  return (
    <>
      <a href="/questions" className="sq-bar" onClick={(e) => go(e, 'questions', 1)}>
        <span>Every SQL problem is free, no account needed.</span>
        <b>▶ Start solving →</b>
      </a>
      <header className="sq-nav" ref={ref}>
        <div className="sq-wrap sq-nav-in">
          <a href="/" onClick={(e) => go(e, 'home')} className="sq-logo" aria-label="SquidQL home">
            <span className="sq-mark"><img src="/squidql-ink.png" alt="" /></span>
            <span>squid<b>ql</b></span>
          </a>

          <nav aria-label="Main">
            <ul className="sq-menu">
              <li onMouseEnter={() => setOpen('product')} onMouseLeave={() => setOpen(null)}>
                <button aria-expanded={open === 'product'} onClick={() => setOpen('product')}>Product <ChevronDown className="chev" /></button>
                <div className={`sq-mega ${open === 'product' ? 'open' : ''}`}>
                  {PRODUCT.map((p) => (
                    <a key={p.href} href={p.href} onClick={() => setOpen(null)}>
                      <span className="mi"><p.icon size={19} /></span>
                      <span><b>{p.title}</b><small>{p.body}</small></span>
                    </a>
                  ))}
                </div>
              </li>
              <li onMouseEnter={() => setOpen('practice')} onMouseLeave={() => setOpen(null)}>
                <button aria-expanded={open === 'practice'} onClick={() => setOpen('practice')}>Practice <ChevronDown className="chev" /></button>
                <div className={`sq-mega ${open === 'practice' ? 'open' : ''}`}>
                  {PRACTICE.map((p) => (
                    <a key={p.id} href="/questions" onClick={(e) => go(e, 'questions', p.id)}>
                      <span className="mi"><p.icon size={19} /></span>
                      <span><b>{p.title}</b><small>{p.body}</small></span>
                    </a>
                  ))}
                </div>
              </li>
              <li><a href="/questions" onClick={(e) => go(e, 'questions')}>Problems</a></li>
              <li><a href="/resources" onClick={(e) => go(e, 'resources')}>Tracks</a></li>
              <li><a href="#faq">FAQ</a></li>
            </ul>
          </nav>

          <div className="sq-nav-r">
            <ThemeToggle />
            {profile.isGuest ? (
              <a href="/login" onClick={(e) => go(e, 'login')} className="sq-btn sq-btn-dark">Sign in</a>
            ) : (
              <div className="relative">
                <button onClick={() => toggle('user')} className="flex" aria-label={`Account: ${profile.username}`} aria-expanded={open === 'user'}>
                  <DoodleAvatar name={profile.username} avatarUrl={profile.avatarUrl} size="md" />
                </button>
                {open === 'user' && (
                  <div className="sq-pop">
                    <div className="px-3 py-2">
                      <div className="font-bold truncate">{profile.username}</div>
                      <div className="text-xs truncate nb-muted">{profile.email}</div>
                    </div>
                    <a href="/profile" onClick={(e) => go(e, 'profile')}><UserIcon size={16} /> My profile</a>
                    <button onClick={signOut}><LogOut size={16} /> Sign out</button>
                  </div>
                )}
              </div>
            )}
            <button onClick={() => toggle('mobile')} className="min-[961px]:hidden p-2" aria-label="Toggle menu" aria-expanded={open === 'mobile'}>
              {open === 'mobile' ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>

          {open === 'mobile' && (
            <div className="sq-pop wide min-[961px]:hidden">
              <a href="/questions" onClick={(e) => go(e, 'questions')}>Problems</a>
              <a href="/resources" onClick={(e) => go(e, 'resources')}>Tracks</a>
              {!profile.isGuest && <a href="/profile" onClick={(e) => go(e, 'profile')}>My profile</a>}
              <a href="#how" onClick={() => setOpen(null)}>How it works</a>
              <a href="#faq" onClick={() => setOpen(null)}>FAQ</a>
            </div>
          )}
        </div>
      </header>
    </>
  );
};
