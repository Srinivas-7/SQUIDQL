import React, { useEffect, useRef, useState } from 'react';

/** The next local midnight, when the next five problems open. */
const nextMidnight = () => new Date().setHours(24, 0, 0, 0);

/** Hours, minutes and seconds to midnight. `onEnd` runs when the new day has started. */
export const Countdown: React.FC<{ label: string; onEnd: () => void }> = ({ label, onEnd }) => {
  const [end, setEnd] = useState(nextMidnight);
  const [left, setLeft] = useState(() => end - Date.now());
  const done = useRef(onEnd);
  useEffect(() => {
    done.current = onEnd;
  });

  useEffect(() => {
    // The clock is read each time, so a sleeping tab is right again after its first tick.
    const timer = window.setInterval(() => {
      const now = Date.now();
      if (now >= end) {
        setEnd(nextMidnight());
        done.current();
      }
      setLeft(Math.max(0, end - now));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [end]);

  const seconds = Math.ceil(left / 1000);
  const parts = [[Math.floor(seconds / 3600), 'hrs'], [Math.floor(seconds / 60) % 60, 'min'], [seconds % 60, 'sec']] as const;
  return (
    <div className="ch-timer" role="timer">
      <p>{label}</p>
      <div>
        {parts.map(([value, unit]) => (
          <span key={unit}><b>{String(value).padStart(2, '0')}</b> <small>{unit}</small></span>
        ))}
      </div>
    </div>
  );
};
