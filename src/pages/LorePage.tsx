import { motion } from 'framer-motion';
import { loreChapters, loreTitle, loreEpigraph } from '../data/lore';
import { Breadcrumb } from '../components/ui/Breadcrumb';
import { useState, useEffect } from 'react';

const pageVariants = {
  initial: { opacity: 0, filter: 'blur(8px)' },
  animate: { opacity: 1, filter: 'blur(0px)', transition: { duration: 0.6 } },
  exit: { opacity: 0, filter: 'blur(8px)', transition: { duration: 0.3 } },
};

export function LorePage() {
  const [activeChapter, setActiveChapter] = useState(loreChapters[0]?.id || '');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            setActiveChapter(entry.target.id);
          }
        });
      },
      { threshold: 0.3 }
    );

    loreChapters.forEach(ch => {
      const el = document.getElementById(ch.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-7xl mx-auto">
        <Breadcrumb items={[
          { label: 'Início', path: '/' },
          { label: 'Lore' },
        ]} />

        <div className="grid grid-cols-1 lg:grid-cols-[200px_1fr] gap-8">
          {/* Sidebar TOC */}
          <aside className="hidden lg:block sticky top-24 h-fit">
            <nav className="space-y-2">
              <h3 className="text-xs uppercase tracking-wider text-[#8b3df0] mb-3" style={{ fontFamily: 'Inter, sans-serif' }}>
                Índice
              </h3>
              {loreChapters.map(ch => (
                <a
                  key={ch.id}
                  href={`#${ch.id}`}
                  className={`block text-sm py-1 px-3 rounded transition-colors ${
                    activeChapter === ch.id
                      ? 'text-[#f2a54a] bg-[#f2a54a]/10 border-l-2 border-[#f2a54a]'
                      : 'text-[#c2b8d6]/60 hover:text-[#efe6d2] border-l-2 border-transparent'
                  }`}
                  style={{ fontFamily: 'Inter, sans-serif' }}
                >
                  {ch.label}
                </a>
              ))}
            </nav>
          </aside>

          {/* Main Content */}
          <article className="max-w-3xl">
            <header className="mb-12 text-center lg:text-left">
              <h1 className="text-4xl sm:text-5xl stone-text mb-4" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
                {loreTitle}
              </h1>
              <blockquote className="text-lg italic text-[#c2b8d6] border-l-2 border-[#8b3df0] pl-4" style={{ fontFamily: 'Spectral, serif' }}>
                {loreEpigraph}
              </blockquote>
            </header>

            {loreChapters.map(chapter => (
              <section key={chapter.id} id={chapter.id} className="mb-16 scroll-mt-24">
                <p className="text-xs uppercase tracking-[0.3em] text-[#8b3df0] mb-2" style={{ fontFamily: 'Inter, sans-serif' }}>
                  {chapter.number === 1 ? 'Prólogo' : `Capítulo ${chapter.number}`}
                </p>
                <h2 className="text-3xl mb-6 stone-text" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
                  {chapter.title}
                </h2>
                <div className="space-y-5">
                  {chapter.paragraphs.map((p, i) => (
                    <p key={i} className="text-lg leading-relaxed text-[#efe6d2]/90">
                      {p}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </article>
        </div>
      </div>
    </motion.div>
  );
}
