import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const pageVariants = {
  initial: { opacity: 0, filter: 'blur(8px)' },
  animate: { opacity: 1, filter: 'blur(0px)', transition: { duration: 0.6 } },
  exit: { opacity: 0, filter: 'blur(8px)', transition: { duration: 0.3 } },
};

export function NotFoundPage() {
  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center">
        <div className="text-7xl mb-4 opacity-30">🕯️</div>
        <h1 className="text-5xl sm:text-6xl stone-text mb-4" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
          404
        </h1>
        <p className="text-xl text-[#c2b8d6] italic mb-8" style={{ fontFamily: 'Spectral, serif' }}>
          Essa página foi engolida pelo véu.
        </p>
        <Link
          to="/"
          className="px-6 py-3 bg-gradient-to-r from-[#f2a54a] to-[#e0602f] text-[#08060f] font-semibold rounded-md hover:shadow-lg hover:shadow-[#f2a54a]/20 transition-all"
          style={{ fontFamily: 'Inter, sans-serif' }}
        >
          Voltar ao início
        </Link>
      </div>
    </motion.div>
  );
}
