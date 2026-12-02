import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { menuItems } from '../../data/menu';
import { siteConfig } from '../../config/site';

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
            <Link to="/" onClick={closeMenu} className="flex items-center gap-3 group">
              <span className="w-8 h-8 rounded-full bg-gradient-to-t from-[#e0602f] to-[#f2a54a] flex items-center justify-center shadow-md shadow-[#f2a54a]/30 group-hover:scale-105 transition-transform">
                <span className="text-[#08060f] text-sm">🕯️</span>
              </span>
              <span className="text-2xl font-bold tracking-wider stone-text" style={{ fontFamily: 'Cinzel, serif' }}>
                {siteConfig.shortName}
              </span>
            </Link>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-1">
              {menuItems.map((item) => {
                const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`relative px-4 py-2 text-sm font-medium transition-all rounded-md ${
                      isActive
                        ? 'text-[#f2a54a] bg-[#f2a54a]/10 shadow-sm shadow-[#f2a54a]/20'
                        : 'text-[#c2b8d6] hover:text-[#efe6d2] hover:bg-[#2b1f47]/30'
                    }`}
                    style={{ fontFamily: 'Cinzel, serif' }}
                  >
                    {item.label}
                    {isActive && (
                      <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-[2px] bg-[#f2a54a] rounded-full shadow-[0_0_8px_#f2a54a]" />
                    )}
                  </Link>
                );
              })}

              {/* Server IP quick-copy button right next to Download */}
              {siteConfig.serverIp && (
                <button
                  onClick={copyServerIp}
                  className={`ml-2 flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md border transition-all ${
                    ipCopied
                      ? 'bg-[#85dc72]/15 border-[#85dc72]/60 text-[#85dc72]'
                      : 'bg-[#130e22] border-[#f2a54a]/40 text-[#f2a54a] hover:bg-[#f2a54a]/10 hover:border-[#f2a54a]'
                  }`}
                  title={`Copiar IP: ${siteConfig.serverIp}`}
                  aria-label={`Copiar IP do servidor: ${siteConfig.serverIp}`}
                >
                  <span className="font-mono font-semibold tracking-tight">
                    {ipCopied ? 'IP Copiado!' : siteConfig.serverIp}
                  </span>
                  <svg className="w-3.5 h-3.5 shrink-0 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    {ipCopied ? (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    ) : (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    )}
                  </svg>
                </button>
              )}

              {/* Search button */}
              <button
                onClick={() => document.dispatchEvent(new CustomEvent('toggle-search'))}
                className="ml-3 flex items-center gap-2 px-3 py-1.5 text-xs text-[#c2b8d6]/80 hover:text-[#f2a54a] bg-[#130e22] border border-[#2b1f47] hover:border-[#8b3df0]/50 transition-all rounded-md"
                aria-label="Buscar (Ctrl+K)"
                title="Buscar (Ctrl+K)"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <span>Buscar</span>
                <kbd className="text-[10px] px-1.5 py-0.5 bg-[#2b1f47]/50 rounded text-[#c2b8d6]/60">Ctrl+K</kbd>
              </button>

              {/* Social links */}
              {siteConfig.discordUrl && (
                <a
                  href={siteConfig.discordUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-2 p-2 text-[#c2b8d6] hover:text-[#7289da] hover:bg-[#7289da]/10 rounded-md transition-colors"
                  aria-label="Discord"
                  title="Discord"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20.317 4.37a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.057 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.028 14.09 14.09 0 001.226-1.994.076.076 0 00-.041-.106 13.107 13.107 0 01-1.872-.892.077.077 0 01-.008-.128 10.2 10.2 0 00.372-.292.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.01c.12.098.246.198.373.292a.077.077 0 01-.006.127 12.299 12.299 0 01-1.873.892.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.839 19.839 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.03z"/>
                  </svg>
                </a>
              )}
            </div>

            {/* Mobile hamburger */}
            <div className="flex items-center gap-2 md:hidden">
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
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            animate={{ opacity: 1, backdropFilter: 'blur(20px)' }}
            exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            className="fixed inset-0 z-40 md:hidden bg-[#08060f]/98 flex flex-col items-center justify-center gap-8 px-6"
          >
            {menuItems.map((item, i) => (
              <motion.div
                key={item.path}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
              >
                <Link
                  to={item.path}
                  className={`text-2xl font-bold tracking-wider transition-colors ${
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
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: menuItems.length * 0.08 }}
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
