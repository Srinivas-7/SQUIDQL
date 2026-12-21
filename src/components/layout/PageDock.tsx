import React from 'react';
import { Home } from 'lucide-react';
import { ThemeToggle } from '../common/ThemeToggle';
import type { NavPage } from './Navbar';

interface PageDockProps {
  onNavigate: (page: NavPage) => void;
}

/**
 * Inner pages have no navbar. This small floating dock in the bottom-left
 * corner keeps a way back to Home and the theme toggle.
 */
export const PageDock: React.FC<PageDockProps> = ({ onNavigate }) => (
  <div className="fixed bottom-4 left-4 z-40 flex items-center gap-2 select-none">
    <a
      href="/"
      onClick={(e) => {
        e.preventDefault();
        onNavigate('home');
      }}
      className="nb-btn nb-btn-sm nb-btn-icon"
      title="Go to Home"
      aria-label="Go to Home"
    >
      <Home className="w-4 h-4 stroke-[2.5]" />
    </a>
    <ThemeToggle />
  </div>
);
