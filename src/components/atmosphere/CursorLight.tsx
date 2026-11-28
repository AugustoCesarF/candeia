import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export function CursorLight() {
  const lightRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const isTouch = useRef(false);

  useEffect(() => {
    isTouch.current = 'ontouchstart' in window;
  }, []);

  useEffect(() => {
    if (reduced || isTouch.current) return;

    const handler = (e: MouseEvent) => {
      if (lightRef.current) {
        lightRef.current.style.left = `${e.clientX}px`;
        lightRef.current.style.top = `${e.clientY}px`;
        lightRef.current.style.opacity = '1';
      }
    };

    window.addEventListener('mousemove', handler, { passive: true });
    return () => window.removeEventListener('mousemove', handler);
  }, [reduced]);

  if (reduced) return null;

  // On touch devices, show a fixed pulsing light
  if (typeof window !== 'undefined' && 'ontouchstart' in window) {
    return (
      <div
        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-[5]"
        aria-hidden="true"
      >
        <div className="w-[300px] h-[300px] rounded-full bg-[#f2a54a]/5 animate-pulse blur-3xl" />
      </div>
    );
  }

  return (
    <div
      ref={lightRef}
      className="fixed pointer-events-none z-[5] -translate-x-1/2 -translate-y-1/2 opacity-0 transition-opacity duration-300"
      aria-hidden="true"
      style={{
        width: '400px',
        height: '400px',
        background: 'radial-gradient(circle, rgba(242,165,74,0.07) 0%, transparent 70%)',
        borderRadius: '50%',
      }}
    />
  );
}
