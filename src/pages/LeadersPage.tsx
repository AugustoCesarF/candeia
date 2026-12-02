import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { raceLeaders } from '../data/lideres';
import { Breadcrumb } from '../components/ui/Breadcrumb';

const pageVariants = {
  initial: { opacity: 0, filter: 'blur(8px)' },
  animate: { opacity: 1, filter: 'blur(0px)', transition: { duration: 0.6 } },
  exit: { opacity: 0, filter: 'blur(8px)', transition: { duration: 0.3 } },
};

export function LeadersPage() {
  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" className="min-h-screen pt-28 pb-20 px-4">
      <div className="max-w-6xl mx-auto">
        <Breadcrumb items={[
          { label: 'Início', path: '/' },
          { label: 'O Mundo', path: '/mundo' },
          { label: 'Líderes das Raças' },
        ]} />

        <div className="text-center mb-12">
          <span className="text-xs uppercase tracking-[0.35em] text-[#c8a45d] font-semibold block mb-2" style={{ fontFamily: 'Cinzel, serif' }}>
            Sobreviventes do Grande Selamento
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold stone-text mb-4" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
            Líderes das Raças
          </h1>
          <p className="text-base sm:text-lg text-[#c2b8d6] max-w-2xl mx-auto" style={{ fontFamily: 'Spectral, serif' }}>
            Suas memórias estão mais completas do que as dos demais integrantes de seus povos, embora nem mesmo eles conheçam toda a verdade sobre Candeia.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {raceLeaders.map((leader) => (
            <article
              key={leader.raceSlug}
              className="p-6 bg-[#130e22] border border-[#2b1f47] rounded-xl shadow-lg flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-4 pb-4 mb-4 border-b border-[#2b1f47]/60">
                  <div>
                    <span className="text-xs uppercase tracking-widest font-semibold block mb-1" style={{ color: leader.raceColor, fontFamily: 'Cinzel, serif' }}>
                      Raça: {leader.raceName}
                    </span>
                    <h2 className="text-xl font-bold text-[#efe6d2]" style={{ fontFamily: 'Cinzel, serif' }}>
                      {leader.leaderName ?? 'Identidade sob Sigilo Administrativo'}
                    </h2>
                  </div>
                  <Link
                    to={`/racas/${leader.raceSlug}`}
                    className="shrink-0 text-xs px-3 py-1.5 rounded bg-[#08060f] border border-[#2b1f47] hover:border-[#c8a45d] text-[#c2b8d6] hover:text-[#f2a54a] transition-colors"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    Ver Ficha da Raça ↗
                  </Link>
                </div>

                <p className="text-sm text-[#efe6d2]/85 mb-4 leading-relaxed" style={{ fontFamily: 'Spectral, serif' }}>
                  {leader.description}
                </p>

                <div className="space-y-4 text-xs" style={{ fontFamily: 'Inter, sans-serif' }}>
                  <div>
                    <h3 className="text-[#c8a45d] uppercase tracking-wider font-semibold mb-1">História Conhecida</h3>
                    <p className="text-[#c2b8d6]/80 leading-relaxed">{leader.knownHistory}</p>
                  </div>

                  <div>
                    <h3 className="text-[#8be3a8] uppercase tracking-wider font-semibold mb-1">Conhecimentos e Lembranças Preservados</h3>
                    <ul className="list-disc list-inside space-y-1 text-[#c2b8d6]/80">
                      {leader.preservedMemories.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-[#ff8fa0] uppercase tracking-wider font-semibold mb-1">Informações Desconhecidas</h3>
                    <ul className="list-disc list-inside space-y-1 text-[#c2b8d6]/70 italic">
                      {leader.unknownInfo.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
