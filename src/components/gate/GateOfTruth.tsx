import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { usePortal } from '../../hooks/usePortal';
import { siteConfig } from '../../config/site';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { TruthEye } from './TruthEye';

type GatePhase = 'opening' | 'revealed' | 'ask-truth' | 'chaos' | 'trailer';

interface GateOfTruthProps {
  /** Chamado ao terminar o ciclo completo (caos -> trailer -> liberar mundo) */
  onUnlockWorldComplete?: () => void;
}

export function GateOfTruth({ onUnlockWorldComplete }: GateOfTruthProps) {
  const { portalUnlocked } = usePortal();
  const isLocked = !portalUnlocked;
  const reducedMotion = useReducedMotion();

  const [phase, setPhase] = useState<GatePhase>('opening');
  const [soundEnabled, setSoundEnabled] = useState(false);

  const gateVideoRef = useRef<HTMLVideoElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const droneGainRef = useRef<GainNode | null>(null);

  // Synthesize eerie deep gate drone ONLY on explicit user gesture
  const toggleGateSound = useCallback(() => {
    if (soundEnabled) {
      if (droneGainRef.current && audioCtxRef.current) {
        droneGainRef.current.gain.exponentialRampToValueAtTime(0.0001, audioCtxRef.current.currentTime + 0.4);
      }
      setSoundEnabled(false);
      return;
    }

    try {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = audioCtxRef.current || new AudioContextClass();
      audioCtxRef.current = ctx;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + 1.2);
      master.connect(ctx.destination);
      droneGainRef.current = master;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(160, ctx.currentTime);
      filter.connect(master);

      const osc1 = ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(48, ctx.currentTime);
      osc1.connect(filter);
      osc1.start();

      const osc2 = ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(72.5, ctx.currentTime);
      osc2.connect(filter);
      osc2.start();

      setSoundEnabled(true);
    } catch {
      setSoundEnabled(false);
    }
  }, [soundEnabled]);

  // Stop procedural audio on unmount
  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  // UNLOCKED sequence: play gate opening MP4 -> transition cleanly to 'revealed'
  useEffect(() => {
    if (isLocked || phase !== 'opening') return;

    if (reducedMotion) {
      const t = setTimeout(() => {
        if (gateVideoRef.current && Number.isFinite(gateVideoRef.current.duration) && gateVideoRef.current.duration > 0) {
          gateVideoRef.current.currentTime = gateVideoRef.current.duration;
          gateVideoRef.current.pause();
        }
        setPhase('revealed');
      }, 250);
      return () => clearTimeout(t);
    }

    const vid = gateVideoRef.current;
    if (vid) {
      vid.currentTime = 0;
      vid.play().catch(() => {
        // Caso o navegador restrinja autoplay, o fallback abaixo garante o avanço para 'revealed'
      });
    }

    // Segurança para nunca travar caso o navegador interrompa o vídeo
    const fallbackTimer = setTimeout(() => {
      setPhase('revealed');
    }, 11500);

    return () => clearTimeout(fallbackTimer);
  }, [isLocked, phase, reducedMotion]);

  // Toggle void fullscreen mode during chaos & trailer
  useEffect(() => {
    if (phase === 'chaos' || phase === 'trailer') {
      document.body.classList.add('candeia-void-active');
    } else {
      document.body.classList.remove('candeia-void-active');
    }
    return () => {
      document.body.classList.remove('candeia-void-active');
    };
  }, [phase]);

  const handleReplayOpening = () => {
    setPhase('opening');
    if (gateVideoRef.current) {
      gateVideoRef.current.currentTime = 0;
      gateVideoRef.current.play().catch(() => {});
    }
  };

  const handleAcceptTruth = () => {
    if (droneGainRef.current && audioCtxRef.current) {
      try {
        droneGainRef.current.gain.exponentialRampToValueAtTime(0.0001, audioCtxRef.current.currentTime + 1.2);
      } catch {}
    }
    setPhase('chaos');
    const duration = reducedMotion ? 900 : 2700;
    setTimeout(() => {
      setPhase('trailer');
    }, duration);
  };

  // ============================================================
  // RENDERIZAÇÃO: ESTADO LOCKED (PORTÃO SELADO)
  // ============================================================
  if (isLocked) {
    return (
      <section className="relative min-h-screen w-full bg-black text-[#e9dfd6] flex flex-col items-center justify-center overflow-hidden px-4 py-24">
        <div
          className="absolute inset-0 pointer-events-none opacity-40"
          style={{
            background:
              'radial-gradient(ellipse at 50% 45%, rgba(65, 55, 80, 0.22) 0%, rgba(12, 10, 16, 0.88) 55%, #000000 100%)',
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none opacity-25"
          style={{
            background:
              'radial-gradient(circle at 30% 60%, rgba(140, 29, 43, 0.08), transparent 45%), radial-gradient(circle at 70% 40%, rgba(185, 169, 160, 0.08), transparent 50%)',
            animation: reducedMotion ? 'none' : 'fogDriftSlow 18s ease-in-out infinite',
          }}
        />

        <div className="relative z-10 max-w-4xl w-full flex flex-col items-center text-center">
          <span
            className="text-[11px] sm:text-xs uppercase tracking-[0.42em] text-[#b9a9a0]/70 mb-5 block"
            style={{ fontFamily: 'Cinzel, serif' }}
          >
            CANDEIA — O mundo que sussurra.
          </span>

          <div className="relative w-full max-w-2xl aspect-[16/10] sm:aspect-[16/9] rounded-lg overflow-hidden border border-[#2d2833] shadow-[0_0_80px_rgba(0,0,0,0.95)] mb-8 bg-black">
            <img
              src={`${import.meta.env.BASE_URL}${siteConfig.gateClosedImage.replace(/^\//, '')}`}
              alt="O Portão da Verdade selado"
              className="w-full h-full object-cover object-center opacity-85 contrast-110 brightness-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/75 pointer-events-none" />
            <div className="absolute inset-0 shadow-[inset_0_0_60px_rgba(0,0,0,0.95)] pointer-events-none" />

            <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-gradient-to-b from-transparent via-[#c8a45d]/25 to-transparent pointer-events-none" />
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border border-[#c8a45d]/30 bg-black/55 backdrop-blur-xs flex items-center justify-center shadow-[0_0_25px_rgba(0,0,0,0.9)]">
                <svg className="w-7 h-7 sm:w-8 sm:h-8 text-[#c8a45d]/70" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
            </div>
          </div>

          <h1
            className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-[0.14em] stone-text mb-4"
            style={{ fontFamily: 'Cinzel Decorative, serif' }}
          >
            O PORTÃO DA VERDADE
          </h1>

          <p
            className="text-lg sm:text-2xl italic text-[#e9dfd6]/90 max-w-2xl mx-auto mb-3"
            style={{ fontFamily: 'Spectral, serif' }}
          >
            "Nem todas as respostas foram feitas para serem encontradas."
          </p>

          <p
            className="text-sm sm:text-base text-[#b9a9a0]/75 max-w-xl mx-auto mb-10 tracking-wide"
            style={{ fontFamily: 'Spectral, serif' }}
          >
            Aquilo que foi selado permanece adormecido. Por enquanto.
          </p>

          <Link
            to="/download"
            className="px-10 py-4 bg-gradient-to-b from-[#231d19] to-[#120e0d] border border-[#c8a45d]/60 hover:border-[#c8a45d] text-[#e9dfd6] hover:text-[#f2a54a] font-bold tracking-[0.25em] text-sm uppercase rounded transition-all shadow-[0_0_30px_rgba(200,164,93,0.12)] hover:shadow-[0_0_35px_rgba(200,164,93,0.28)] pixel-corners"
            style={{ fontFamily: 'Cinzel, serif' }}
          >
            DOWNLOAD
          </Link>
        </div>
      </section>
    );
  }

  // ============================================================
  // RENDERIZAÇÃO: ESTADO UNLOCKED (ABERTURA MP4, SABER TUDO, CAOS E TRAILER)
  // ============================================================
  return (
    <section
      className={`relative min-h-screen w-full bg-black text-[#e9dfd6] flex flex-col items-center justify-center overflow-hidden px-4 py-20 ${
        phase === 'chaos' ? 'chaos-consuming' : ''
      }`}
    >
      {/* Sound Control (Never Auto-Played) */}
      {phase !== 'trailer' && phase !== 'chaos' && (
        <button
          onClick={toggleGateSound}
          className="fixed bottom-5 right-5 z-50 px-3.5 py-2 rounded-full bg-black/80 border border-[#2d2833] hover:border-[#c8a45d]/60 text-xs text-[#b9a9a0] hover:text-[#e9dfd6] transition-all flex items-center gap-2"
          style={{ fontFamily: 'Inter, sans-serif' }}
          title="Som grave opcional do Portão"
        >
          <span>{soundEnabled ? '🔊' : '🔇'}</span>
          <span>{soundEnabled ? 'Silenciar Portão' : 'Ativar som do Portão'}</span>
        </button>
      )}

      {/* Chaos Fracture Overlay during 'chaos' */}
      {phase === 'chaos' && !reducedMotion && (
        <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center bg-[radial-gradient(circle,rgba(153,27,27,0.32),rgba(0,0,0,0.95))]">
          <svg className="w-full h-full opacity-80" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d="M50 50 L10 0 M50 50 L85 5 M50 50 L98 62 M50 50 L12 92 M50 50 L48 98" stroke="#dc2626" strokeWidth="0.35" />
            <path d="M50 50 L0 35 M50 50 L72 95" stroke="#8b3df0" strokeWidth="0.25" />
          </svg>
        </div>
      )}

      <AnimatePresence mode="wait">
        {/* PHASE 1 & 2: GATE OPENING VIDEO (MP4) & REVEALED */}
        {(phase === 'opening' || phase === 'revealed') && (
          <motion.div
            key="gate-open-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="relative z-10 max-w-5xl w-full flex flex-col items-center text-center pt-8"
          >
            {/* Atmospheric Gate Opening MP4 */}
            <div className="relative w-full max-w-4xl aspect-video rounded-xl overflow-hidden border border-[#2d2833] bg-black shadow-[0_0_90px_rgba(0,0,0,1)] mb-8">
              <video
                ref={gateVideoRef}
                src={`${import.meta.env.BASE_URL}${siteConfig.gateOpeningVideo.replace(/^\//, '')}`}
                poster={`${import.meta.env.BASE_URL}${siteConfig.gateClosedImage.replace(/^\//, '')}`}
                autoPlay
                muted
                playsInline
                preload="auto"
                onEnded={() => setPhase('revealed')}
                onError={() => setPhase('revealed')}
                className="w-full h-full object-cover bg-black"
              />

              {/* Subtle Vignette */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/35 pointer-events-none" />

              {phase === 'opening' && (
                <button
                  onClick={() => {
                    if (gateVideoRef.current && Number.isFinite(gateVideoRef.current.duration) && gateVideoRef.current.duration > 0) {
                      gateVideoRef.current.currentTime = gateVideoRef.current.duration;
                      gateVideoRef.current.pause();
                    }
                    setPhase('revealed');
                  }}
                  className="absolute bottom-3 right-3 z-20 px-3 py-1.5 rounded bg-black/70 border border-[#2d2833] hover:border-[#c8a45d]/60 text-[11px] uppercase tracking-widest text-[#b9a9a0] hover:text-[#e9dfd6] transition-all"
                  style={{ fontFamily: 'Cinzel, serif' }}
                >
                  Pular abertura
                </button>
              )}
            </div>

            {/* Revealed Message & SABER TUDO CTA */}
            {phase === 'revealed' && (
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9 }}
                className="flex flex-col items-center"
              >
                <p
                  className="text-xl sm:text-2xl md:text-3xl text-[#e9dfd6] italic mb-7 max-w-2xl"
                  style={{ fontFamily: 'Spectral, serif' }}
                >
                  "Você atravessou aquilo que deveria permanecer fechado."
                </p>

                <button
                  onClick={() => setPhase('ask-truth')}
                  className="px-10 py-4 bg-gradient-to-b from-[#2b1015] to-[#110407] border border-[#991b1b] hover:border-[#ef4444] text-[#efe6d2] hover:text-white font-bold tracking-[0.28em] text-base uppercase rounded shadow-[0_0_35px_rgba(153,27,27,0.45)] hover:shadow-[0_0_50px_rgba(220,38,38,0.65)] hover:scale-105 active:scale-95 transition-all pixel-corners"
                  style={{ fontFamily: 'Cinzel Decorative, serif' }}
                >
                  SABER TUDO
                </button>

                <p
                  className="mt-5 text-base sm:text-lg font-bold tracking-[0.16em] uppercase glitch-blood-text select-none"
                  style={{ fontFamily: 'Cinzel, serif' }}
                >
                  Saber tudo é perder tudo.
                </p>

                {!reducedMotion && (
                  <button
                    onClick={handleReplayOpening}
                    className="mt-5 text-[11px] uppercase tracking-[0.2em] text-[#b9a9a0]/55 hover:text-[#c8a45d] transition-colors"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    Rever abertura do Portão
                  </button>
                )}
              </motion.div>
            )}
          </motion.div>
        )}

        {/* PHASE 3: ASK TRUTH */}
        {phase === 'ask-truth' && (
          <motion.div
            key="ask-truth-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
            className="relative z-10 max-w-3xl w-full flex flex-col items-center text-center py-10"
          >
            <TruthEye intense className="mb-10" />

            <h2
              className="text-2xl sm:text-4xl font-bold text-[#e9dfd6] leading-snug mb-8"
              style={{ fontFamily: 'Cinzel Decorative, serif' }}
            >
              Você deseja conhecer tudo aquilo que foi esquecido?
            </h2>

            <button
              onClick={handleAcceptTruth}
              className="px-10 py-4 bg-gradient-to-r from-[#7f1d1d] via-[#991b1b] to-[#7f1d1d] border border-[#ef4444]/70 text-[#efe6d2] font-bold tracking-[0.25em] text-sm sm:text-base uppercase rounded shadow-[0_0_45px_rgba(220,38,38,0.5)] hover:scale-105 active:scale-95 transition-all pixel-corners"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              ACEITAR A VERDADE
            </button>

            <button
              onClick={() => setPhase('revealed')}
              className="mt-6 text-xs uppercase tracking-[0.2em] text-[#b9a9a0]/50 hover:text-[#b9a9a0] transition-colors"
              style={{ fontFamily: 'Inter, sans-serif' }}
            >
              Recuar para o limiar
            </button>
          </motion.div>
        )}

        {/* PHASE 5: TRAILER EMERGES FROM VOID */}
        {phase === 'trailer' && (
          <motion.div
            key="trailer-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.4 }}
            className="relative z-20 max-w-5xl w-full flex flex-col items-center text-center"
          >
            <span
              className="text-xs uppercase tracking-[0.35em] text-[#c8a45d] mb-3 block"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              {siteConfig.trailerTitle} · {siteConfig.trailerDurationLabel}
            </span>

            <h2
              className="text-2xl sm:text-4xl lg:text-5xl font-bold stone-text mb-4 leading-tight"
              style={{ fontFamily: 'Cinzel Decorative, serif' }}
            >
              ANTES DE CONHECER CANDEIA, CONHEÇA O QUE ACONTECEU.
            </h2>

            <p
              className="text-base sm:text-xl italic text-[#b9a9a0] max-w-2xl mb-8"
              style={{ fontFamily: 'Spectral, serif' }}
            >
              "Uma nova realidade. Histórias esquecidas. Um mundo esperando para ser descoberto."
            </p>

            {/* Responsive 16:9 Trailer Video */}
            <div className="w-full max-w-4xl aspect-video rounded-xl overflow-hidden border border-[#c8a45d]/40 bg-black shadow-[0_0_70px_rgba(0,0,0,0.95)] mb-8">
              <video
                src={`${import.meta.env.BASE_URL}${siteConfig.trailerVideoUrl.replace(/^\//, '')}`}
                poster={`${import.meta.env.BASE_URL}${siteConfig.trailerPosterUrl.replace(/^\//, '')}`}
                controls
                playsInline
                preload="metadata"
                className="w-full h-full object-contain bg-black"
                onEnded={() => {
                  if (onUnlockWorldComplete) onUnlockWorldComplete();
                }}
              >
                Seu navegador não suporta reprodução de vídeo HTML5.
              </video>
            </div>

            <button
              onClick={() => onUnlockWorldComplete && onUnlockWorldComplete()}
              className="px-9 py-4 bg-gradient-to-r from-[#c8a45d] to-[#9b7638] text-black font-bold tracking-[0.22em] text-sm uppercase rounded shadow-[0_0_30px_rgba(200,164,93,0.35)] hover:scale-105 active:scale-95 transition-all pixel-corners"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              Entrar no Mundo de Candeia
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
