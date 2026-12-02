import { useState, useCallback, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePortal } from '../hooks/usePortal';
import { siteConfig } from '../config/site';
import { loreChapters, loreEpigraph } from '../data/lore';
import { encyclopediaCategories } from '../data/enciclopedia';
import { CategoryCard } from '../components/encyclopedia/CategoryCard';
import { GateOfTruth } from '../components/gate/GateOfTruth';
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
const SESSION_TRUTH_KEY = 'candeia_truth_accepted';

const chapterMoodStyles: Record<string, string> = {
  silence: 'bg-gradient-to-b from-[#08060f] via-[#120e1a] to-[#0e0a1a]',
  crowns: 'bg-gradient-to-b from-[#0e0a1a] via-[#1a0c18] to-[#0e0a1a]',
  commandments: 'bg-gradient-to-b from-[#0e0a1a] via-[#1b0812] to-[#0c0612]',
  sealing: 'bg-gradient-to-b from-[#0c0612] via-[#130924] to-[#08060f]',
  flame: 'bg-gradient-to-b from-[#08060f] via-[#19100a] to-[#08060f]',
  veil: 'bg-gradient-to-b from-[#08060f] via-[#1a052d] to-[#050308]',
  world: 'bg-gradient-to-b from-[#050308] via-[#0c0817] to-[#08060f]',
};

