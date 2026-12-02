import { useState, useEffect } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { races } from '../data/racas';
import { getLeaderByRaceSlug } from '../data/lideres';
import { Breadcrumb } from '../components/ui/Breadcrumb';

const pageVariants = {
  initial: { opacity: 0, filter: 'blur(8px)' },
  animate: { opacity: 1, filter: 'blur(0px)', transition: { duration: 0.6 } },
  exit: { opacity: 0, filter: 'blur(8px)', transition: { duration: 0.3 } },
};

export function RaceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const race = races.find(r => r.slug === slug);
  const leader = race ? getLeaderByRaceSlug(race.slug) : undefined;
  const [activeSection, setActiveSection] = useState('visao-geral');

  useEffect(() => {
    const handleScroll = () => {
      const sections = ['visao-geral', 'forcas', 'fraquezas', 'lider-linhagem', 'veja-tambem'];
      const scrollPos = window.scrollY + 200;

      for (const id of sections) {
        const el = document.getElementById(id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!race) return <Navigate to="/racas" replace />;

  const idx = races.indexOf(race);
  const prev = idx > 0 ? races[idx - 1] : null;
  const next = idx < races.length - 1 ? races[idx + 1] : null;

  const related = races
    .filter(r => r.slug !== race.slug && r.roles.some(role => race.roles.includes(role)))
    .slice(0, 3);

  // Stats calculation
  const heartPercent = (race.hearts / 15) * 100;
  const sizeValue = parseFloat(race.size.replace(',', '.').replace('x', ''));
  const sizePercent = Math.min(100, Math.max(10, ((sizeValue - 0.5) / 2.0) * 100));

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" className="min-h-screen pt-28 pb-20 px-4">
      <div className="max-w-7xl mx-auto">
        <Breadcrumb items={[
          { label: 'Início', path: '/' },
          { label: 'Enciclopédia', path: '/enciclopedia' },
          { label: 'Raças', path: '/racas' },
          { label: race.name },
        ]} />

        {/* 3-Column Layout: TOC | Main Content | Infobox */}
        <div className="grid grid-cols-1 lg:grid-cols-[180px_1fr_320px] gap-8 items-start">
          {/* Column 1: Sumário lateral (TOC) fixo */}
          <aside className="hidden lg:block sticky top-28 h-fit p-4 rounded-lg bg-[#130e22]/50 border border-[#2b1f47]">
            <h4 className="text-xs uppercase tracking-widest text-[#f2a54a] font-semibold mb-3" style={{ fontFamily: 'Cinzel, serif' }}>
              Índice da Ficha
            </h4>
            <nav className="space-y-1 text-xs" style={{ fontFamily: 'Inter, sans-serif' }}>
              <a
                href="#visao-geral"
                className={`block py-1.5 px-2 rounded transition-colors ${
                  activeSection === 'visao-geral' ? 'text-[#f2a54a] bg-[#f2a54a]/10 font-bold' : 'text-[#c2b8d6]/70 hover:text-[#efe6d2]'
                }`}
              >
                Visão Geral
              </a>
              <a
                href="#forcas"
                className={`block py-1.5 px-2 rounded transition-colors ${
                  activeSection === 'forcas' ? 'text-[#8be3a8] bg-[#8be3a8]/10 font-bold' : 'text-[#c2b8d6]/70 hover:text-[#efe6d2]'
                }`}
              >
                Forças e Habilidades
              </a>
              <a
                href="#fraquezas"
                className={`block py-1.5 px-2 rounded transition-colors ${
                  activeSection === 'fraquezas' ? 'text-[#ff8fa0] bg-[#ff8fa0]/10 font-bold' : 'text-[#c2b8d6]/70 hover:text-[#efe6d2]'
                }`}
              >
                Fraquezas
              </a>
              <a
                href="#lider-linhagem"
                className={`block py-1.5 px-2 rounded transition-colors ${
                  activeSection === 'lider-linhagem' ? 'text-[#c8a45d] bg-[#c8a45d]/10 font-bold' : 'text-[#c2b8d6]/70 hover:text-[#efe6d2]'
                }`}
              >
                Líder e Linhagem
              </a>
              {related.length > 0 && (
                <a
                  href="#veja-tambem"
                  className={`block py-1.5 px-2 rounded transition-colors ${
                    activeSection === 'veja-tambem' ? 'text-[#b57bff] bg-[#b57bff]/10 font-bold' : 'text-[#c2b8d6]/70 hover:text-[#efe6d2]'
                  }`}
                >
                  Veja Também
                </a>
              )}
            </nav>
          </aside>

          {/* Column 2: Main Wiki Column */}
          <article className="min-w-0">
            {/* Header / Visão Geral */}
            <div id="visao-geral" className="scroll-mt-32 mb-10 pb-8 border-b border-[#2b1f47]/50">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-xs font-mono uppercase tracking-widest px-2.5 py-1 rounded bg-[#0e0a1a] border border-[#2b1f47] text-[#c2b8d6]/80">
                  ARQUIVO Nº {String(race.number).padStart(3, '0')}
                </span>
                <span className="text-xs uppercase tracking-wider text-[#c2b8d6]/50">
                  Races Reborn
                </span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-3" style={{ fontFamily: 'Cinzel Decorative, serif', color: race.color }}>
                {race.name}
              </h1>

              <p className="text-xl sm:text-2xl italic text-[#efe6d2]/90 mb-6 font-light" style={{ fontFamily: 'Spectral, serif' }}>
                "{race.tagline}"
              </p>

              <div className="p-5 rounded-lg bg-[#130e22] border border-[#2b1f47] text-[#efe6d2] leading-relaxed text-base sm:text-lg" style={{ fontFamily: 'Spectral, serif' }}>
                {race.description}
              </div>
            </div>

            {/* Forças e habilidades */}
            <section id="forcas" className="scroll-mt-32 mb-10 pb-8 border-b border-[#2b1f47]/50">
              <h2 className="text-2xl font-bold mb-5 flex items-center gap-2" style={{ fontFamily: 'Cinzel, serif', color: '#8be3a8' }}>
                <span className="w-6 h-6 rounded-full bg-[#8be3a8]/20 text-[#8be3a8] flex items-center justify-center text-sm font-bold">
                  +
                </span>
                Forças e Habilidades
              </h2>
              <ul className="space-y-3">
                {race.pros.map((pro, i) => (
                  <li key={i} className="flex items-start gap-3 p-3.5 rounded-md bg-[#130e22]/60 border border-[#2b1f47]/40 text-[#efe6d2]">
                    <span className="text-[#8be3a8] font-bold text-lg leading-none mt-0.5">✦</span>
                    <span className="text-base leading-relaxed" style={{ fontFamily: 'Inter, sans-serif' }}>{pro}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Fraquezas */}
            <section id="fraquezas" className="scroll-mt-32 mb-10 pb-8 border-b border-[#2b1f47]/50">
              <h2 className="text-2xl font-bold mb-5 flex items-center gap-2" style={{ fontFamily: 'Cinzel, serif', color: '#ff8fa0' }}>
                <span className="w-6 h-6 rounded-full bg-[#ff8fa0]/20 text-[#ff8fa0] flex items-center justify-center text-sm font-bold">
                  −
                </span>
                Fraquezas e Penalidades
              </h2>
              <ul className="space-y-3">
                {race.cons.map((con, i) => (
                  <li key={i} className="flex items-start gap-3 p-3.5 rounded-md bg-[#130e22]/60 border border-[#2b1f47]/40 text-[#efe6d2]">
                    <span className="text-[#ff8fa0] font-bold text-lg leading-none mt-0.5">✧</span>
                    <span className="text-base leading-relaxed" style={{ fontFamily: 'Inter, sans-serif' }}>{con}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Dicas de Jogo (se houver) */}
            {race.tips && race.tips.length > 0 && (
              <section className="mb-10 pb-8 border-b border-[#2b1f47]/50">
                <h2 className="text-2xl font-bold mb-5 text-[#f2a54a]" style={{ fontFamily: 'Cinzel, serif' }}>
                  💡 Dicas de Jogo
                </h2>
                <ul className="space-y-2">
                  {race.tips.map((tip, i) => (
                    <li key={i} className="flex items-start gap-3 p-3 rounded bg-[#130e22] text-[#c2b8d6]">
                      <span className="text-[#f2a54a]">▸</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Líder da Linhagem, Passado e Particularidades */}
            {leader && (
              <section id="lider-linhagem" className="scroll-mt-32 mb-10 pb-8 border-b border-[#2b1f47]/50">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <h2 className="text-2xl font-bold text-[#c8a45d]" style={{ fontFamily: 'Cinzel, serif' }}>
                    Líder da Raça &amp; Passado
                  </h2>
                  <Link
                    to="/lideres"
                    className="text-xs text-[#b57bff] hover:text-[#efe6d2] underline"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    Ver todos os líderes ↗
                  </Link>
                </div>

                <div className="p-5 rounded-xl bg-[#130e22] border border-[#2b1f47] space-y-4">
                  <div>
                    <span className="text-[11px] uppercase tracking-widest text-[#c2b8d6]/60 block">Líder Atual</span>
                    <p className="text-lg font-bold text-[#efe6d2]" style={{ fontFamily: 'Cinzel, serif' }}>
                      {leader.leaderName ?? 'Identidade sob Sigilo Administrativo'}
                    </p>
                  </div>

                  <div>
                    <span className="text-[11px] uppercase tracking-widest text-[#c2b8d6]/60 block mb-1">História Conhecida</span>
                    <p className="text-sm text-[#c2b8d6]/85 leading-relaxed" style={{ fontFamily: 'Spectral, serif' }}>
                      {leader.knownHistory}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#2b1f47]/50 text-xs" style={{ fontFamily: 'Inter, sans-serif' }}>
                    <div>
                      <span className="text-[#8be3a8] uppercase tracking-wider font-semibold block mb-1">Lembranças Preservadas</span>
                      <ul className="list-disc list-inside space-y-1 text-[#c2b8d6]/80">
                        {leader.preservedMemories.map((m, i) => <li key={i}>{m}</li>)}
                      </ul>
                    </div>
                    <div>
                      <span className="text-[#ff8fa0] uppercase tracking-wider font-semibold block mb-1">Registros Fragmentados</span>
                      <ul className="list-disc list-inside space-y-1 text-[#c2b8d6]/70 italic">
                        {leader.unknownInfo.map((u, i) => <li key={i}>{u}</li>)}
                      </ul>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Veja Também */}
            {related.length > 0 && (
              <section id="veja-tambem" className="scroll-mt-32 mb-12">
                <h2 className="text-2xl font-bold mb-5 stone-text" style={{ fontFamily: 'Cinzel, serif' }}>
                  Veja Também
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {related.map(r => (
                    <Link
                      key={r.slug}
                      to={`/racas/${r.slug}`}
                      className="p-4 bg-[#130e22] border border-[#2b1f47] rounded-lg hover:border-[#8b3df0]/60 hover:shadow-lg transition-all group"
                    >
                      <span className="text-xs uppercase tracking-wider text-[#c2b8d6]/50 block mb-1">
                        {r.raceClass}
                      </span>
                      <h3 className="text-lg font-bold mb-1" style={{ fontFamily: 'Cinzel, serif', color: r.color }}>
                        {r.name}
                      </h3>
                      <p className="text-xs text-[#c2b8d6]/70 line-clamp-2" style={{ fontFamily: 'Spectral, serif' }}>
                        "{r.tagline}"
                      </p>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Anterior / Próxima Raça */}
            <nav className="flex justify-between items-center pt-8 border-t border-[#2b1f47]/60">
              {prev ? (
                <Link
                  to={`/racas/${prev.slug}`}
                  className="flex items-center gap-2 px-4 py-2 bg-[#130e22] border border-[#2b1f47] rounded-md text-sm text-[#c2b8d6] hover:text-[#f2a54a] hover:border-[#f2a54a]/40 transition-all"
                  style={{ fontFamily: 'Cinzel, serif' }}
                >
                  ← {prev.name}
                </Link>
              ) : <div />}
              {next ? (
                <Link
                  to={`/racas/${next.slug}`}
                  className="flex items-center gap-2 px-4 py-2 bg-[#130e22] border border-[#2b1f47] rounded-md text-sm text-[#c2b8d6] hover:text-[#f2a54a] hover:border-[#f2a54a]/40 transition-all"
                  style={{ fontFamily: 'Cinzel, serif' }}
                >
                  {next.name} →
                </Link>
              ) : <div />}
            </nav>
          </article>

          {/* Column 3: Infobox Lateral Fixa (Ficha de Wiki) */}
          <aside className="lg:sticky lg:top-28 h-fit">
            <div
              className="bg-[#130e22] border rounded-xl p-5 shadow-2xl relative overflow-hidden"
              style={{
                borderColor: race.color + '40',
                boxShadow: `0 0 35px ${race.color}15`,
              }}
            >
              {/* Top Accent */}
              <div className="absolute top-0 left-0 right-0 h-1.5" style={{ backgroundColor: race.color }} />

              {/* Race Illustration / Emblem */}
              <div className="w-full aspect-square bg-[#08060f] rounded-lg border border-[#2b1f47] flex items-center justify-center overflow-hidden mb-4 relative">
                <img
                  src={`${import.meta.env.BASE_URL}racas/${race.slug}.png`}
                  alt={race.name}
                  className="w-full h-full object-cover rounded-lg"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                    (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                  }}
                />
                {/* Fallback generated magical emblem SVG */}
                <div className="hidden flex flex-col items-center justify-center gap-2 text-center p-4">
                  <svg className="w-20 h-20" viewBox="0 0 100 100" fill="none">
                    <circle cx="50" cy="50" r="45" stroke={race.color} strokeWidth="2" strokeDasharray="4 2" opacity="0.6" />
                    <circle cx="50" cy="50" r="35" stroke={race.color} strokeWidth="1.5" opacity="0.4" />
                    <polygon points="50,15 85,75 15,75" stroke={race.color} strokeWidth="2" opacity="0.7" />
                    <circle cx="50" cy="50" r="8" fill={race.color} />
                  </svg>
                  <span className="text-xs font-mono uppercase tracking-widest text-[#c2b8d6]/60">
                    Selo de {race.name}
                  </span>
                </div>
              </div>

              {/* Title & Class Header */}
              <div className="text-center pb-4 border-b border-[#2b1f47]/50 mb-4">
                <h3 className="text-2xl font-bold" style={{ fontFamily: 'Cinzel, serif', color: race.color }}>
                  {race.name}
                </h3>
                <span className="inline-block mt-1 px-3 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider" style={{ backgroundColor: race.color + '15', color: race.color }}>
                  {race.raceClass}
                </span>
              </div>

              {/* Attributes Comparison Bars */}
              <div className="space-y-4 text-xs" style={{ fontFamily: 'Inter, sans-serif' }}>
                {/* Size Bar */}
                <div>
                  <div className="flex justify-between text-[#c2b8d6] mb-1 font-medium">
                    <span>Tamanho (Escala)</span>
                    <span className="text-[#efe6d2] font-bold">{race.size}</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#08060f] border border-[#2b1f47] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${sizePercent}%`, backgroundColor: race.color }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-[#c2b8d6]/40 mt-0.5">
                    <span>0.5x</span>
                    <span>1.0x (Padrão)</span>
                    <span>2.5x</span>
                  </div>
                </div>

                {/* Hearts / Health Bar */}
                <div>
                  <div className="flex justify-between text-[#c2b8d6] mb-1 font-medium">
                    <span>Vida Máxima</span>
                    <span className="text-[#e0602f] font-bold">{race.hearts} corações</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#08060f] border border-[#2b1f47] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#e0602f] transition-all duration-500"
                      style={{ width: `${heartPercent}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-[#c2b8d6]/40 mt-0.5">
                    <span>6 ❤️</span>
                    <span>10 ❤️ (Normal)</span>
                    <span>15 ❤️</span>
                  </div>
                </div>

                {/* Movement Speed */}
                <div className="p-2.5 rounded bg-[#08060f] border border-[#2b1f47]">
                  <span className="text-[#c2b8d6]/70 block mb-0.5">Deslocamento</span>
                  <span className="text-[#efe6d2] font-semibold text-sm">{race.movement}</span>
                </div>

                {/* Roles Tags */}
                <div>
                  <span className="text-[#c2b8d6]/70 block mb-1.5">Classificação / Papéis</span>
                  <div className="flex flex-wrap gap-1.5">
                    {race.roles.map(r => (
                      <span key={r} className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#8b3df0]/20 border border-[#8b3df0]/40 text-[#b57bff]">
                        {r}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="mt-6 pt-4 border-t border-[#2b1f47]/50">
                <Link
                  to="/racas"
                  className="block text-center py-2.5 px-4 bg-[#08060f] border border-[#2b1f47] hover:border-[#f2a54a] text-xs uppercase tracking-wider text-[#c2b8d6] hover:text-[#f2a54a] font-bold rounded transition-colors"
                  style={{ fontFamily: 'Cinzel, serif' }}
                >
                  ← Ver Todas as Raças
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </motion.div>
  );
}
