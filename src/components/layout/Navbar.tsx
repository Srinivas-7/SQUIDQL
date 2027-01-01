import React, { useState, useRef, useEffect } from 'react';
import type { UserProfile } from '../../types';
import { DoodleAvatar } from '../common/DoodleAvatar';
import { ArrowRight, Binary, BookOpen, Database, Gauge, LogOut, Menu, Ticket, User as UserIcon, X } from 'lucide-react';
import './navbar.css';

export type NavPage = 'home' | 'dsa' | 'questions' | 'resources' | 'core' | 'complexity' | 'challenge' | 'profile' | 'login';

interface NavbarProps {
  currentPage: NavPage;
  onNavigate: (page: NavPage, questionId?: number, trackId?: string) => void;
  profile: UserProfile;
  onSignOut: () => void;
}

const LINKS: { page: NavPage; label: string; icon: typeof BookOpen }[] = [
  { page: 'dsa', label: 'DSA Sheet', icon: Binary },
  { page: 'resources', label: 'SQL Practice', icon: Database },
  { page: 'core', label: 'Core Subjects', icon: BookOpen },
  { page: 'complexity', label: 'Complexity', icon: Gauge },
];

/** Floating navigation bar, shown on every page. */
export const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate, profile, onSignOut }) => {
  const [open, setOpen] = useState<'user' | 'mobile' | null>(null);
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

  // Tracks and Problems are two tabs of the SQL section.
  const activeLink = currentPage === 'questions' ? 'resources' : currentPage;

  const go = (e: React.MouseEvent, page: NavPage) => {
    e.preventDefault();
    setOpen(null);
    onNavigate(page);
  };
  const toggle = (menu: 'user' | 'mobile') => setOpen((cur) => (cur === menu ? null : menu));

  const links = LINKS.map((l) => (
    <a
      key={l.page}
      href={`/${l.page}`}
      onClick={(e) => go(e, l.page)}
      className="tn-link"
      aria-current={activeLink === l.page ? 'page' : undefined}
    >
      <l.icon size={16} strokeWidth={1.5} aria-hidden="true" />
      {l.label}
    </a>
  ));

  return (
    <>
      <div className="tn-backdrop" aria-hidden="true" />
      <header className="tn-outer" ref={ref}>
        <div className="tn-inner">
          <a href="/" onClick={(e) => go(e, 'home')} className="tn-logo" aria-label="NytDev home">
            <img src="/logo.svg" alt="" />
            <span>Nyt<b>Dev</b></span>
          </a>

          <nav className="tn-links" aria-label="Primary">{links}</nav>

          <div className="tn-trailing">
            <a href="/challenge" onClick={(e) => go(e, 'challenge')} className={`tn-ticket ${profile.isGuest ? 'is-guest' : ''}`} aria-current={currentPage === 'challenge' ? 'page' : undefined}><span>Challenge</span></a>
            {profile.isGuest ? (
              <a href="/login" onClick={(e) => go(e, 'login')} className="nb-btn">
                Get started <ArrowRight className="go" size={16} strokeWidth={1.5} aria-hidden="true" />
              </a>
            ) : (
              <button onClick={() => toggle('user')} className="flex rounded-full" aria-label={`Account: ${profile.username}`} aria-expanded={open === 'user'}>
                <DoodleAvatar name={profile.username} avatarUrl={profile.avatarUrl} size="sm" />
              </button>
            )}
            <button onClick={() => toggle('mobile')} className="tn-burger" aria-label="Toggle menu" aria-expanded={open === 'mobile'}>
              {open === 'mobile' ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

          {open === 'user' && (
            <div className="tn-pop">
              <div className="px-3 py-2">
                <div className="font-medium truncate">{profile.username}</div>
                <div className="text-xs truncate nb-muted">{profile.email}</div>
              </div>
              <a href="/profile" onClick={(e) => go(e, 'profile')}><UserIcon size={16} /> Dashboard</a>
              <button onClick={() => { setOpen(null); onSignOut(); }}><LogOut size={16} /> Sign out</button>
            </div>
          )}

          {open === 'mobile' && <nav className="tn-pop tn-menu min-[900px]:hidden" aria-label="Menu">
            {LINKS.map((l) => (
              <a key={l.page} href={`/${l.page}`} onClick={(e) => go(e, l.page)} aria-current={activeLink === l.page ? 'page' : undefined}>
                <l.icon size={16} strokeWidth={1.5} aria-hidden="true" /> {l.label}
              </a>
            ))}
            <a href="/challenge" onClick={(e) => go(e, 'challenge')} aria-current={currentPage === 'challenge' ? 'page' : undefined}><Ticket size={16} strokeWidth={1.5} aria-hidden="true" /> Challenge</a>
          </nav>}
        </div>
      </header>
      {/* The bar floats with zero height, so inner pages need its space back */}
      {currentPage !== 'home' && <div className="shrink-0" style={{ height: 'var(--nav-space)' }} />}
    </>
  );
};
