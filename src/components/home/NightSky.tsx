import React from 'react';

/** Stars in percent of the sky. They stay clear of the headline. */
const STARS: [number, number, number][] = [
  [4, 12, 1.2], [9, 78, 1], [13, 24, 0.9], [18, 9, 1.5], [22, 88, 1.1], [27, 17, 0.9], [34, 7, 1.2], [41, 15, 0.8],
  [49, 5, 1.1], [57, 13, 1.4], [64, 6, 0.9], [71, 18, 1.1], [77, 8, 1], [83, 90, 1.3], [88, 15, 1.4], [92, 80, 0.9],
  [96, 30, 1.2], [2, 52, 1], [98, 62, 1], [15, 94, 0.9],
];

/** Decoration behind the hero: a few small stars. */
export const NightSky: React.FC = () => (
  <div className="ns" aria-hidden="true">
    <svg className="ns-stars" width="100%" height="100%">
      {STARS.map(([x, y, r], i) => <circle key={i} cx={`${x}%`} cy={`${y}%`} r={r} className={i % 4 === 0 ? 'twinkle' : ''} style={i % 4 === 0 ? { animationDelay: `${i * 0.4}s` } : undefined} />)}
    </svg>
  </div>
);
