import { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { races } from '../../data/racas';
import { loreChapters } from '../../data/lore';
import { usePortal } from '../../hooks/usePortal';

interface SearchResult {
  type: 'raça' | 'lore';
  title: string;
  subtitle: string;
  path: string;
}

export function SearchPanel() {
  const { portalUnlocked } = usePortal();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!portalUnlocked) return;
    const handler = () => {
      setOpen(prev => {
        const next = !prev;
        if (next) {
          setQuery('');
          setSelectedIndex(0);
          setTimeout(() => inputRef.current?.focus(), 60);
        }
        return next;
      });
    };
    document.addEventListener('toggle-search', handler);
    return () => document.removeEventListener('toggle-search', handler);
  }, [portalUnlocked]);

  const results = useMemo<SearchResult[]>(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    const items: SearchResult[] = [];

    races.forEach(r => {
      if (r.name.toLowerCase().includes(q) || r.tagline.toLowerCase().includes(q) || r.raceClass.toLowerCase().includes(q)) {
        items.push({ type: 'raça', title: r.name, subtitle: r.tagline, path: `/racas/${r.slug}` });
      }
    });

    loreChapters.forEach(ch => {
      if (ch.title.toLowerCase().includes(q) || ch.paragraphs.some(p => p.toLowerCase().includes(q))) {
        items.push({ type: 'lore', title: ch.title, subtitle: `Capítulo ${ch.number}`, path: '/lore' });
      }
    });

    return items.slice(0, 10);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(i => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(i => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      navigate(results[selectedIndex].path);
      setOpen(false);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  if (!portalUnlocked) return null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-md flex items-start justify-center pt-[15vh] px-4"
          onClick={() => setOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="bg-[#130e22] border border-[#2b1f47] rounded-xl shadow-2xl w-full max-w-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Busca global"
          >
            <div className="flex items-center gap-3 px-5 py-4 border-b border-[#2b1f47]">
              <svg className="w-5 h-5 text-[#f2a54a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => { setQuery(e.target.value); setSelectedIndex(0); }}
                onKeyDown={handleKeyDown}
                placeholder="Buscar raças, habilidades, capítulos da lore..."
                className="flex-1 bg-transparent text-[#efe6d2] placeholder-[#c2b8d6]/40 outline-none text-base"
                style={{ fontFamily: 'Inter, sans-serif' }}
              />
              <kbd className="px-2 py-0.5 text-xs text-[#c2b8d6]/60 bg-[#2b1f47]/50 rounded border border-[#2b1f47]" style={{ fontFamily: 'Inter, sans-serif' }}>
                ESC
              </kbd>
            </div>

            {results.length > 0 && (
              <ul className="max-h-80 overflow-y-auto py-2" role="listbox">
                {results.map((r, i) => (
                  <li key={i} role="option" aria-selected={i === selectedIndex}>
                    <button
                      className={`w-full text-left px-5 py-3 flex items-center gap-4 transition-colors ${
                        i === selectedIndex ? 'bg-[#8b3df0]/20 text-white' : 'hover:bg-[#2b1f47]/30 text-[#c2b8d6]'
                      }`}
                      onClick={() => { navigate(r.path); setOpen(false); }}
                      onMouseEnter={() => setSelectedIndex(i)}
                    >
                      <span className="text-xs uppercase tracking-wider text-[#8b3df0] font-bold w-12 shrink-0" style={{ fontFamily: 'Cinzel, serif' }}>
                        {r.type}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[#efe6d2] font-semibold truncate" style={{ fontFamily: 'Cinzel, serif' }}>{r.title}</div>
                        <div className="text-xs text-[#c2b8d6]/70 truncate" style={{ fontFamily: 'Inter, sans-serif' }}>{r.subtitle}</div>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {query.trim() && results.length === 0 && (
              <div className="px-5 py-8 text-center text-[#c2b8d6]/50" style={{ fontFamily: 'Inter, sans-serif' }}>
                Nenhum registro encontrado para "{query}".
              </div>
            )}

            {!query.trim() && (
              <div className="px-5 py-6 text-center text-[#c2b8d6]/40 text-sm" style={{ fontFamily: 'Inter, sans-serif' }}>
                Digite para buscar no universo de Candeia...
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
