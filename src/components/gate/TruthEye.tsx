import { useEffect, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface TruthEyeProps {
  intense?: boolean;
  className?: string;
}

export function TruthEye({ intense = false, className = '' }: TruthEyeProps) {
  const reducedMotion = useReducedMotion();
  const [gaze, setGaze] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (reducedMotion) return;
    const handleMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 14;
      const ny = (e.clientY / window.innerHeight - 0.5) * 9;
      setGaze({ x: nx, y: ny });
    };
    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, [reducedMotion]);

  return (
    <div
      className={`relative flex items-center justify-center select-none pointer-events-none ${className}`}
      aria-hidden="true"
    >
      {/* Ethereal Dark Void Aura behind the Eye */}
      <div
        className={`absolute rounded-full blur-3xl transition-all duration-1000 ${
          intense
            ? 'w-72 h-72 sm:w-96 sm:h-96 bg-[radial-gradient(circle,rgba(220,38,38,0.22)_0%,rgba(139,61,240,0.18)_45%,transparent_75%)]'
            : 'w-56 h-56 sm:w-80 sm:h-80 bg-[radial-gradient(circle,rgba(200,164,93,0.18)_0%,rgba(139,61,240,0.14)_45%,transparent_75%)]'
        }`}
      />

      {/* Colossal Eye SVG */}
      <svg
        viewBox="0 0 360 200"
        className={`relative z-10 drop-shadow-[0_0_28px_rgba(0,0,0,0.95)] transition-transform duration-700 ${
          intense ? 'w-64 sm:w-96 scale-105' : 'w-56 sm:w-80'
        }`}
      >
        <defs>
          <radialGradient id="truth-sclera" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#16121d" />
            <stop offset="65%" stopColor="#09070d" />
            <stop offset="100%" stopColor="#000000" />
          </radialGradient>
          <radialGradient id="truth-iris" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={intense ? '#ef4444' : '#e9dfd6'} />
            <stop offset="35%" stopColor={intense ? '#991b1b' : '#c8a45d'} />
            <stop offset="75%" stopColor={intense ? '#450a0a' : '#3b1670'} />
            <stop offset="100%" stopColor="#050308" />
          </radialGradient>
          <clipPath id="eye-aperture">
            <path d="M 20 100 Q 180 -10 340 100 Q 180 210 20 100 Z" />
          </clipPath>
        </defs>

        {/* Subtle Occult Ring behind Eye */}
        <circle
          cx="180"
          cy="100"
          r="84"
          fill="none"
          stroke={intense ? 'rgba(220,38,38,0.28)' : 'rgba(200,164,93,0.25)'}
          strokeWidth="1"
          strokeDasharray="4 6"
        />
        <circle
          cx="180"
          cy="100"
          r="94"
          fill="none"
          stroke="rgba(185,169,160,0.12)"
          strokeWidth="1"
        />

        {/* Eye Outline & Dark Sclera */}
        <path
          d="M 20 100 Q 180 -10 340 100 Q 180 210 20 100 Z"
          fill="url(#truth-sclera)"
          stroke={intense ? '#991b1b' : '#8a7a6a'}
          strokeWidth="2.5"
        />

        {/* Veins / Arcane Fractures inside Sclera */}
        <g clipPath="url(#eye-aperture)" opacity="0.45">
          <path d="M 35 100 L 90 88 L 118 96" stroke={intense ? '#dc2626' : '#8b3df0'} strokeWidth="1" fill="none" />
          <path d="M 325 100 L 270 112 L 240 104" stroke={intense ? '#dc2626' : '#8b3df0'} strokeWidth="1" fill="none" />
          <path d="M 70 74 L 115 84" stroke="#7f1d1d" strokeWidth="0.8" fill="none" />
          <path d="M 290 126 L 245 116" stroke="#7f1d1d" strokeWidth="0.8" fill="none" />

          {/* Moving Iris & Slit Pupil */}
          <g
            style={{
              transform: `translate(${gaze.x}px, ${gaze.y}px)`,
              transition: 'transform 0.12s ease-out',
            }}
          >
            <circle cx="180" cy="100" r="46" fill="url(#truth-iris)" />
            <circle
              cx="180"
              cy="100"
              r="38"
              fill="none"
              stroke={intense ? 'rgba(254,202,202,0.35)' : 'rgba(242,165,74,0.4)'}
              strokeWidth="1"
              strokeDasharray="2 4"
            />
            {/* Vertical/Abyssal Pupil */}
            <ellipse
              cx="180"
              cy="100"
              rx={intense ? 9 : 12}
              ry="34"
              fill="#020104"
            />
            {/* Sharp Catchlight */}
            <circle cx="166" cy="84" r="4" fill="#efe6d2" opacity="0.85" />
            <circle cx="192" cy="112" r="2" fill="#efe6d2" opacity="0.45" />
          </g>
        </g>

        {/* Upper & Lower Eyelid Rim Glow */}
        <path
          d="M 20 100 Q 180 -10 340 100"
          fill="none"
          stroke={intense ? '#ef4444' : '#c8a45d'}
          strokeWidth="1.5"
          opacity="0.7"
        />
        <path
          d="M 20 100 Q 180 210 340 100"
          fill="none"
          stroke="#4b3f5a"
          strokeWidth="1.5"
          opacity="0.6"
        />
      </svg>
    </div>
  );
}
