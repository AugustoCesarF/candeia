import { motion } from 'framer-motion';
import { commandmentsIntro, commandmentsList } from '../data/mandamentos';
import { Breadcrumb } from '../components/ui/Breadcrumb';

const pageVariants = {
  initial: { opacity: 0, filter: 'blur(8px)' },
  animate: { opacity: 1, filter: 'blur(0px)', transition: { duration: 0.6 } },
  exit: { opacity: 0, filter: 'blur(8px)', transition: { duration: 0.3 } },
};

export function CommandmentsPage() {
  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" className="min-h-screen pt-28 pb-20 px-4">
      <div className="max-w-5xl mx-auto">
        <Breadcrumb items={[
          { label: 'Início', path: '/' },
          { label: 'Os Dez Mandamentos' },
        ]} />

        <div className="text-center mb-12">
          <span className="text-xs uppercase tracking-[0.35em] text-[#8c1d2b] font-bold block mb-2" style={{ fontFamily: 'Cinzel, serif' }}>
            Corte Abissal · Mitologia de Candeia
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold stone-text mb-5" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
            Os Dez Mandamentos
          </h1>
          <div className="max-w-3xl mx-auto space-y-3 text-base sm:text-lg text-[#efe6d2]/85 leading-relaxed" style={{ fontFamily: 'Spectral, serif' }}>
            {commandmentsIntro.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-6 inline-block px-4 py-2 rounded-lg bg-[#130e22] border border-[#8c1d2b]/40 text-xs text-[#c2b8d6]/80" style={{ fontFamily: 'Inter, sans-serif' }}>
            Nota do Arquivo: Os Dez Mandamentos são entidades mitológicas da lore do servidor (não confundir com as regras de conduta).
          </div>
        </div>

        {/* 10 Sealed / Revealed Commandments Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {commandmentsList.map((item) => {
            const isSealed = item.status === 'selado';
            return (
              <div
                key={item.number}
                className={`p-6 rounded-xl border transition-all ${
                  isSealed
                    ? 'bg-[#0c0814] border-[#2b1f47]/70 opacity-85'
                    : 'bg-[#130e22] border-[#8c1d2b]/60 shadow-lg shadow-[#8c1d2b]/10'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-mono uppercase tracking-widest text-[#c8a45d]">
                    SELO {item.roman}
                  </span>
                  <span
                    className={`text-[11px] font-mono uppercase px-2.5 py-0.5 rounded border ${
                      isSealed
                        ? 'border-[#2b1f47] text-[#c2b8d6]/50 bg-black/50'
                        : 'border-[#8c1d2b] text-[#ff8fa0] bg-[#8c1d2b]/15'
                    }`}
                  >
                    {isSealed ? '⛓️ Selado' : 'Revelado'}
                  </span>
                </div>

                <h2 className="text-xl font-bold text-[#efe6d2] mb-2" style={{ fontFamily: 'Cinzel, serif' }}>
                  {item.entityName || item.slotTitle}
                </h2>

                {item.law && (
                  <p className="text-xs text-[#f2a54a] mb-1">
                    <strong>Lei:</strong> {item.law}
                  </p>
                )}
                {item.consequence && (
                  <p className="text-xs text-[#ff8fa0] mb-2">
                    <strong>Consequência:</strong> {item.consequence}
                  </p>
                )}

                <p className="text-sm text-[#c2b8d6]/75 italic leading-relaxed" style={{ fontFamily: 'Spectral, serif' }}>
                  {item.fragment}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
