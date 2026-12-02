import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { rulesNotice, serverRules } from '../data/regras';
import { Breadcrumb } from '../components/ui/Breadcrumb';

const pageVariants = {
  initial: { opacity: 0, filter: 'blur(8px)' },
  animate: { opacity: 1, filter: 'blur(0px)', transition: { duration: 0.6 } },
  exit: { opacity: 0, filter: 'blur(8px)', transition: { duration: 0.3 } },
};

export function RulesPage() {
  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" className="min-h-screen pt-28 pb-20 px-4">
      <div className="max-w-4xl mx-auto">
        <Breadcrumb items={[
          { label: 'Início', path: '/' },
          { label: 'Regras' },
        ]} />

        <div className="text-center mb-12">
          <span className="text-xs uppercase tracking-[0.35em] text-[#f2a54a] font-semibold block mb-2" style={{ fontFamily: 'Cinzel, serif' }}>
            Diretrizes do Servidor
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold stone-text mb-4" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
            Regras
          </h1>
          <p className="text-base sm:text-lg text-[#c2b8d6] max-w-2xl mx-auto" style={{ fontFamily: 'Spectral, serif' }}>
            {rulesNotice}
          </p>
        </div>

        <div className="space-y-6">
          {serverRules.map((cat) => (
            <section key={cat.id} className="p-7 bg-[#130e22] border border-[#2b1f47] rounded-xl shadow-lg">
              <h2 className="text-xl font-bold text-[#f2a54a] mb-4" style={{ fontFamily: 'Cinzel, serif' }}>
                {cat.title}
              </h2>
              <ul className="space-y-3 text-sm sm:text-base text-[#efe6d2]/85 leading-relaxed" style={{ fontFamily: 'Inter, sans-serif' }}>
                {cat.items.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="text-[#c8a45d] mt-1">✦</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            to="/mandamentos"
            className="inline-block text-xs uppercase tracking-widest text-[#b57bff] hover:text-[#efe6d2] underline transition-colors"
            style={{ fontFamily: 'Inter, sans-serif' }}
          >
            Procurava Os Dez Mandamentos (entidades da lore)? Acesse aqui ↗
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
