import React from 'react';

/** Two-tone drawings for the hero. Fixed colours so they read the same in both themes. */
const G = '#034F46';
const K = '#2A2825';
const P = '#EFEADF';
const S = '#DED6C5';

const line = (stroke: string, strokeWidth = 4) => ({ stroke, strokeWidth, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const });

export interface Topic {
  label: string;
  questionId: number;
  x: number;
  y: number;
  r: number;
  art: React.ReactNode;
}

/** The eight topics on the arc, left to right. Each opens a matching problem. */
export const TOPICS: Topic[] = [
  {
    label: 'Filter with WHERE', questionId: 6, x: -377, y: 164, r: -14,
    art: (<><rect x="6" y="10" width="64" height="56" rx="10" fill={G} /><path d="M22 24h32L42 39v14l-8-5v-9z" fill={P} /></>),
  },
  {
    label: 'Count with GROUP BY', questionId: 2, x: -275, y: 112, r: -9,
    art: (<><rect x="6" y="10" width="64" height="56" rx="10" fill={G} /><path d="M50 26H27l13 12-13 12h23" {...line(P)} /><circle cx="64" cy="14" r="10" fill={S} /><path d="M60 14h8M64 10v8" {...line(K, 2.5)} /></>),
  },
  {
    label: 'Work with dates', questionId: 43, x: -164, y: 76, r: -5,
    art: (<><rect x="8" y="14" width="60" height="54" rx="9" fill={P} stroke={K} strokeWidth="3" /><path d="M8 32V23a9 9 0 0 1 9-9h42a9 9 0 0 1 9 9v9z" fill={K} /><path d="M24 7v12M52 7v12" {...line(K)} /><rect x="42" y="46" width="22" height="16" rx="5" fill={S} /><path d="m48 54 4 4 7-8" {...line(K, 3)} /></>),
  },
  {
    label: 'Write your first SELECT', questionId: 1, x: -55, y: 57, r: -2,
    art: (<><rect x="4" y="10" width="68" height="56" rx="9" fill={K} /><path d="m18 33 9 7-9 7M36 48h18" {...line(P)} /></>),
  },
  {
    label: 'Sort with ORDER BY', questionId: 4, x: 57, y: 57, r: 3,
    art: (<><path d="M12 5h36l17 17v49H12z" fill={P} stroke={K} strokeWidth="3" strokeLinejoin="round" /><path d="M48 5v17h17" fill={S} stroke={K} strokeWidth="3" strokeLinejoin="round" /><path d="M24 34h30M24 45h21M24 56h12" {...line(G)} /></>),
  },
  {
    label: 'Match tables with JOIN', questionId: 11, x: 166, y: 76, r: 6,
    art: (<><rect x="5" y="8" width="66" height="60" rx="10" fill={G} /><circle cx="30" cy="38" r="15" {...line(P, 3.5)} /><circle cx="46" cy="38" r="15" {...line(P, 3.5)} /><path d="M38 25.5a15 15 0 0 1 0 25 15 15 0 0 1 0-25z" fill={S} /></>),
  },
  {
    label: 'Nest a subquery', questionId: 27, x: 277, y: 112, r: 9,
    art: (<><circle cx="38" cy="38" r="33" fill={G} /><path d="M25 21c-9 10-9 24 0 34M51 21c9 10 9 24 0 34" {...line(P)} /><circle cx="30" cy="38" r="3" fill={P} /><circle cx="38" cy="38" r="3" fill={P} /><circle cx="46" cy="38" r="3" fill={P} /></>),
  },
  {
    label: 'Rank with window functions', questionId: 46, x: 376, y: 164, r: 14,
    art: (<><rect x="6" y="8" width="64" height="60" rx="11" fill={K} /><rect x="18" y="36" width="11" height="20" rx="2" fill={S} /><rect x="32.5" y="22" width="11" height="34" rx="2" fill={P} /><rect x="47" y="42" width="11" height="14" rx="2" fill={S} /></>),
  },
];

export const TableSticker = () => (
  <svg viewBox="0 0 58 58" aria-hidden="true">
    <rect x="5" y="9" width="48" height="40" rx="6" fill={K} />
    <path d="M5 20h48v23a6 6 0 0 1-6 6H11a6 6 0 0 1-6-6z" fill={P} stroke={K} strokeWidth="2" />
    <path d="M21 20v29M37 20v29M5 34h48" stroke={K} strokeWidth="2" />
    <rect x="22" y="35" width="14" height="13" fill={G} />
  </svg>
);

export const PassSticker = () => (
  <svg viewBox="0 0 58 58" aria-hidden="true">
    <path d="M10 9h38a6 6 0 0 1 6 6v24a6 6 0 0 1-6 6H26L14 54v-9h-4a6 6 0 0 1-6-6V15a6 6 0 0 1 6-6z" fill={G} />
    <path d="m18 27 8 8 15-16" {...line(P, 5)} />
  </svg>
);

export const Arrow: React.FC<{ className: string; flip?: boolean }> = ({ className, flip }) => (
  <svg className={className} viewBox="0 0 70 50" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
    {flip ? <path d="M4 46c26 0 46-12 54-38M48 14 59 6l3 13" /> : <path d="M66 5C38 2 18 16 10 42M4 30l5 14 13-8" />}
  </svg>
);

export const Plane = () => (
  <svg className="sq-plane" viewBox="0 0 34 34" fill="currentColor" aria-hidden="true">
    <path d="M32 3 2 16l9 4z" />
    <path d="m32 3-18 18 1 10 4-7z" opacity=".75" />
    <path d="m32 3-13 20 7 5z" />
  </svg>
);
