import React from 'react';
import { CloudOff, RefreshCw } from 'lucide-react';

export type SyncState =
  | { status: 'idle' }
  | { status: 'syncing'; at?: Date; code?: string; message?: string }
  | { status: 'synced'; at: Date }
  | { status: 'error'; code?: string; message?: string };

const explain = (code?: string): string => {
  switch (code) {
    case 'permission-denied':
      return 'The cloud database refused the save (Firestore security rules). Your progress is safe on this device, but it will not follow you to another browser until the rules allow it.';
    case 'unavailable':
      return 'You appear to be offline. Progress is saved on this device and will upload when you reconnect.';
    case 'not-configured':
      return 'Cloud sync is not configured, so progress is only saved on this device.';
    case 'failed-precondition':
      return 'The cloud database is not set up for this project yet. Progress is only saved on this device.';
    default:
      return 'Could not reach the cloud. Progress is saved on this device; we will retry automatically.';
  }
};

/** Shown under the navbar only when cloud sync for a signed-in user fails. */
export const SyncBanner: React.FC<{ state: SyncState; onRetry: () => void }> = ({ state, onRetry }) => {
  if (state.status !== 'error') return null;
  return (
    <div role="status" className="px-4 sm:px-6 py-3 nb-banner-warn">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center gap-3">
        <CloudOff className="w-5 h-5 shrink-0" />
        <div className="flex-1 font-sans text-sm font-semibold leading-snug">
          <span className="font-mono font-black uppercase text-xs mr-2">Cloud sync failed</span>
          {explain(state.code)}
          {state.code && <span className="font-mono text-[11px] opacity-75 ml-2">({state.code})</span>}
        </div>
        <button onClick={onRetry} className="nb-btn nb-btn-sm self-start sm:self-auto">
          <RefreshCw className="w-3.5 h-3.5" /> Retry
        </button>
      </div>
    </div>
  );
};
