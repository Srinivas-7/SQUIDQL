import React, { useEffect, useRef } from 'react';

/**
 * Site-wide interactive backdrop.
 * - Bold neo-brutalist shapes sit behind the content and drift toward the
 *   cursor at different depths (parallax), each with a slight tilt.
 *   Off for "reduce motion".
 */

type ShapeKind = 'star' | 'circle' | 'squiggle' | 'plus' | 'triangle' | 'zigzag' | 'ring' | 'square';

interface Shape {
  kind: ShapeKind;
  x: number; // % of viewport
  y: number; // % of viewport
  size: number; // px
  fill: string;
  depth: number; // how far it moves toward the cursor (px at the edge)
  rot: number; // base rotation
}

const SHAPES: Shape[] = [
  { kind: 'star', x: -2.5, y: 14, size: 96, fill: 'var(--pop-yellow)', depth: 46, rot: -12 },
  { kind: 'circle', x: 93.5, y: 11, size: 72, fill: 'var(--pop-pink)', depth: 30, rot: 0 },
  { kind: 'triangle', x: 95, y: 36, size: 62, fill: 'var(--pop-cyan)', depth: 40, rot: -8 },
  { kind: 'zigzag', x: -4, y: 42, size: 110, fill: 'none', depth: 26, rot: -4 },
  { kind: 'squiggle', x: 91, y: 58, size: 120, fill: 'none', depth: 58, rot: 8 },
  { kind: 'plus', x: -1.5, y: 68, size: 62, fill: 'var(--pop-lime)', depth: 38, rot: 15 },
  { kind: 'star', x: 96, y: 76, size: 40, fill: 'var(--pop-pink)', depth: 72, rot: 20 },
  { kind: 'ring', x: 91.5, y: 87, size: 84, fill: 'var(--pop-purple)', depth: 50, rot: 0 },
  { kind: 'square', x: 1, y: 90, size: 52, fill: 'var(--pop-orange)', depth: 64, rot: 18 },
];
const ShapeSvg: React.FC<{ kind: ShapeKind; fill: string; shadow?: boolean }> = ({ kind, fill, shadow }) => {
  const stroke = { stroke: 'var(--nb-ink)', strokeWidth: 6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  switch (kind) {
    case 'star':
      return <path d="M50 6 L61 37 L94 38 L68 58 L77 91 L50 72 L23 91 L32 58 L6 38 L39 37 Z" fill={fill} {...stroke} />;
    case 'circle':
      return <circle cx="50" cy="50" r="42" fill={fill} {...stroke} />;
    case 'ring':
      return (
        <>
          <circle cx="50" cy="50" r="42" fill={fill} {...stroke} />
          <circle cx="50" cy="50" r="18" fill="var(--nb-page)" {...stroke} />
        </>
      );
    case 'squiggle':
      return <path d="M6 60 Q 20 30 34 60 T 62 60 T 94 60" fill="none" {...stroke} strokeWidth={10} stroke={shadow ? 'var(--nb-shadow)' : 'var(--pop-pink)'} />;
    case 'zigzag':
      return <path d="M6 64 L22 36 L38 64 L54 36 L70 64 L86 36 L96 54" fill="none" {...stroke} strokeWidth={9} stroke={shadow ? 'var(--nb-shadow)' : 'var(--pop-cyan)'} />;
    case 'plus':
      return <path d="M38 8 H62 V38 H92 V62 H62 V92 H38 V62 H8 V38 H38 Z" fill={fill} {...stroke} />;
    case 'triangle':
      return <path d="M50 8 L94 88 H6 Z" fill={fill} {...stroke} />;
    case 'square':
      return <rect x="10" y="10" width="80" height="80" rx="12" fill={fill} {...stroke} />;
  }
};

export const CursorPlayground: React.FC = () => {
  const shapeRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    // Normalised cursor position (-1..1), eased toward the target each frame.
    const target = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    let frame = 0;

    const onMove = (e: PointerEvent) => {
      target.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const tick = () => {
      cur.x += (target.x - cur.x) * 0.06;
      cur.y += (target.y - cur.y) * 0.06;
      SHAPES.forEach((s, i) => {
        const el = shapeRefs.current[i];
        if (!el) return;
        const tx = cur.x * s.depth;
        const ty = cur.y * s.depth;
        el.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotate(${s.rot + cur.x * 12}deg)`;
      });

      frame = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
      <div className="nb-playground" aria-hidden="true">
        {SHAPES.map((s, i) => (
          <div
            key={i}
            ref={(el) => {
              shapeRefs.current[i] = el;
            }}
            className="nb-playground-shape"
            style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size, transform: `rotate(${s.rot}deg)` }}
          >
            <svg viewBox="0 0 100 100" width="100%" height="100%" overflow="visible">
              <g transform="translate(5 5)" opacity="1">
                <ShapeSvg kind={s.kind} fill="var(--nb-shadow)" shadow />
              </g>
              <ShapeSvg kind={s.kind} fill={s.fill} />
            </svg>
          </div>
        ))}
      </div>
  );
};
