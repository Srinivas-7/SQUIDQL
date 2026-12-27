import React, { useState } from 'react';
import { Check, Copy, FileText, Play, X } from 'lucide-react';
import type { Challenge } from '../../types';

/** Shows the solution of one problem, with a link to the editor. */
export const SolutionDialog: React.FC<{ problem: Challenge; onClose: () => void; onOpen: () => void }> = ({ problem, onClose, onOpen }) => {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(problem.solutionQuery || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 nb-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label={`${problem.title} solution`}>
      <div className="nb-card max-w-2xl w-full overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="nb-head">
          <span className="flex items-center gap-2 truncate"><FileText className="w-4 h-4" /> {problem.title}</span>
          <button onClick={onClose} className="nb-btn nb-btn-sm nb-btn-icon !w-7 !h-7" aria-label="Close"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-6 space-y-4">
          <p className="text-sm font-medium whitespace-pre-line nb-muted">{problem.description}</p>
          <div className="relative nb-surface-2 p-4 overflow-x-auto" style={{ border: '1px solid var(--nb-ink)', borderRadius: 'var(--radius-md)' }}>
            <pre className="font-mono text-sm font-medium whitespace-pre-wrap pr-20 nb-accent">{problem.solutionQuery || '-- Solution available inside the editor'}</pre>
            {problem.solutionQuery && (
              <button onClick={copy} className="nb-btn nb-btn-sm absolute top-3 right-3">
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            )}
          </div>
          <div className="flex items-center justify-end gap-3 pt-1">
            <button onClick={onClose} className="nb-btn nb-btn-sm">Close</button>
            <button onClick={onOpen} className="nb-btn nb-btn-primary nb-btn-sm"><Play className="w-3.5 h-3.5 fill-current" /> Open in editor</button>
          </div>
        </div>
      </div>
    </div>
  );
};
