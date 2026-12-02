import { motion } from 'framer-motion';
import { mysteriesTitle, mysteriesSubtitle, initialMysteries } from '../data/misterios';
import { Breadcrumb } from '../components/ui/Breadcrumb';

const pageVariants = {
  initial: { opacity: 0, filter: 'blur(8px)' },
  animate: { opacity: 1, filter: 'blur(0px)', transition: { duration: 0.6 } },
  exit: { opacity: 0, filter: 'blur(8px)', transition: { duration: 0.3 } },
};

export function MysteriesPage() {
  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" className="min-h-screen pt-28 pb-20 px-4">
      <div className="max-w-5xl mx-auto">
        <Breadcrumb items={[
          { label: 'Início', path: '/' },
          { label: 'Mistérios' },
        ]} />

        <div className="text-center mb-14">
          <span className="text-xs uppercase tracking-[0.35em] text-[#b57bff] font-semibold block mb-2" style={{ fontFamily: 'Cinzel, serif' }}>
            Mistérios e Descobertas
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold stone-text mb-4" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
            {mysteriesTitle}
          </h1>
          <p className="text-base sm:text-lg italic text-[#c2b8d6] max-w-2xl mx-auto" style={{ fontFamily: 'Spectral, serif' }}>
            {mysteriesSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {initialMysteries.map((item) => (
            <div
              key={item.id}
              className="p-6 bg-[#130e22]/85 border border-[#2b1f47] hover:border-[#8b3df0]/60 rounded-xl shadow-lg transition-all flex flex-col justify-between"
            >
              <div>
                <span className="text-[11px] font-mono uppercase tracking-widest text-[#f2a54a] block mb-2">
                  {item.number}
                </span>
                <h2 className="text-lg font-bold text-[#efe6d2] mb-3 leading-snug" style={{ fontFamily: 'Cinzel, serif' }}>
                  {item.title}
                </h2>
                <p className="text-sm italic text-[#c2b8d6]/75 leading-relaxed" style={{ fontFamily: 'Spectral, serif' }}>
                  "{item.whisper}"
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-[#2b1f47]/40 text-[11px] uppercase tracking-widest text-[#b57bff]/60 font-mono">
                Resposta não revelada
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