export function HomePage() {
  const { portalUnlocked } = usePortal();
  const isLocked = !portalUnlocked;
  const [truthAccepted, setTruthAccepted] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SESSION_TRUTH_KEY) === '1';
    } catch {
      return false;
    }
  });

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
      { id: '2', name: 'Arquivista de Candeia', message: 'A Primeira Chama nunca deve se apagar. Mantenha suas tochas acesas.', timestamp: 'Recente' },
    ];
  });
  const [authorName, setAuthorName] = useState('');
  const [authorMsg, setAuthorMsg] = useState('');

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
    const x = (e.clientX / window.innerWidth - 0.5) * 15;
    const y = (e.clientY / window.innerHeight - 0.5) * 15;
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

  // GSAP ScrollTrigger for 7-Chapter Storytelling (only active when world is revealed)
  useEffect(() => {
    if (isLocked || !truthAccepted || reducedMotion || !storyContainerRef.current) return;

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

        const texts = sec.querySelectorAll('.story-reveal-line');
        gsap.fromTo(
          texts,
          { opacity: 0, y: 28, filter: 'blur(6px)' },
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            stagger: 0.12,
            duration: 0.9,
            scrollTrigger: {
              trigger: sec,
              start: 'top 78%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });
    }, storyContainerRef);

    return () => ctx.revert();
  }, [isLocked, truthAccepted, reducedMotion]);

  // ============================================================
  // 1) ESTADO LOCKED: Somente o Portão da Verdade selado
  // ============================================================
  if (isLocked) {
    return <GateOfTruth />;
  }

  // ============================================================
  // 2) ESTADO UNLOCKED (Primeiro acesso): Abertura -> Olho -> Caos -> Trailer
  // ============================================================
  if (!truthAccepted) {
    return (
      <GateOfTruth
        onUnlockWorldComplete={() => {
          try {
            sessionStorage.setItem(SESSION_TRUTH_KEY, '1');
          } catch {}
          setTruthAccepted(true);
          window.scrollTo({ top: 0, behavior: 'auto' });
        }}
      />
    );
  }

  // ============================================================
  // 3) ESTADO UNLOCKED (Mundo Revelado)
  // ============================================================
  return (
    <div className="relative overflow-hidden">
      {/* SECTION 1: HERO */}
      <section
        onMouseMove={handleHeroMouseMove}
        className="relative min-h-screen flex flex-col items-center justify-center px-4 overflow-hidden pt-20"
      >
        <div
          className="absolute inset-0 z-0 pointer-events-none overflow-hidden"
          style={{
            transform: `translate3d(${heroMouse.x}px, ${heroMouse.y}px, 0)`,
            transition: 'transform 0.15s ease-out',
          }}
        >
          <img
            src={`${import.meta.env.BASE_URL}brand/candeia-key-art.png`}
            alt="Candeia Arte Principal"
            className="w-full h-full object-cover object-center scale-105"
            style={{
              animation: reducedMotion ? 'none' : 'kenBurns 35s ease-in-out infinite alternate',
            }}
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#08060f] via-[#08060f]/60 to-[#0e0a1a]/40" />
          <div className="absolute inset-0 bg-radial-gradient from-transparent via-[#08060f]/50 to-[#08060f]" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto text-center mt-8 sm:mt-0">
          <h1 className="sr-only">Candeia RP — Roleplay de Minecraft</h1>

          <motion.div
            initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.9, delay: 0.1 }}
          >
            <span
              className="inline-block px-4 py-1.5 rounded-full text-xs uppercase tracking-[0.35em] text-[#f2a54a] bg-[#f2a54a]/10 border border-[#f2a54a]/30 mb-6 font-semibold"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              {siteConfig.subtitle}
            </span>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 20, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 1.0, delay: 0.25 }}
            className="text-xl sm:text-2xl md:text-3xl text-[#efe6d2] font-medium leading-relaxed max-w-3xl mx-auto mb-4 stone-text"
            style={{ fontFamily: 'Cinzel Decorative, serif' }}
          >
            "{siteConfig.tagline}"
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 16, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.9, delay: 0.45 }}
            className="text-base sm:text-lg text-[#c2b8d6]/80 italic max-w-2xl mx-auto mb-10"
            style={{ fontFamily: 'Spectral, serif' }}
          >
            {loreEpigraph}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.6 }}
            className="flex flex-wrap items-center justify-center gap-3.5"
          >
            <a
              href="#historia"
              className="px-6 py-3.5 bg-gradient-to-r from-[#f2a54a] to-[#e0602f] text-[#08060f] font-bold tracking-wider text-sm uppercase rounded-md shadow-lg shadow-[#f2a54a]/30 hover:scale-105 active:scale-95 transition-all pixel-corners"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              Conheça a história
            </a>

            <Link
              to="/trailer"
              className="px-6 py-3.5 bg-[#130e22]/90 border border-[#8c1d2b] text-[#efe6d2] hover:bg-[#8c1d2b]/25 font-bold tracking-wider text-sm uppercase rounded-md transition-all"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              ▶ Trailer Oficial
            </Link>

            <Link
              to="/racas"
              className="px-6 py-3.5 bg-[#130e22]/90 border border-[#2b1f47] text-[#c2b8d6] hover:text-[#efe6d2] hover:border-[#f2a54a]/50 font-bold tracking-wider text-sm uppercase rounded-md transition-all"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              Ver as raças
            </Link>

            <Link
              to="/comunidade"
              className="px-6 py-3.5 bg-[#130e22]/90 border border-[#8b3df0]/60 text-[#b57bff] hover:text-white hover:bg-[#8b3df0]/20 font-bold tracking-wider text-sm uppercase rounded-md transition-all"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              Comunidade
            </Link>

            <Link
              to="/jornal"
              className="px-6 py-3.5 bg-[#130e22]/90 border border-[#c8a45d]/50 text-[#c8a45d] hover:text-white hover:bg-[#c8a45d]/15 font-bold tracking-wider text-sm uppercase rounded-md transition-all"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              O Jornal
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

          {/* Audio Player & Replay Gate Option */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {exists && (
              <button
                onClick={toggle}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs text-[#c2b8d6]/70 hover:text-[#f2a54a] bg-[#130e22]/80 border border-[#2b1f47] hover:border-[#f2a54a]/40 transition-all"
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                <span>{isPlaying ? '🔊' : '🔈'}</span>
                <span>{isPlaying ? 'Pausar música ambiente' : 'Tocar música ambiente'}</span>
              </button>
            )}

            <button
              onClick={() => {
                try {
                  sessionStorage.removeItem(SESSION_TRUTH_KEY);
                } catch {}
                setTruthAccepted(false);
                window.scrollTo({ top: 0, behavior: 'auto' });
              }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs text-[#c2b8d6]/60 hover:text-[#ef4444] bg-[#130e22]/80 border border-[#2b1f47] hover:border-[#991b1b]/60 transition-all"
              style={{ fontFamily: 'Inter, sans-serif' }}
            >
              <span>👁️</span>
              <span>Revisitar o Portão da Verdade</span>
            </button>
          </div>
        </div>

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-none">
          <span className="text-xl animate-bounce">🕯️</span>
          <span className="text-[11px] uppercase tracking-widest text-[#c2b8d6]/40" style={{ fontFamily: 'Cinzel, serif' }}>
            Desça para explorar
          </span>
        </div>
      </section>

      {/* SECTION 2: TRAILER OFICIAL */}
      <section className="py-24 px-4 bg-[#07050c] border-t border-[#2b1f47]/40 relative">
        <div className="max-w-5xl mx-auto text-center">
          <span className="text-xs uppercase tracking-[0.35em] text-[#c8a45d] font-semibold block mb-2" style={{ fontFamily: 'Cinzel, serif' }}>
            {siteConfig.trailerTitle} · {siteConfig.trailerDurationLabel}
          </span>
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-bold stone-text mb-4" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
            ANTES DE CONHECER CANDEIA, CONHEÇA O QUE ACONTECEU.
          </h2>
          <p className="text-base sm:text-xl italic text-[#c2b8d6]/85 max-w-2xl mx-auto mb-10" style={{ fontFamily: 'Spectral, serif' }}>
            "Uma nova realidade. Histórias esquecidas. Um mundo esperando para ser descoberto."
          </p>

          <div className="w-full max-w-4xl mx-auto aspect-video rounded-xl overflow-hidden border border-[#c8a45d]/40 bg-black shadow-[0_0_60px_rgba(0,0,0,0.85)]">
            {siteConfig.trailerVideoUrl && (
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
            )}
          </div>
        </div>
      </section>

      {/* SECTION 3: A LORE OFICIAL EM 7 CAPÍTULOS */}
      <section id="historia" ref={storyContainerRef} className="relative">
        {/* Lateral Progress Bar (7 Chapters) */}
        <div className="hidden xl:flex fixed right-8 top-1/2 -translate-y-1/2 z-40 flex-col items-end gap-3.5 pointer-events-auto">
          {loreChapters.map((ch, i) => {
            const isActive = currentChapter === i;
            return (
              <a key={ch.id} href={`#chapter-${ch.id}`} className="group flex items-center gap-3 transition-all">
                <span
                  className={`text-[11px] uppercase tracking-wider font-semibold transition-all ${
                    isActive ? 'text-[#f2a54a] translate-x-0' : 'text-[#c2b8d6]/30 group-hover:text-[#c2b8d6] translate-x-1'
                  }`}
                  style={{ fontFamily: 'Cinzel, serif' }}
                >
                  {ch.roman}. {ch.label}
                </span>
                <span
                  className={`w-2.5 h-2.5 rounded-full border transition-all ${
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

        {loreChapters.map((chapter, idx) => {
          const bgClass = chapterMoodStyles[chapter.mood] || 'bg-[#08060f]';
          const isVeil = chapter.mood === 'veil';
          const isFlame = chapter.mood === 'flame';
          const isCommandments = chapter.mood === 'commandments';

          return (
            <div
              key={chapter.id}
              id={`chapter-${chapter.id}`}
              className={`story-chapter-section relative min-h-[85vh] flex items-center justify-center px-4 py-24 overflow-hidden ${bgClass}`}
            >
              {isVeil && (
                <div
                  className="absolute left-1/2 top-0 bottom-0 -translate-x-1/2 w-[3px] bg-gradient-to-b from-transparent via-[#8b3df0] to-transparent shadow-[0_0_25px_#8b3df0,0_0_50px_#b57bff] pointer-events-none"
                  style={{
                    animation: reducedMotion ? 'none' : 'veilVibrate 4s ease-in-out infinite alternate',
                  }}
                />
              )}
              {isFlame && (
                <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,_rgba(242,165,74,0.14)_0%,_transparent_65%)]" />
              )}
              {isCommandments && (
                <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,_rgba(140,29,43,0.15)_0%,_transparent_65%)]" />
              )}

              <div className="relative z-10 max-w-3xl mx-auto text-center">
                <div className="story-reveal-line mb-8">
                  <span
                    className={`text-xs uppercase tracking-[0.35em] font-semibold ${
                      isCommandments ? 'text-[#ff6188]' : isVeil ? 'text-[#b57bff]' : 'text-[#f2a54a]'
                    }`}
                    style={{ fontFamily: 'Cinzel, serif' }}
                  >
                    Capítulo {chapter.roman}
                  </span>
                  <h2
                    className="text-3xl sm:text-4xl lg:text-5xl font-bold mt-2 stone-text"
                    style={{ fontFamily: 'Cinzel Decorative, serif' }}
                  >
                    {chapter.title}
                  </h2>
                </div>

                <div className="space-y-5 text-lg sm:text-xl text-[#efe6d2]/90 leading-relaxed font-light" style={{ fontFamily: 'Spectral, serif' }}>
                  {chapter.paragraphs.map((p, pIdx) => (
                    <p key={pIdx} className="story-reveal-line">
                      {p}
                    </p>
                  ))}
                </div>

                {idx === loreChapters.length - 1 && (
                  <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
                    <Link
                      to="/mundo"
                      className="px-6 py-3 bg-gradient-to-r from-[#f2a54a] to-[#e0602f] text-[#08060f] font-bold uppercase tracking-wider text-sm rounded-md shadow-lg shadow-[#f2a54a]/20 hover:scale-105 transition-all"
                      style={{ fontFamily: 'Cinzel, serif' }}
                    >
                      Memórias &amp; Líderes
                    </Link>
                    <Link
                      to="/racas"
                      className="px-6 py-3 bg-[#130e22] border border-[#2b1f47] text-[#c2b8d6] hover:text-[#efe6d2] hover:border-[#f2a54a]/50 font-bold uppercase tracking-wider text-sm rounded-md transition-all"
                      style={{ fontFamily: 'Cinzel, serif' }}
                    >
                      Conhecer as 14 Raças
                    </Link>
                    <Link
                      to="/misterios"
                      className="px-6 py-3 bg-[#130e22] border border-[#2b1f47] text-[#b57bff] hover:text-[#efe6d2] hover:border-[#8b3df0]/60 font-bold uppercase tracking-wider text-sm rounded-md transition-all"
                      style={{ fontFamily: 'Cinzel, serif' }}
                    >
                      Aquilo que foi Esquecido
                    </Link>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </section>

      {/* SECTION 4: PRÉVIA DA ENCICLOPÉDIA */}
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
              Registros do continente, linhagens raciais, mandamentos e os mistérios além do Véu.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {encyclopediaCategories.map((cat) => (
              <CategoryCard key={cat.slug} category={cat} />
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5: SOBRE O UNIVERSO */}
      <section className="py-24 px-4 bg-[#08060f] border-t border-[#2b1f47]/40 relative">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center gap-12 bg-[#130e22]/60 p-8 sm:p-12 rounded-2xl border border-[#2b1f47]">
          <div className="shrink-0 w-48 h-48 sm:w-60 sm:h-60 rounded-xl overflow-hidden border border-[#8b3df0]/40 shadow-xl shadow-[#8b3df0]/10 bg-[#08060f]">
            <img
              src={`${import.meta.env.BASE_URL}brand/candeia-logo-roxo.png`}
              alt="Candeia SMP Selo"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = `${import.meta.env.BASE_URL}brand/candeia-key-art.png`;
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
              Candeia é um continente aberto erguido ao redor do Planalto de Cobre e da Primeira Chama.
              Após o Pacto do Último Véu e o enfraquecimento dos antigos selos, representantes de diversas linhagens
              despertam com memórias fragmentadas, prontos para reconstruir reinos e desvendar aquilo que foi esquecido.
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
                to="/a-verdade"
                className="px-5 py-2.5 border border-[#2b1f47] text-[#c2b8d6] hover:text-[#efe6d2] font-bold text-xs uppercase tracking-wider rounded transition-colors"
                style={{ fontFamily: 'Cinzel, serif' }}
              >
                Sobre A Verdade
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: COMUNIDADE & MURAL DE MENSAGENS */}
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

      <Toast message={toastMsg} visible={toastVisible} onClose={() => setToastVisible(false)} />
    </div>
  );
}
