import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Award, BookOpen, ChevronUp, CodeXml, Gauge, House, LayoutDashboard, LogIn, LogOut, PanelLeft } from 'lucide-react';
import { CHALLENGE_DAYS, challengeDay } from '../../services/challenge';
import type { UserProfile, UserProgress } from '../../types';
import { DoodleAvatar } from '../common/DoodleAvatar';
import type { NavPage } from './Navbar';
import './shell.css';

interface AppShellProps {
  currentPage: NavPage;
  onNavigate: (page: NavPage) => void;
  profile: UserProfile;
  progress: UserProgress;
  onSignOut: () => void;
  /** Shown between the top bar and the page. */
  notice?: React.ReactNode;
  children: React.ReactNode;
}

const PINNED_KEY = 'squidql:sidebar';
const readPinned = () => {
  try { return localStorage.getItem(PINNED_KEY) !== 'closed'; } catch { return true; }
};

/** The app frame of every inner page: a sidebar, a slim top bar, and the page that scrolls inside. */
export const AppShell: React.FC<AppShellProps> = ({ currentPage, onNavigate, profile, progress, onSignOut, notice, children }) => {
  const [pinned, setPinned] = useState(readPinned);
  // On small screens and full-width pages the sidebar opens above the page.
  const [overlay, setOverlay] = useState(false);
  const [practice, setPractice] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const side = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!overlay) return;
    side.current?.querySelector('button')?.focus();
    const onDown = (e: MouseEvent) => {
      if (!side.current?.contains(e.target as Node)) setOverlay(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOverlay(false);
      root.current?.querySelector<HTMLElement>('.ap-chip button')?.focus();
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [overlay]);

  const toggle = () => {
    const full = !!root.current?.querySelector('.ap-full');
    if (full || window.innerWidth < 1024) {
      setOverlay(!overlay);
      return;
    }
    setOverlay(false);
    setPinned(!pinned);
    try { localStorage.setItem(PINNED_KEY, pinned ? 'closed' : 'open'); } catch { /* storage is blocked */ }
  };

  const active = currentPage === 'questions' ? 'resources' : currentPage;
  const link = (page: NavPage, className = 'ap-link') => ({
    href: page === 'home' ? '/' : `/${page}`,
    className,
    'aria-current': active === page ? ('page' as const) : undefined,
    onClick: (e: React.MouseEvent) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      setOverlay(false);
      onNavigate(page);
    },
  });
  const day = challengeDay(progress);
  const logo = (
    <a {...link('home', 'ap-logo')} aria-label="NytDev home"><img src="/logo.svg" alt="" /><span>Nyt<b>Dev</b></span></a>
  );

  return (
    <div ref={root} className={`ap ${pinned ? 'is-pinned' : ''} ${overlay ? 'is-overlay' : ''}`}>
      <aside ref={side} className="ap-side" aria-label="Sidebar">
        <header>
          {logo}
          <button className="ap-icon" onClick={toggle} aria-label="Close sidebar"><PanelLeft size={16} strokeWidth={1.5} /></button>
        </header>
        <nav aria-label="Primary">
          <a {...link('profile')}><LayoutDashboard size={16} strokeWidth={1.5} aria-hidden="true" /> Dashboard</a>
          <p className="ap-group">Prep</p>
          <button className="ap-link" aria-expanded={practice} onClick={() => setPractice(!practice)}>
            <CodeXml size={16} strokeWidth={1.5} aria-hidden="true" /> Practice <ChevronUp size={16} strokeWidth={1.5} aria-hidden="true" />
          </button>
          {practice && (
            <ul className="ap-tree">
              <li><a {...link('dsa')}>DSA</a></li>
              <li><a {...link('resources')}>SQL</a></li>
            </ul>
          )}
          <a {...link('core')}><BookOpen size={16} strokeWidth={1.5} aria-hidden="true" /> Core subjects</a>
          <a {...link('complexity')}><Gauge size={16} strokeWidth={1.5} aria-hidden="true" /> Time and space</a>
          <p className="ap-group">My space</p>
          <a {...link('challenge')}><Award size={16} strokeWidth={1.5} aria-hidden="true" /> {CHALLENGE_DAYS}-day challenge</a>
        </nav>
        <footer>
          <a {...link('home')}><House size={16} strokeWidth={1.5} aria-hidden="true" /> Home page</a>
          {profile.isGuest ? (
            <a {...link('login', 'nb-btn')}><LogIn size={14} aria-hidden="true" /> Log in / Sign up</a>
          ) : (
            <button className="nb-btn" onClick={onSignOut}><LogOut size={14} aria-hidden="true" /> Sign out</button>
          )}
        </footer>
      </aside>

      <div className="ap-frame">
        <header className="ap-top">
          <div className="ap-chip">
            {logo}
            <button className="ap-icon" onClick={toggle} aria-label="Open sidebar"><PanelLeft size={16} strokeWidth={1.5} /></button>
          </div>
          <a {...link('challenge', 'ap-day')}>
            <b>{day ? `Day ${day}` : `${CHALLENGE_DAYS} days`}</b>
            <span>{day ? 'Continue challenge' : 'Start challenge'}</span>
            <ArrowRight size={14} aria-hidden="true" />
          </a>
          {profile.isGuest ? (
            <a {...link('login', 'nb-btn ap-account')}>Log in</a>
          ) : (
            <a {...link('profile', 'ap-account')} aria-label={`Account: ${profile.username}`}><DoodleAvatar name={profile.username} avatarUrl={profile.avatarUrl} size="sm" className="!w-8 !h-8" /></a>
          )}
        </header>
        {notice}
        <main className="ap-body">{children}</main>
      </div>
    </div>
  );
};
