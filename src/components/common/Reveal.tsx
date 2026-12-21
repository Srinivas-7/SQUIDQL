import React, { useEffect, useRef, useState } from 'react';

export type RevealVariant = 'up' | 'pop' | 'left' | 'right' | 'tilt' | 'drop';

interface RevealProps {
  children: React.ReactNode;
  /** Entrance style. */
  variant?: RevealVariant;
  /** Delay in ms, for staggering items in a row. */
  delay?: number;
  className?: string;
  style?: React.CSSProperties;
  as?: 'div' | 'section' | 'span';
}

/**
 * Plays a one-time entrance animation when the element scrolls into view.
 * Users with "reduce motion" see the content immediately.
 */
export const Reveal: React.FC<RevealProps> = ({ children, variant = 'up', delay = 0, className = '', style, as = 'div' }) => {
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const Tag = as as any;
  return (
    <Tag
      ref={ref}
      className={`nb-reveal nb-reveal-${variant} ${shown ? 'is-in' : ''} ${className}`}
      style={{ ...style, transitionDelay: shown ? `${delay}ms` : '0ms' }}
    >
      {children}
    </Tag>
  );
};
