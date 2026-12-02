import { motion } from 'framer-motion';
import { truthSectionData } from '../data/mundo';
import { TruthEye } from '../components/gate/TruthEye';
import { Breadcrumb } from '../components/ui/Breadcrumb';

const pageVariants = {
  initial: { opacity: 0, filter: 'blur(8px)' },
  animate: { opacity: 1, filter: 'blur(0px)', transition: { duration: 0.6 } },
  exit: { opacity: 0, filter: 'blur(8px)', transition: { duration: 0.3 } },
};

export function TruthPage() {
  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" className="min-h-screen pt-28 pb-20 px-4">
      <div className="max-w-4xl mx-auto">
        <Breadcrumb items={[
          { label: 'Início', path: '/' },
          { label: 'A Verdade' },
        ]} />

        <div className="text-center mb-12">
          <TruthEye className="mb-8" />

          <span className="text-xs uppercase tracking-[0.35em] text-[#b9a9a0] font-semibold block mb-2" style={{ fontFamily: 'Cinzel, serif' }}>
            {truthSectionData.subtitle}
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold stone-text mb-6" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
            {truthSectionData.title}
          </h1>

          <div className="max-w-2xl mx-auto space-y-4 text-lg text-[#efe6d2]/85 leading-relaxed" style={{ fontFamily: 'Spectral, serif' }}>
            {truthSectionData.intro.map((text, i) => (
              <p key={i}>{text}</p>
            ))}
          </div>
        </div>

        {/* Known Clues Only */}
        <div className="p-8 sm:p-10 bg-black/75 border border-[#2d2833] rounded-2xl shadow-2xl">
          <h2 className="text-xl font-bold text-[#c8a45d] uppercase tracking-wider mb-6 text-center" style={{ fontFamily: 'Cinzel, serif' }}>
            O que se Sabe Até Agora
          </h2>
          <ul className="space-y-4">
            {truthSectionData.clues.map((clue, index) => (
              <li
                key={index}
                className="flex items-start gap-4 p-4 rounded-lg bg-[#0d0a12] border border-[#2b1f47]/60 text-[#efe6d2]/90"
              >
                <span className="text-[#c8a45d] font-mono text-sm mt-0.5">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <p className="text-base sm:text-lg leading-relaxed" style={{ fontFamily: 'Spectral, serif' }}>
                  {clue}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </motion.div>
  );
}
