import { motion } from 'framer-motion';
import { encyclopediaCategories } from '../data/enciclopedia';
import { CategoryCard } from '../components/encyclopedia/CategoryCard';
import { Breadcrumb } from '../components/ui/Breadcrumb';

const pageVariants = {
  initial: { opacity: 0, filter: 'blur(8px)' },
  animate: { opacity: 1, filter: 'blur(0px)', transition: { duration: 0.6 } },
  exit: { opacity: 0, filter: 'blur(8px)', transition: { duration: 0.3 } },
};

export function EncyclopediaPage() {
  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-6xl mx-auto">
        <Breadcrumb items={[
          { label: 'Início', path: '/' },
          { label: 'Enciclopédia' },
        ]} />

        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl stone-text mb-4" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
            Enciclopédia
          </h1>
          <p className="text-lg text-[#c2b8d6]" style={{ fontFamily: 'Spectral, serif' }}>
            Registros do mundo que sussurra
          </p>
        </div>

        {/* Search */}
        <div className="flex justify-center mb-8">
          <button
            onClick={() => document.dispatchEvent(new CustomEvent('toggle-search'))}
            className="flex items-center gap-3 px-6 py-3 bg-[#130e22] border border-[#2b1f47] rounded-lg text-[#c2b8d6]/50 hover:border-[#8b3df0]/50 hover:text-[#c2b8d6] transition-all w-full max-w-md"
            style={{ fontFamily: 'Inter, sans-serif' }}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <span>Buscar no universo...</span>
            <kbd className="ml-auto text-xs px-2 py-0.5 bg-[#2b1f47]/50 rounded border border-[#2b1f47]">Ctrl+K</kbd>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {encyclopediaCategories.map((cat, i) => (
            <motion.div
              key={cat.slug}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <CategoryCard category={cat} />
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
