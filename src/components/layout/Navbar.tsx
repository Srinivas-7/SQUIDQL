import React, { useState, useRef, useEffect } from 'react';
import type { UserProfile } from '../../types';
import { DoodleAvatar } from '../common/DoodleAvatar';
import { ThemeToggle } from '../common/ThemeToggle';
import { LogOut, User as UserIcon, Menu, X } from 'lucide-react';

export type NavPage = 'home' | 'questions' | 'resources' | 'profile' | 'login';

interface NavbarProps {
  currentPage: NavPage;
  onNavigate: (page: NavPage, questionId?: number, trackId?: string) => void;
  profile: UserProfile;
  onSignOut: () => void;
}

const GoogleIcon = () => (
  <svg className="w-3.5 h-3.5 shrink-0 fill-current" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
  </svg>
);

const LINKS: { page: NavPage; label: string }[] = [
  { page: 'questions', label: 'Problems' },
  { page: 'resources', label: 'Resources' },
];

export const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate, profile, onSignOut }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const go = (e: React.MouseEvent, page: NavPage) => {
    e.preventDefault();
    onNavigate(page);
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  };

  // Profile is reached from the avatar (desktop) or the mobile menu, not the main links.
  const navLinks = LINKS;
  const mobileLinks = [...LINKS, ...(!profile.isGuest ? [{ page: 'profile' as NavPage, label: 'Profile' }] : [])];

  return (
    <header className="sticky top-0 z-40 h-[76px] px-3 sm:px-5 flex items-center select-none">
      <div className="nb-navbar w-full max-w-6xl mx-auto">
        {/* Logo */}
        <a href="/" onClick={(e) => go(e, 'home')} className="flex items-center gap-2.5 shrink-0 group" title="Go to Home">
          <span
            className="w-9 h-9 flex items-center justify-center p-1 rounded-lg transition-transform group-hover:-rotate-6"
            style={{ background: 'var(--pop-yellow)', border: '2.5px solid var(--nb-ink)' }}
          >
            <img src="/squidql-ink.png" alt="SquidQL logo" className="w-full h-full object-contain brightness-0" />
          </span>
          <span className="font-sans text-lg font-extrabold tracking-tight nb-text">SquidQL</span>
        </a>

        {/* Centre links */}
        <nav className="hidden md:flex items-center gap-2 absolute left-1/2 -translate-x-1/2" aria-label="Main">
          {navLinks.map((l) => (
            <a
              key={l.page}
              href={`/${l.page}`}
              onClick={(e) => go(e, l.page)}
              aria-current={currentPage === l.page ? 'page' : undefined}
              className="nb-navlink"
            >
              {l.label}
            </a>
          ))}
        </nav>

        {/* Right: theme toggle, then profile / sign in at the far end */}
        <div className="hidden md:flex items-center gap-3 ml-auto">
          <ThemeToggle />
          {profile.isGuest ? (
            <a href="/login" onClick={(e) => go(e, 'login')} className="nb-navlink nb-navlink-outline">
              Sign in
            </a>
          ) : (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center"
                title={`Profile: ${profile.username}`}
                aria-haspopup="menu"
                aria-expanded={userDropdownOpen}
              >
                <DoodleAvatar name={profile.username} avatarUrl={profile.avatarUrl} size="sm" />
              </button>

              {userDropdownOpen && (
                <div role="menu" className="nb-card absolute right-0 top-[calc(100%+16px)] w-56 z-50 overflow-hidden">
                  <div className="px-3 py-2.5 nb-fill-yellow" style={{ borderBottom: '3px solid var(--nb-ink)' }}>
                    <div className="font-mono text-xs font-black uppercase truncate">{profile.username}</div>
                    <div className="font-mono text-[10px] font-bold truncate">{profile.email}</div>
                  </div>
                  <a href="/profile" onClick={(e) => go(e, 'profile')} role="menuitem" className="nb-row !px-3 !py-2.5 font-mono text-xs font-black uppercase">
                    <span className="flex items-center gap-2">
                      <UserIcon className="w-3.5 h-3.5 stroke-[2.5]" /> My profile
                    </span>
                  </a>
                  <button
                    role="menuitem"
                    onClick={() => {
                      setUserDropdownOpen(false);
                      onSignOut();
                    }}
                    className="nb-row w-full !px-3 !py-2.5 font-mono text-xs font-black uppercase"
                  >
                    <span className="flex items-center gap-2">
                      <LogOut className="w-3.5 h-3.5 stroke-[2.5]" /> Sign out
                    </span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile: theme toggle + menu button */}
        <div className="md:hidden ml-auto flex items-center gap-2">
        <ThemeToggle />
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="nb-navlink !px-2.5"
          aria-label="Toggle menu"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="w-5 h-5 stroke-[2.5]" /> : <Menu className="w-5 h-5 stroke-[2.5]" />}
        </button>

        </div>

        {/* Mobile panel */}
        {mobileMenuOpen && (
          <div className="md:hidden nb-card absolute top-[calc(100%+14px)] left-0 right-0 z-50 p-3 flex flex-col gap-2">
            {mobileLinks.map((l) => (
              <a
                key={l.page}
                href={`/${l.page}`}
                onClick={(e) => go(e, l.page)}
                aria-current={currentPage === l.page ? 'page' : undefined}
                className="nb-navlink !py-2.5"
              >
                {l.label}
              </a>
            ))}
            {!profile.isGuest ? (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSignOut();
                }}
                className="nb-navlink !py-2.5 text-left flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" /> Sign out ({profile.username})
              </button>
            ) : (
              <a href="/login" onClick={(e) => go(e, 'login')} className="nb-navlink !py-2.5 flex items-center gap-2">
                <GoogleIcon /> Sign in with Google
              </a>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
