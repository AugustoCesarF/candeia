import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { menuItems } from '../../data/menu';
import { siteConfig } from '../../config/site';
import { PORTAL_UNLOCKED } from '../../config/portal';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [ipCopied, setIpCopied] = useState(false);
  const location = useLocation();

  const copyServerIp = () => {
    if (!siteConfig.serverIp) return;
    navigator.clipboard.writeText(siteConfig.serverIp).then(() => {
      setIpCopied(true);
      setTimeout(() => setIpCopied(false), 2500);
    });
  };

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => {
    if (!PORTAL_UNLOCKED) return;
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        document.dispatchEvent(new CustomEvent('toggle-search'));
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-[#08060f]/95 backdrop-blur-md border-b border-[#2b1f47]/60 shadow-lg shadow-black/40'
            : 'bg-gradient-to-b from-[#08060f]/80 to-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link to="/" onClick={closeMenu} className="flex items-center gap-3 group shrink-0">
              <span className="w-8 h-8 rounded-full bg-gradient-to-t from-[#e0602f] to-[#f2a54a] flex items-center justify-center shadow-md shadow-[#f2a54a]/30 group-hover:scale-105 transition-transform">
                <span className="text-[#08060f] text-sm">🕯️</span>
              </span>
              <span className="text-xl sm:text-2xl font-bold tracking-wider stone-text" style={{ fontFamily: 'Cinzel, serif' }}>
                {siteConfig.shortName}
              </span>
            </Link>

            {/* Desktop Menu: LOCKED = somente Download | UNLOCKED = navegação completa */}
            <div className="hidden xl:flex items-center gap-0.5">
              {menuItems.map((item) => {
                const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`relative px-2.5 py-2 text-[12px] font-medium whitespace-nowrap transition-all rounded-md ${
                      isActive
                        ? 'text-[#f2a54a] bg-[#f2a54a]/10 shadow-sm shadow-[#f2a54a]/20'
                        : 'text-[#c2b8d6] hover:text-[#efe6d2] hover:bg-[#2b1f47]/30'
                    }`}
                    style={{ fontFamily: 'Cinzel, serif' }}
                  >
                    {item.label}
                    {isActive && (
                      <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-5 h-[2px] bg-[#f2a54a] rounded-full shadow-[0_0_8px_#f2a54a]" />
                    )}
                  </Link>
                );
              })}

              {/* Server IP & Search only shown in full UNLOCKED navbar */}
              {PORTAL_UNLOCKED && siteConfig.serverIp && (
                <button
                  onClick={copyServerIp}
                  className={`ml-2 flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] rounded-md border transition-all shrink-0 ${
                    ipCopied
                      ? 'bg-[#85dc72]/15 border-[#85dc72]/60 text-[#85dc72]'
                      : 'bg-[#130e22] border-[#f2a54a]/40 text-[#f2a54a] hover:bg-[#f2a54a]/10 hover:border-[#f2a54a]'
                  }`}
                  title={`Copiar IP: ${siteConfig.serverIp}`}
                  aria-label={`Copiar IP do servidor: ${siteConfig.serverIp}`}
                >
                  <span className="font-mono font-semibold tracking-tight">
                    {ipCopied ? 'Copiado!' : siteConfig.serverIp}
                  </span>
                </button>
              )}

              {PORTAL_UNLOCKED && (
                <button
                  onClick={() => document.dispatchEvent(new CustomEvent('toggle-search'))}
                  className="ml-2 flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-[#c2b8d6]/80 hover:text-[#f2a54a] bg-[#130e22] border border-[#2b1f47] hover:border-[#8b3df0]/50 transition-all rounded-md shrink-0"
                  aria-label="Buscar (Ctrl+K)"
                  title="Buscar (Ctrl+K)"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <kbd className="text-[10px] px-1 py-0.5 bg-[#2b1f47]/50 rounded text-[#c2b8d6]/60">Ctrl+K</kbd>
                </button>
              )}
            </div>

            {/* Mobile / Tablet controls */}
            <div className="flex items-center gap-2 xl:hidden">
              {!PORTAL_UNLOCKED && (
                <Link
                  to="/download"
                  className="px-4 py-1.5 text-xs font-semibold uppercase tracking-wider rounded border border-[#c8a45d]/50 text-[#f2a54a] bg-[#130e22]"
                  style={{ fontFamily: 'Cinzel, serif' }}
                >
                  Download
                </Link>
              )}

              {PORTAL_UNLOCKED && (
                <>
                  <button
                    onClick={() => document.dispatchEvent(new CustomEvent('toggle-search'))}
                    className="p-2 text-[#c2b8d6] hover:text-[#f2a54a]"
                    aria-label="Buscar"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => setMenuOpen(!menuOpen)}
                    className="p-2 text-[#c2b8d6] hover:text-[#f2a54a] transition-colors"
                    aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      {menuOpen ? (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      ) : (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                      )}
                    </svg>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile / Tablet Menu Overlay (Unlocked Only) */}
      <AnimatePresence>
        {PORTAL_UNLOCKED && menuOpen && (
          <motion.div
            initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            animate={{ opacity: 1, backdropFilter: 'blur(20px)' }}
            exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            className="fixed inset-0 z-40 xl:hidden bg-[#08060f]/98 flex flex-col items-center justify-center gap-4 px-6 py-24 overflow-y-auto"
          >
            {menuItems.map((item, i) => (
              <motion.div
                key={item.path}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
              >
                <Link
                  to={item.path}
                  className={`text-xl font-bold tracking-wider transition-colors ${
                    location.pathname === item.path
                      ? 'text-[#f2a54a]'
                      : 'text-[#c2b8d6] hover:text-[#efe6d2]'
                  }`}
                  style={{ fontFamily: 'Cinzel, serif' }}
                  onClick={closeMenu}
                >
                  {item.label}
                </Link>
              </motion.div>
            ))}

            {siteConfig.serverIp && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: menuItems.length * 0.04 }}
                className="mt-2"
              >
                <button
                  onClick={copyServerIp}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-lg border text-sm font-mono font-semibold transition-all ${
                    ipCopied
                      ? 'bg-[#85dc72]/15 border-[#85dc72] text-[#85dc72]'
                      : 'bg-[#130e22] border-[#f2a54a]/50 text-[#f2a54a]'
                  }`}
                >
                  <span>{ipCopied ? '✓ IP Copiado!' : `IP: ${siteConfig.serverIp}`}</span>
                </button>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
