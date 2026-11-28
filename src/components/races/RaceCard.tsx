import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import type { Race } from '../../data/racas';

interface RaceCardProps {
  race: Race;
  total: number;
}

export function RaceCard({ race, total }: RaceCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: y * -8, y: x * 8 });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
    setIsHovered(false);
  };

  return (
    <Link to={`/racas/${race.slug}`} className="block focus:outline-none">
      <motion.div
        ref={cardRef}
        layout
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: `perspective(600px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          borderColor: isHovered ? race.color : '#2b1f47',
          boxShadow: isHovered ? `0 0 30px ${race.color}25, inset 0 0 15px ${race.color}15` : 'none',
        }}
        className="relative p-6 bg-[#130e22] border rounded-lg cursor-pointer transition-all duration-300 overflow-hidden group"
      >
        {/* Top Accent Line */}
        <div
          className="absolute top-0 left-0 right-0 h-1 transition-all duration-300"
          style={{ backgroundColor: race.color }}
        />

        {/* Archive number stamp */}
        <div className="flex justify-between items-start mb-3">
          <span
            className="text-xs font-mono uppercase tracking-widest px-2 py-0.5 rounded border"
            style={{
              borderColor: race.color + '40',
              color: race.color,
              backgroundColor: race.color + '10',
            }}
          >
            ARQUIVO Nº {String(race.number).padStart(2, '0')}/{total}
          </span>
          <span
            className="text-xs px-2.5 py-0.5 rounded-full border font-medium"
            style={{
              borderColor: '#2b1f47',
              color: '#c2b8d6',
              backgroundColor: '#0e0a1a',
            }}
          >
            {race.raceClass}
          </span>
        </div>

        {/* Optional Race Portrait Thumbnail */}
        <div className="w-full h-44 mb-3 rounded overflow-hidden bg-[#08060f]/60 border border-[#2b1f47]/40 relative">
          <img
            src={`${import.meta.env.BASE_URL}racas/${race.slug}.png`}
            alt={race.name}
            className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
            onError={(e) => {
              (e.target as HTMLElement).parentElement?.classList.add('hidden');
            }}
          />
        </div>

        {/* Name & Tagline */}
        <h3
          className="text-2xl font-bold tracking-wide transition-colors mb-1"
          style={{ fontFamily: 'Cinzel, serif', color: race.color }}
        >
          {race.name}
        </h3>
        <p className="text-sm italic text-[#c2b8d6]/80 mb-4" style={{ fontFamily: 'Spectral, serif' }}>
          "{race.tagline}"
        </p>

        {/* Attributes 3-Column Grid */}
        <div className="grid grid-cols-3 gap-2 p-2.5 rounded bg-[#08060f]/80 border border-[#2b1f47]/50 mb-4 text-center">
          <div>
            <span className="block text-[11px] uppercase tracking-wider text-[#c2b8d6]/60">Tamanho</span>
            <span className="text-sm font-semibold text-[#efe6d2]">{race.size}</span>
          </div>
          <div>
            <span className="block text-[11px] uppercase tracking-wider text-[#c2b8d6]/60">Vida</span>
            <span className="text-sm font-semibold text-[#e0602f]">{race.hearts} ❤️</span>
          </div>
          <div>
            <span className="block text-[11px] uppercase tracking-wider text-[#c2b8d6]/60">Movimento</span>
            <span className="text-sm font-semibold text-[#efe6d2]">{race.movement}</span>
          </div>
        </div>

        {/* Pros and Cons Summary */}
        <div className="space-y-1.5 text-xs border-t border-[#2b1f47]/40 pt-3">
          <div className="flex items-start gap-1.5 text-[#8be3a8]">
            <span className="font-bold">+</span>
            <span className="line-clamp-1">{race.pros[0]}</span>
          </div>
          <div className="flex items-start gap-1.5 text-[#ff8fa0]">
            <span className="font-bold">−</span>
            <span className="line-clamp-1">{race.cons[0]}</span>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
