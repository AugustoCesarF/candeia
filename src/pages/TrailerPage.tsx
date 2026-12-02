import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { siteConfig } from '../config/site';
import { Breadcrumb } from '../components/ui/Breadcrumb';

const pageVariants = {
  initial: { opacity: 0, filter: 'blur(8px)' },
  animate: { opacity: 1, filter: 'blur(0px)', transition: { duration: 0.6 } },
  exit: { opacity: 0, filter: 'blur(8px)', transition: { duration: 0.3 } },
};

export function TrailerPage() {
  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" className="min-h-screen pt-28 pb-20 px-4">
      <div className="max-w-5xl mx-auto">
        <Breadcrumb items={[
          { label: 'Início', path: '/' },
          { label: 'Trailer Oficial' },
        ]} />

        <div className="text-center mb-10">
          <span className="text-xs uppercase tracking-[0.35em] text-[#c8a45d] font-semibold block mb-3" style={{ fontFamily: 'Cinzel, serif' }}>
            {siteConfig.trailerTitle} · {siteConfig.trailerDurationLabel}
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold stone-text mb-4 leading-tight" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
            ANTES DE CONHECER CANDEIA, CONHEÇA O QUE ACONTECEU.
          </h1>
          <p className="text-lg sm:text-xl italic text-[#c2b8d6]" style={{ fontFamily: 'Spectral, serif' }}>
            "Uma nova realidade. Histórias esquecidas. Um mundo esperando para ser descoberto."
          </p>
        </div>

        {/* 16:9 Responsive Trailer Player */}
        <div className="w-full aspect-video rounded-xl overflow-hidden border border-[#c8a45d]/40 bg-black shadow-[0_0_70px_rgba(0,0,0,0.9)] mb-10">
          {siteConfig.trailerVideoUrl ? (
            <video
              src={`${import.meta.env.BASE_URL}${siteConfig.trailerVideoUrl.replace(/^\//, '')}`}
              poster={`${import.meta.env.BASE_URL}${siteConfig.trailerPosterUrl.replace(/^\//, '')}`}
              controls
              playsInline
              preload="metadata"
              className="w-full h-full object-contain bg-black"
            >
              Seu navegador não suporta reprodução de vídeo HTML5.
            </video>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#c2b8d6]/60 text-sm">
              Vídeo do trailer aguardando configuração.
            </div>
          )}
        </div>

        <div className="flex flex-wrap justify-center gap-4">
          <Link
            to="/lore"
            className="px-6 py-3 bg-gradient-to-r from-[#f2a54a] to-[#e0602f] text-[#08060f] font-bold text-xs uppercase tracking-wider rounded-md hover:scale-105 transition-transform"
            style={{ fontFamily: 'Cinzel, serif' }}
          >
            Ler A História Completa
          </Link>
          <Link
            to="/mundo"
            className="px-6 py-3 bg-[#130e22] border border-[#2b1f47] hover:border-[#8b3df0] text-[#c2b8d6] hover:text-[#efe6d2] font-bold text-xs uppercase tracking-wider rounded-md transition-colors"
            style={{ fontFamily: 'Cinzel, serif' }}
          >
            Explorar O Mundo e Memórias
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
