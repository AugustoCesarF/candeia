import { useState, useEffect, useRef, useCallback } from 'react';

const STORAGE_KEY = 'candeia-ambient-audio';

export function useAmbientAudio(src: string) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [exists, setExists] = useState(true);

  // Normalize path with BASE_URL for GitHub Pages and relative root support
  const normalizedSrc = src.startsWith('http')
    ? src
    : `${import.meta.env.BASE_URL || ''}${src.replace(/^\.?\//, '')}`;

  useEffect(() => {
    fetch(normalizedSrc, { method: 'HEAD' })
      .then(res => {
        if (res.ok) {
          setExists(true);
        } else {
          // Fallback check with GET range for static hosts that block HEAD
          fetch(normalizedSrc, { method: 'GET', headers: { Range: 'bytes=0-0' } })
            .then(r => setExists(r.ok || r.status === 206))
            .catch(() => setExists(false));
        }
      })
      .catch(() => setExists(false));
  }, [normalizedSrc]);

  useEffect(() => {
    if (!exists) return;
    const audio = new Audio(normalizedSrc);
    audio.loop = true;
    audio.volume = 0.3;
    audioRef.current = audio;

    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'playing') {
      audio.play().then(() => setIsPlaying(true)).catch(() => {});
    }

    const handleVisibility = () => {
      if (document.hidden) {
        audio.pause();
      } else if (localStorage.getItem(STORAGE_KEY) === 'playing') {
        audio.play().catch(() => {});
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      audio.pause();
      audio.src = '';
    };
  }, [normalizedSrc, exists]);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      localStorage.setItem(STORAGE_KEY, 'paused');
    } else {
      audio.play().then(() => {
        setIsPlaying(true);
        localStorage.setItem(STORAGE_KEY, 'playing');
      }).catch(() => {});
    }
  }, [isPlaying]);

  return { isPlaying, toggle, exists };
}
