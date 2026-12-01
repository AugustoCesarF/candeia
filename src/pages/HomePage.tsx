import { useState, useCallback, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { siteConfig } from '../config/site';
import { loreChapters, loreEpigraph } from '../data/lore';
import { encyclopediaCategories } from '../data/enciclopedia';
import { CategoryCard } from '../components/encyclopedia/CategoryCard';
import { useAmbientAudio } from '../hooks/useAmbientAudio';
import { Toast } from '../components/ui/Toast';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

interface MessageItem {
  id: string;
  name: string;
  message: string;
  timestamp: string;
}

const STORAGE_MESSAGES_KEY = 'candeia_community_messages';

export function HomePage() {
  const { isPlaying, toggle, exists } = useAmbientAudio(siteConfig.ambientAudio);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [currentChapter, setCurrentChapter] = useState(0);

  // Message Board State
  const [messages, setMessages] = useState<MessageItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_MESSAGES_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      { id: '1', name: 'Explorador Solitário', message: 'Cuidado com a noite na floresta. Algo observa entre as árvores.', timestamp: 'Recente' },
      { id: '2', name: 'Arquivista de Candeia', message: 'A chama nunca deve se apagar. Mantenha suas tochas acesas.', timestamp: 'Recente' },
    ];
  });
  const [authorName, setAuthorName] = useState('');
  const [authorMsg, setAuthorMsg] = useState('');

  // Parallax Mouse Hero
  const [heroMouse, setHeroMouse] = useState({ x: 0, y: 0 });
  const reducedMotion = useReducedMotion();
  const storyContainerRef = useRef<HTMLDivElement>(null);

  const copyIp = useCallback(() => {
    if (!siteConfig.serverIp) return;
    navigator.clipboard.writeText(siteConfig.serverIp).then(() => {
      setToastMsg(`IP do servidor copiado: ${siteConfig.serverIp}`);
      setToastVisible(true);
    });
  }, []);

  const handleHeroMouseMove = (e: React.MouseEvent) => {
    if (reducedMotion) return;
    const { clientX, clientY } = e;
    const x = (clientX / window.innerWidth - 0.5) * 15;
    const y = (clientY / window.innerHeight - 0.5) * 15;
    setHeroMouse({ x, y });
  };

  const handleAddMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !authorMsg.trim()) return;
    const newMsg: MessageItem = {
      id: Date.now().toString(),
      name: authorName.slice(0, 30),
      message: authorMsg.slice(0, 140),
      timestamp: 'Agora mesmo',
    };
    const updated = [newMsg, ...messages].slice(0, 20);
    setMessages(updated);
    localStorage.setItem(STORAGE_MESSAGES_KEY, JSON.stringify(updated));
    setAuthorMsg('');
    setToastMsg('Mensagem cravada no mural de Candeia!');
    setToastVisible(true);
  };

  // GSAP ScrollTrigger for Chapter Storytelling
  useEffect(() => {
    if (reducedMotion || !storyContainerRef.current) return;

    const sections = gsap.utils.toArray<HTMLElement>('.story-chapter-section');
    const ctx = gsap.context(() => {
      sections.forEach((sec, i) => {
        ScrollTrigger.create({
          trigger: sec,
          start: 'top center',
          end: 'bottom center',
          onEnter: () => setCurrentChapter(i),
          onEnterBack: () => setCurrentChapter(i),
        });

        // Parallax and text fade per line
        const texts = sec.querySelectorAll('.story-reveal-line');
        gsap.fromTo(
          texts,
          { opacity: 0, y: 30, filter: 'blur(8px)' },
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            stagger: 0.15,
            duration: 1,
            scrollTrigger: {
              trigger: sec,
              start: 'top 75%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });
    }, storyContainerRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div className="relative overflow-hidden">
      {/* SVG Filters for The Collapse (Chapter 3) Glitch/Turbulence */}
      <svg className="hidden" aria-hidden="true">
        <filter id="veil-glitch">
          <feTurbulence type="fractalNoise" baseFrequency="0.05 0.95" numOctaves="2" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="12" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>

      {/* ============================================================
          SECTION 1: HERO (Tela Cheia)
          ============================================================ */}
      <section
        onMouseMove={handleHeroMouseMove}
        className="relative min-h-screen flex flex-col items-center justify-center px-4 overflow-hidden pt-16"
      >
        {/* Background Key Art with Ken Burns & Mouse Parallax */}
        <div
          className="absolute inset-0 z-0 pointer-events-none overflow-hidden"
          style={{
            transform: `translate3d(${heroMouse.x}px, ${heroMouse.y}px, 0)`,
            transition: 'transform 0.15s ease-out',
          }}
        >
          <img
            src="/brand/candeia-key-art.png"
            alt="Candeia Arte Principal"
            className="w-full h-full object-cover object-center scale-105"
            style={{
              animation: reducedMotion ? 'none' : 'kenBurns 35s ease-in-out infinite alternate',
            }}
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
          {/* Gradients to blend key art seamlessly */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#08060f] via-[#08060f]/60 to-[#0e0a1a]/40" />
          <div className="absolute inset-0 bg-radial-gradient from-transparent via-[#08060f]/50 to-[#08060f]" />
        </div>

        {/* Central Content */}
        <div className="relative z-10 max-w-4xl mx-auto text-center mt-12 sm:mt-0">
          {/* Visually Hidden H1 for SEO as required */}
          <h1 className="sr-only">Candeia RP — Roleplay de Minecraft</h1>

          {/* Subtitle & Tagline reveal */}
          <motion.div
            initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 1, delay: 0.2 }}
          >
            <span
              className="inline-block px-4 py-1.5 rounded-full text-xs uppercase tracking-[0.35em] text-[#f2a54a] bg-[#f2a54a]/10 border border-[#f2a54a]/30 mb-6 font-semibold"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              {siteConfig.subtitle}
            </span>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 25, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 1.2, delay: 0.4 }}
            className="text-xl sm:text-2xl md:text-3xl text-[#efe6d2] font-medium leading-relaxed max-w-3xl mx-auto mb-4 stone-text"
            style={{ fontFamily: 'Cinzel Decorative, serif' }}
          >
            "{siteConfig.tagline}"
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 1, delay: 0.7 }}
            className="text-base sm:text-lg text-[#c2b8d6]/80 italic max-w-2xl mx-auto mb-10"
            style={{ fontFamily: 'Spectral, serif' }}
          >
            {loreEpigraph}
          </motion.p>

          {/* CTA Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.9 }}
            className="flex flex-wrap items-center justify-center gap-4"
          >
            <a
              href="#historia"
              className="px-6 py-3.5 bg-gradient-to-r from-[#f2a54a] to-[#e0602f] text-[#08060f] font-bold tracking-wider text-sm uppercase rounded-md shadow-lg shadow-[#f2a54a]/30 hover:scale-105 active:scale-95 transition-all pixel-corners"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              Conheça a história
            </a>

            <Link
              to="/enciclopedia"
              className="px-6 py-3.5 bg-[#130e22]/90 border border-[#8b3df0] text-[#b57bff] hover:text-white hover:bg-[#8b3df0]/20 font-bold tracking-wider text-sm uppercase rounded-md transition-all shadow-md hover:shadow-[#8b3df0]/30"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              Explorar a enciclopédia
            </Link>

            <Link
              to="/racas"
              className="px-6 py-3.5 bg-[#130e22]/90 border border-[#2b1f47] text-[#c2b8d6] hover:text-[#efe6d2] hover:border-[#f2a54a]/50 font-bold tracking-wider text-sm uppercase rounded-md transition-all"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              Ver as raças
            </Link>

            <Link
              to="/download"
              className="px-6 py-3.5 bg-[#130e22]/90 border border-[#e0602f]/50 text-[#f2a54a] hover:bg-[#e0602f]/10 font-bold tracking-wider text-sm uppercase rounded-md transition-all flex items-center gap-2"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              <span>📦</span> Modpack Oficial
            </Link>

            {siteConfig.serverIp && (
              <button
                onClick={copyIp}
                className="px-6 py-3.5 bg-[#130e22]/90 border border-[#f2a54a]/60 text-[#f2a54a] hover:bg-[#f2a54a]/15 font-bold tracking-wider text-sm rounded-md transition-all flex items-center gap-2 shadow-lg shadow-[#f2a54a]/10"
                style={{ fontFamily: 'Cinzel, serif' }}
                title="Clique para copiar o IP oficial"
              >
                <span className="uppercase">IP:</span>
                <span className="font-mono text-[#efe6d2] tracking-normal">{siteConfig.serverIp}</span>
                <span className="text-xs opacity-75">📋</span>
              </button>
            )}
          </motion.div>

          {/* Audio Player Toggle */}
          {exists && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2 }}
              className="mt-8 flex items-center justify-center gap-2"
            >
              <button
                onClick={toggle}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs text-[#c2b8d6]/70 hover:text-[#f2a54a] bg-[#130e22]/80 border border-[#2b1f47] hover:border-[#f2a54a]/40 transition-all"
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                <span>{isPlaying ? '🔊' : '🔈'}</span>
                <span>{isPlaying ? 'Pausar música ambiente' : 'Tocar música ambiente'}</span>
              </button>
            </motion.div>
          )}
        </div>

        {/* Scroll Indicator (Pulsing Flame) */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-none">
          <span className="text-xl animate-bounce">🕯️</span>
          <span className="text-[11px] uppercase tracking-widest text-[#c2b8d6]/40" style={{ fontFamily: 'Cinzel, serif' }}>
            Desça para explorar
          </span>
        </div>
      </section>

      {/* ============================================================
          SECTION 2: HISTÓRIA EM CAPÍTULOS (Scroll Storytelling)
          ============================================================ */}
      <section id="historia" ref={storyContainerRef} className="relative">
        {/* Floating Chapter Progress Bar (Lateral Desktop) */}
        <div className="hidden xl:flex fixed right-8 top-1/2 -translate-y-1/2 z-40 flex-col items-end gap-5 pointer-events-auto">
          {loreChapters.map((ch, i) => {
            const isActive = currentChapter === i;
            return (
              <a
                key={ch.id}
                href={`#chapter-${ch.id}`}
                className="group flex items-center gap-3 transition-all"
              >
                <span
                  className={`text-xs uppercase tracking-wider font-semibold transition-all ${
                    isActive ? 'text-[#f2a54a] translate-x-0' : 'text-[#c2b8d6]/30 group-hover:text-[#c2b8d6] translate-x-1'
                  }`}
                  style={{ fontFamily: 'Cinzel, serif' }}
                >
                  {ch.label}
                </span>
                <span
                  className={`w-3 h-3 rounded-full border transition-all ${
                    isActive
                      ? 'bg-[#f2a54a] border-[#f2a54a] shadow-[0_0_12px_#f2a54a] scale-125'
                      : 'bg-transparent border-[#2b1f47] group-hover:border-[#b57bff]'
                  }`}
                />
              </a>
            );
          })}
          <Link
            to="/lore"
            className="text-[11px] uppercase tracking-widest text-[#8b3df0] hover:text-[#b57bff] mt-2 underline"
            style={{ fontFamily: 'Inter, sans-serif' }}
          >
            Modo leitura ↗
          </Link>
        </div>

        {/* --- CAPÍTULO 1: PRÓLOGO --- */}
        <div
          id="chapter-prologo"
          className="story-chapter-section relative min-h-screen flex items-center justify-center px-4 py-24 bg-gradient-to-b from-[#08060f] via-[#120e1a] to-[#0e0a1a]"
        >
          {/* Subtle Silhouette Background for World of Contrasts */}
          <div className="absolute inset-0 pointer-events-none opacity-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#f2a54a]/20 via-transparent to-transparent" />
          <div className="relative z-10 max-w-3xl mx-auto">
            <div className="story-reveal-line text-center mb-8">
              <span className="text-xs uppercase tracking-[0.3em] text-[#f2a54a] font-semibold" style={{ fontFamily: 'Cinzel, serif' }}>
                Prólogo
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mt-2 stone-text" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
                {loreChapters[0].title}
              </h2>
            </div>
            <div className="space-y-6 text-lg sm:text-xl text-[#efe6d2]/90 leading-relaxed font-light" style={{ fontFamily: 'Spectral, serif' }}>
              {loreChapters[0].paragraphs.map((p, i) => (
                <p key={i} className="story-reveal-line">
                  {p}
                </p>
              ))}
            </div>
          </div>
        </div>

        {/* --- CAPÍTULO 2: O VÉU --- */}
        <div
          id="chapter-veu"
          className="story-chapter-section relative min-h-screen flex items-center justify-center px-4 py-24 bg-gradient-to-b from-[#0e0a1a] via-[#130924] to-[#0e0a1a]"
        >
          {/* Central Vertical Purple Light Beam (The Veil Vibrating) */}
          <div
            className="absolute left-1/2 top-0 bottom-0 -translate-x-1/2 w-[3px] bg-gradient-to-b from-transparent via-[#8b3df0] to-transparent shadow-[0_0_25px_#8b3df0,0_0_50px_#b57bff] pointer-events-none"
            style={{
              animation: reducedMotion ? 'none' : 'veilVibrate 4s ease-in-out infinite alternate',
            }}
          />
          <div className="relative z-10 max-w-3xl mx-auto">
            <div className="story-reveal-line text-center mb-8">
              <span className="text-xs uppercase tracking-[0.3em] text-[#b57bff] font-semibold" style={{ fontFamily: 'Cinzel, serif' }}>
                Capítulo II
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mt-2 stone-text" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
                {loreChapters[1].title}
              </h2>
            </div>
            <div className="space-y-6 text-lg sm:text-xl text-[#efe6d2]/90 leading-relaxed font-light" style={{ fontFamily: 'Spectral, serif' }}>
              {loreChapters[1].paragraphs.map((p, i) => (
                <p key={i} className="story-reveal-line">
                  {p}
                </p>
              ))}
            </div>
          </div>
        </div>

        {/* --- CAPÍTULO 3: O COLAPSO (The Climax & Veil Rupture) --- */}
        <div
          id="chapter-colapso"
          className="story-chapter-section relative min-h-screen flex items-center justify-center px-4 py-24 bg-gradient-to-b from-[#0e0a1a] via-[#1f0533] to-[#040206] overflow-hidden"
        >
          {/* Rupture Visual Flash Lines */}
          <div className="absolute inset-0 pointer-events-none opacity-20 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#b57bff] via-[#3b1670] to-transparent animate-pulse" />
          <div className="relative z-10 max-w-3xl mx-auto text-center">
            <div className="story-reveal-line mb-8">
              <span className="text-xs uppercase tracking-[0.3em] text-[#ff6188] font-bold" style={{ fontFamily: 'Cinzel, serif' }}>
                Capítulo III · O Clímax
              </span>
              <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold mt-2 text-[#b57bff] tracking-wide" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
                {loreChapters[2].title}
              </h2>
            </div>
            <div className="space-y-6 text-xl sm:text-2xl leading-relaxed" style={{ fontFamily: 'Spectral, serif' }}>
              {loreChapters[2].paragraphs.map((p, i) => {
                const isHighlight = p.includes('rompido') || p.includes('impossível') || p.includes('mudou');
                return (
                  <p
                    key={i}
                    className={`story-reveal-line ${
                      isHighlight
                        ? 'text-[#f2a54a] font-bold tracking-wider text-2xl sm:text-3xl'
                        : 'text-[#efe6d2]'
                    }`}
                  >
                    {p}
                  </p>
                );
              })}
            </div>
          </div>
        </div>

        {/* --- CAPÍTULO 4: CANDEIA --- */}
        <div
          id="chapter-candeia"
          className="story-chapter-section relative min-h-screen flex items-center justify-center px-4 py-24 bg-gradient-to-b from-[#040206] via-[#0c0817] to-[#08060f]"
        >
          {/* Candle Flame Growing Radial Light */}
          <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,_rgba(242,165,74,0.12)_0%,_transparent_65%)]" />
          <div className="relative z-10 max-w-3xl mx-auto text-center">
            {/* Candle Emblem */}
            <div className="text-4xl mb-4 animate-pulse">🕯️</div>
            <div className="story-reveal-line mb-8">
              <span className="text-xs uppercase tracking-[0.3em] text-[#f2a54a] font-semibold" style={{ fontFamily: 'Cinzel, serif' }}>
                Capítulo IV
              </span>
              <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold mt-2 stone-text" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
                {loreChapters[3].title}
              </h2>
            </div>
            <div className="space-y-6 text-lg sm:text-xl text-[#efe6d2]/90 leading-relaxed font-light text-left sm:text-center" style={{ fontFamily: 'Spectral, serif' }}>
              {loreChapters[3].paragraphs.map((p, i) => {
                const isQuestion = p.includes('?');
                const isEnding = p.includes('começar novamente');
                return (
                  <p
                    key={i}
                    className={`story-reveal-line ${
                      isQuestion
                        ? 'text-[#b57bff] italic text-xl font-medium'
                        : isEnding
                        ? 'text-[#f2a54a] font-bold text-2xl sm:text-3xl pt-4'
                        : ''
                    }`}
                  >
                    {p}
                  </p>
                );
              })}
            </div>

            {/* CTAs after story completion */}
            <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/racas"
                className="px-6 py-3 bg-gradient-to-r from-[#f2a54a] to-[#e0602f] text-[#08060f] font-bold uppercase tracking-wider text-sm rounded-md shadow-lg shadow-[#f2a54a]/20 hover:scale-105 transition-all"
                style={{ fontFamily: 'Cinzel, serif' }}
              >
                Conhecer as 14 Raças
              </Link>
              <Link
                to="/lore"
                className="px-6 py-3 bg-[#130e22] border border-[#2b1f47] text-[#c2b8d6] hover:text-[#efe6d2] hover:border-[#8b3df0]/50 font-bold uppercase tracking-wider text-sm rounded-md transition-all"
                style={{ fontFamily: 'Cinzel, serif' }}
              >
                Ler Lore Completa em Modo Texto
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 3: PRÉVIA DA ENCICLOPÉDIA
          ============================================================ */}
      <section className="py-24 px-4 bg-[#0e0a1a] border-t border-[#2b1f47]/50 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-xs uppercase tracking-[0.3em] text-[#8b3df0] font-semibold" style={{ fontFamily: 'Cinzel, serif' }}>
              Dossiês e Registros
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mt-2 stone-text" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
              Enciclopédia de Candeia
            </h2>
            <p className="text-[#c2b8d6] max-w-xl mx-auto text-base sm:text-lg mt-3" style={{ fontFamily: 'Spectral, serif' }}>
              Tudo o que se sabe sobre o mundo após o colapso. Arquivos liberados e categorias seladas à espera de novos exploradores.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {encyclopediaCategories.map((cat) => (
              <CategoryCard key={cat.slug} category={cat} />
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 4: SOBRE O SERVIDOR
          ============================================================ */}
      <section className="py-24 px-4 bg-[#08060f] border-t border-[#2b1f47]/40 relative">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center gap-12 bg-[#130e22]/60 p-8 sm:p-12 rounded-2xl border border-[#2b1f47]">
          <div className="shrink-0 w-48 h-48 sm:w-60 sm:h-60 rounded-xl overflow-hidden border border-[#8b3df0]/40 shadow-xl shadow-[#8b3df0]/10 bg-[#08060f]">
            <img
              src="/brand/candeia-logo-roxo.png"
              alt="Candeia SMP Selo"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/brand/candeia-key-art.png';
              }}
            />
          </div>
          <div>
            <span className="text-xs uppercase tracking-[0.3em] text-[#f2a54a] font-semibold" style={{ fontFamily: 'Cinzel, serif' }}>
              Sobre o Universo
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold mt-2 mb-4 stone-text" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
              {siteConfig.siteName}
            </h2>
            <p className="text-xl italic text-[#f2a54a] mb-4" style={{ fontFamily: 'Spectral, serif' }}>
              "{siteConfig.tagline}"
            </p>
            <p className="text-[#c2b8d6] leading-relaxed text-base sm:text-lg mb-6" style={{ fontFamily: 'Spectral, serif' }}>
              Candeia é um servidor de roleplay e sobrevivência de Minecraft imerso em dark fantasy místico.
              Após o rompimento do véu que separava a realidade humana do desconhecido, indivíduos despertam em uma terra nova,
              descobrindo traços ancestrais e poderes esquecidos. Com 14 raças jogáveis do mod Races Reborn e lore própria em expansão,
              sua história começa onde o mundo antigo terminou.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/download"
                className="px-5 py-2.5 bg-gradient-to-r from-[#f2a54a] to-[#e0602f] text-[#08060f] font-bold text-xs uppercase tracking-wider rounded transition-transform hover:scale-105"
                style={{ fontFamily: 'Cinzel, serif' }}
              >
                Baixar Modpack
              </Link>
              <Link
                to="/lore"
                className="px-5 py-2.5 border border-[#2b1f47] text-[#c2b8d6] hover:text-[#efe6d2] font-bold text-xs uppercase tracking-wider rounded transition-colors"
                style={{ fontFamily: 'Cinzel, serif' }}
              >
                História Completa
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 5: COMUNIDADE & MURAL DE MENSAGENS
          ============================================================ */}
      <section className="py-24 px-4 bg-[#0e0a1a] border-t border-[#2b1f47]/50 relative">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-xs uppercase tracking-[0.3em] text-[#f2a54a] font-semibold" style={{ fontFamily: 'Cinzel, serif' }}>
              Comunidade
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mt-2 stone-text" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
              Junte-se à Candeia
            </h2>
          </div>

          {/* Social Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            {siteConfig.discordUrl ? (
              <a
                href={siteConfig.discordUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-8 rounded-xl bg-[#130e22] border border-[#2b1f47] hover:border-[#7289da]/60 transition-all group flex flex-col items-center text-center shadow-lg"
              >
                <div className="w-14 h-14 rounded-full bg-[#7289da]/10 text-[#7289da] flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform">
                  💬
                </div>
                <h3 className="text-xl font-bold text-[#efe6d2] mb-2" style={{ fontFamily: 'Cinzel, serif' }}>Discord Oficial</h3>
                <p className="text-sm text-[#c2b8d6]/70 leading-relaxed" style={{ fontFamily: 'Inter, sans-serif' }}>
                  Converse com outros jogadores, participe das votações de lore e tire dúvidas com a staff.
                </p>
                <span className="mt-4 text-xs font-bold text-[#7289da] uppercase tracking-wider group-hover:underline">
                  Entrar no Discord →
                </span>
              </a>
            ) : null}

            {siteConfig.instagramUrl ? (
              <a
                href={siteConfig.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-8 rounded-xl bg-[#130e22] border border-[#2b1f47] hover:border-[#E1306C]/60 transition-all group flex flex-col items-center text-center shadow-lg"
              >
                <div className="w-14 h-14 rounded-full bg-[#E1306C]/10 text-[#E1306C] flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform">
                  📸
                </div>
                <h3 className="text-xl font-bold text-[#efe6d2] mb-2" style={{ fontFamily: 'Cinzel, serif' }}>Instagram</h3>
                <p className="text-sm text-[#c2b8d6]/70 leading-relaxed" style={{ fontFamily: 'Inter, sans-serif' }}>
                  Acompanhe teasers visuais, capturas de tela cinemáticas e novidades da temporada.
                </p>
                <span className="mt-4 text-xs font-bold text-[#E1306C] uppercase tracking-wider group-hover:underline">
                  Seguir no Insta →
                </span>
              </a>
            ) : null}

            {siteConfig.youtubeUrl ? (
              <a
                href={siteConfig.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-8 rounded-xl bg-[#130e22] border border-[#2b1f47] hover:border-[#FF0000]/60 transition-all group flex flex-col items-center text-center shadow-lg"
              >
                <div className="w-14 h-14 rounded-full bg-[#FF0000]/10 text-[#FF0000] flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform">
                  🎬
                </div>
                <h3 className="text-xl font-bold text-[#efe6d2] mb-2" style={{ fontFamily: 'Cinzel, serif' }}>YouTube</h3>
                <p className="text-sm text-[#c2b8d6]/70 leading-relaxed" style={{ fontFamily: 'Inter, sans-serif' }}>
                  Trailers oficiais, episódios da saga e transmissões ao vivo de eventos do roleplay.
                </p>
                <span className="mt-4 text-xs font-bold text-[#FF0000] uppercase tracking-wider group-hover:underline">
                  Inscrever-se →
                </span>
              </a>
            ) : null}
          </div>

          {/* Mural de Mensagens (Community Board) */}
          {siteConfig.enableMessageBoard && (
            <div className="p-8 bg-[#130e22] border border-[#2b1f47] rounded-xl max-w-4xl mx-auto">
              <div className="flex items-center gap-3 mb-6">
                <span className="text-2xl">📜</span>
                <div>
                  <h3 className="text-xl font-bold stone-text" style={{ fontFamily: 'Cinzel, serif' }}>
                    Mural dos Recém-Chegados
                  </h3>
                  <p className="text-xs text-[#c2b8d6]/60" style={{ fontFamily: 'Inter, sans-serif' }}>
                    Deixe seu sussurro gravado no arquivo do servidor (máx. 140 caracteres).
                  </p>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleAddMessage} className="space-y-4 mb-8">
                <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-3">
                  <input
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Seu nome ou nick..."
                    maxLength={30}
                    required
                    className="px-4 py-2 bg-[#08060f] border border-[#2b1f47] rounded text-sm text-[#efe6d2] placeholder-[#c2b8d6]/30 outline-none focus:border-[#f2a54a]"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  />
                  <input
                    type="text"
                    value={authorMsg}
                    onChange={(e) => setAuthorMsg(e.target.value)}
                    placeholder="Sua mensagem para o mundo de Candeia..."
                    maxLength={140}
                    required
                    className="px-4 py-2 bg-[#08060f] border border-[#2b1f47] rounded text-sm text-[#efe6d2] placeholder-[#c2b8d6]/30 outline-none focus:border-[#f2a54a]"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  />
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-[#c2b8d6]/40">{authorMsg.length}/140 caracteres</span>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-gradient-to-r from-[#f2a54a] to-[#e0602f] text-[#08060f] font-bold text-xs uppercase tracking-wider rounded hover:scale-105 transition-transform"
                    style={{ fontFamily: 'Cinzel, serif' }}
                  >
                    Gravar no Mural
                  </button>
                </div>
              </form>

              {/* Messages List */}
              <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                {messages.map((m) => (
                  <div key={m.id} className="p-3 bg-[#08060f]/60 rounded border border-[#2b1f47]/50 text-sm">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-semibold text-[#f2a54a]" style={{ fontFamily: 'Cinzel, serif' }}>
                        {m.name}
                      </span>
                      <span className="text-[11px] text-[#c2b8d6]/40">{m.timestamp}</span>
                    </div>
                    <p className="text-[#efe6d2]/85 text-xs sm:text-sm" style={{ fontFamily: 'Spectral, serif' }}>
                      "{m.message}"
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Toast Notification */}
      <Toast message={toastMsg} visible={toastVisible} onClose={() => setToastVisible(false)} />

      {/* Inline styles for custom animations */}
      <style>{`
        @keyframes kenBurns {
          0% { transform: scale(1.02) translate(0, 0); }
          50% { transform: scale(1.08) translate(-1%, -1%); }
          100% { transform: scale(1.02) translate(1%, 0.5%); }
        }
        @keyframes veilVibrate {
          0% { opacity: 0.6; transform: translateX(-50%) scaleX(1); }
          50% { opacity: 1; transform: translateX(-50%) scaleX(2.5); filter: blur(1px); }
          100% { opacity: 0.7; transform: translateX(-50%) scaleX(1); }
        }
      `}</style>
    </div>
  );
}
