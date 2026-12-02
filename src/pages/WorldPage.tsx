import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { memorySystemIntro, memoryPaths } from '../data/mundo';
import { raceLeaders } from '../data/lideres';
import { Breadcrumb } from '../components/ui/Breadcrumb';

const pageVariants = {
  initial: { opacity: 0, filter: 'blur(8px)' },
  animate: { opacity: 1, filter: 'blur(0px)', transition: { duration: 0.6 } },
  exit: { opacity: 0, filter: 'blur(8px)', transition: { duration: 0.3 } },
};

export function WorldPage() {
  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" className="min-h-screen pt-28 pb-20 px-4">
      <div className="max-w-6xl mx-auto">
        <Breadcrumb items={[
          { label: 'Início', path: '/' },
          { label: 'O Mundo' },
        ]} />

        {/* Header */}
        <div className="text-center mb-14">
          <span className="text-xs uppercase tracking-[0.35em] text-[#c8a45d] font-semibold block mb-2" style={{ fontFamily: 'Cinzel, serif' }}>
            Sistema de Memórias e Linhagens
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold stone-text mb-6" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
            O Mundo de Candeia
          </h1>
          <div className="max-w-3xl mx-auto space-y-4 text-lg text-[#efe6d2]/85 leading-relaxed" style={{ fontFamily: 'Spectral, serif' }}>
            {memorySystemIntro.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
        </div>

        {/* As Três Formas de Recuperar as Memórias */}
        <section className="mb-16">
          <h2 className="text-2xl sm:text-3xl font-bold text-center stone-text mb-8" style={{ fontFamily: 'Cinzel, serif' }}>
            As Três Formas de Recuperar as Memórias
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {memoryPaths.map((path) => (
              <div
                key={path.id}
                className="p-7 bg-[#130e22] border border-[#2b1f47] hover:border-[#c8a45d]/50 rounded-xl shadow-xl flex flex-col justify-between transition-all"
              >
                <div>
                  <span className="inline-block px-2.5 py-1 text-[11px] font-mono uppercase tracking-wider rounded bg-[#08060f] border border-[#2b1f47] text-[#c8a45d] mb-4">
                    {path.riskLevel}
                  </span>
                  <h3 className="text-xl font-bold text-[#efe6d2] mb-2 leading-snug" style={{ fontFamily: 'Cinzel, serif' }}>
                    {path.title}
                  </h3>
                  <p className="text-xs uppercase tracking-widest text-[#b57bff] mb-4" style={{ fontFamily: 'Inter, sans-serif' }}>
                    {path.subtitle}
                  </p>
                  <div className="space-y-3 text-sm text-[#c2b8d6]/90 leading-relaxed" style={{ fontFamily: 'Spectral, serif' }}>
                    {path.paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Líderes das Raças Preview */}
        <section className="bg-[#130e22]/70 border border-[#2b1f47] rounded-2xl p-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-[#2b1f47]/60">
            <div>
              <span className="text-xs uppercase tracking-[0.25em] text-[#f2a54a] font-semibold block mb-1" style={{ fontFamily: 'Cinzel, serif' }}>
                Linhagens do Continente
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold stone-text" style={{ fontFamily: 'Cinzel, serif' }}>
                Os Líderes das Raças
              </h2>
              <p className="text-sm text-[#c2b8d6]/80 mt-1" style={{ fontFamily: 'Spectral, serif' }}>
                Cada uma das {raceLeaders.length} raças configuradas no servidor possui um representante com lembranças mais completas de seu povo.
              </p>
            </div>
            <Link
              to="/lideres"
              className="shrink-0 px-5 py-2.5 bg-gradient-to-r from-[#f2a54a] to-[#e0602f] text-[#08060f] font-bold text-xs uppercase tracking-wider rounded hover:scale-105 transition-transform"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              Ver Todos os Líderes →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {raceLeaders.map((leader) => (
              <Link
                key={leader.raceSlug}
                to={`/racas/${leader.raceSlug}`}
                className="p-4 rounded-lg bg-[#08060f]/80 border border-[#2b1f47] hover:border-[#c8a45d]/50 transition-all group"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-base" style={{ fontFamily: 'Cinzel, serif', color: leader.raceColor }}>
                    {leader.raceName}
                  </span>
                  <span className="text-[11px] font-mono text-[#c2b8d6]/50">
                    {leader.leaderName || 'Sigilo Administrativo'}
                  </span>
                </div>
                <p className="text-xs text-[#c2b8d6]/75 line-clamp-2" style={{ fontFamily: 'Spectral, serif' }}>
                  {leader.description}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </motion.div>
  );
}
