import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { User, LogOut, Shield, Smartphone } from 'lucide-react';
import { lockedMenuItems, unlockedMenuItems } from '../../data/menu';
import { siteConfig } from '../../config/site';
import { usePortal } from '../../hooks/usePortal';
import { useAuth } from '../../hooks/useAuth';
import { NotificationsBell } from '../notifications/NotificationsBell';

export function Navbar() {
  const { portalUnlocked, settings } = usePortal();
  const { user, profile, isStaff, signOut } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [ipCopied, setIpCopied] = useState(false);
  const location = useLocation();

  const items = portalUnlocked ? unlockedMenuItems : lockedMenuItems;
  const serverIp = settings?.server_ip || siteConfig.serverIp;

  const copyServerIp = () => {
    if (!serverIp) return;
    navigator.clipboard.writeText(serverIp).then(() => {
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
    if (!portalUnlocked) return;
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        document.dispatchEvent(new CustomEvent('toggle-search'));
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [portalUnlocked]);

  const closeAll = () => {
    setMenuOpen(false);
    setProfileMenuOpen(false);
  };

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
            <Link to="/" onClick={closeAll} className="flex items-center gap-3 group shrink-0">
              <span className="w-8 h-8 rounded-full bg-gradient-to-t from-[#e0602f] to-[#f2a54a] flex items-center justify-center shadow-md shadow-[#f2a54a]/30 group-hover:scale-105 transition-transform">
                <span className="text-[#08060f] text-sm">🕯️</span>
              </span>
              <span className="text-xl sm:text-2xl font-bold tracking-wider stone-text" style={{ fontFamily: 'Cinzel, serif' }}>
                {siteConfig.shortName}
              </span>
            </Link>

            {/* Desktop Menu: LOCKED = somente Download | UNLOCKED = navegação completa */}
            <div className="hidden xl:flex items-center gap-0.5">
              {items.map((item) => {
                const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`relative px-2 py-2 text-[11px] font-medium whitespace-nowrap transition-all rounded-md ${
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
              {portalUnlocked && serverIp && (
                <button
                  onClick={copyServerIp}
                  className={`ml-1.5 flex items-center gap-1 px-2.5 py-1.5 text-[11px] rounded-md border transition-all shrink-0 ${
                    ipCopied
                      ? 'bg-[#85dc72]/15 border-[#85dc72]/60 text-[#85dc72]'
                      : 'bg-[#130e22] border-[#f2a54a]/40 text-[#f2a54a] hover:bg-[#f2a54a]/10 hover:border-[#f2a54a]'
                  }`}
                  title={`Copiar IP: ${serverIp}`}
                >
                  <span className="font-mono font-semibold tracking-tight">
                    {ipCopied ? 'Copiado!' : serverIp}
                  </span>
                </button>
              )}

              {portalUnlocked && (
                <button
                  onClick={() => document.dispatchEvent(new CustomEvent('toggle-search'))}
                  className="ml-1.5 flex items-center gap-1 px-2 py-1.5 text-xs text-[#c2b8d6]/80 hover:text-[#f2a54a] bg-[#130e22] border border-[#2b1f47] hover:border-[#8b3df0]/50 transition-all rounded-md shrink-0"
                  aria-label="Buscar (Ctrl+K)"
                  title="Buscar (Ctrl+K)"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </button>
              )}

              {/* Notifications & User Profile Icon (only visible when UNLOCKED or authenticated staff) */}
              {(portalUnlocked || isStaff) && (
                <div className="ml-1.5 flex items-center gap-1.5 shrink-0">
                  {user && <NotificationsBell />}

                  <div className="relative">
                    <button
                      onClick={() => setProfileMenuOpen((v) => !v)}
                      className="p-2 rounded-md bg-[#130e22] border border-[#2b1f47] hover:border-[#c8a45d] text-[#c2b8d6] hover:text-[#f2a54a] transition-colors flex items-center gap-1.5"
                      aria-label="Conta e Perfil"
                      title="Conta e Perfil"
                    >
                      <User className="w-4 h-4" />
                      {user && (
                        <span className="text-[11px] font-mono max-w-[80px] truncate hidden 2xl:inline">
                          {profile?.username || 'Perfil'}
                        </span>
                      )}
                    </button>

                    {profileMenuOpen && (
                      <div className="absolute right-0 mt-2 w-56 bg-[#130e22] border border-[#2b1f47] rounded-xl shadow-2xl py-2 z-50 text-xs">
                        {!user ? (
                          <>
                            <Link to="/entrar" onClick={closeAll} className="block px-4 py-2 text-[#efe6d2] hover:bg-[#1a132c]">
                              Entrar
                            </Link>
                            {portalUnlocked && (
                              <Link to="/cadastro" onClick={closeAll} className="block px-4 py-2 text-[#f2a54a] hover:bg-[#1a132c]">
                                Criar conta
                              </Link>
                            )}
                            <Link to="/recuperar-senha" onClick={closeAll} className="block px-4 py-2 text-[#c2b8d6] hover:bg-[#1a132c]">
                              Recuperar senha
                            </Link>
                            <Link to="/instalar" onClick={closeAll} className="flex items-center gap-2 px-4 py-2 text-[#b57bff] hover:bg-[#1a132c] border-t border-[#2b1f47]/50 mt-1 pt-2">
                              <Smartphone className="w-3.5 h-3.5" /> Instalar App (PWA)
                            </Link>
                          </>
                        ) : (
                          <>
                            <div className="px-4 py-2 border-b border-[#2b1f47]/60">
                              <p className="font-bold text-[#efe6d2] truncate">{profile?.display_name || user.email}</p>
                              <p className="text-[10px] text-[#c2b8d6]/60 font-mono">@{profile?.username || 'viajante'}</p>
                            </div>
                            {portalUnlocked && (
                              <Link to="/meu-perfil" onClick={closeAll} className="block px-4 py-2 text-[#efe6d2] hover:bg-[#1a132c]">
                                Meu Perfil e Personagem
                              </Link>
                            )}
                            <Link to="/instalar" onClick={closeAll} className="flex items-center gap-2 px-4 py-2 text-[#c2b8d6] hover:bg-[#1a132c]">
                              <Smartphone className="w-3.5 h-3.5" /> Instalar no Celular
                            </Link>
                            {isStaff && (
                              <Link to="/admin" onClick={closeAll} className="flex items-center gap-2 px-4 py-2 text-[#c8a45d] hover:bg-[#1a132c]">
                                <Shield className="w-3.5 h-3.5" /> Painel Administrativo
                              </Link>
                            )}
                            <button
                              onClick={() => { closeAll(); signOut(); }}
                              className="w-full text-left flex items-center gap-2 px-4 py-2 text-[#ff8fa0] hover:bg-[#1a132c] border-t border-[#2b1f47]/50 mt-1 pt-2"
                            >
                              <LogOut className="w-3.5 h-3.5" /> Sair
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Mobile / Tablet controls */}
            <div className="flex items-center gap-2 xl:hidden">
              {!portalUnlocked && (
                <Link
                  to="/download"
                  className="px-4 py-1.5 text-xs font-semibold uppercase tracking-wider rounded border border-[#c8a45d]/50 text-[#f2a54a] bg-[#130e22]"
                  style={{ fontFamily: 'Cinzel, serif' }}
                >
                  Download
                </Link>
              )}

              {portalUnlocked && (
                <>
                  {user && <NotificationsBell />}
                  <Link
                    to={user ? '/meu-perfil' : '/entrar'}
                    className="p-2 text-[#c2b8d6] hover:text-[#f2a54a]"
                    aria-label="Conta"
                  >
                    <User className="w-5 h-5" />
                  </Link>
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
        {portalUnlocked && menuOpen && (
          <motion.div
            initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            animate={{ opacity: 1, backdropFilter: 'blur(20px)' }}
            exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            className="fixed inset-0 z-40 xl:hidden bg-[#08060f]/98 flex flex-col items-center justify-center gap-3.5 px-6 py-24 overflow-y-auto"
          >
            {items.map((item, i) => (
              <motion.div
                key={item.path}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <Link
                  to={item.path}
                  className={`text-lg font-bold tracking-wider transition-colors ${
                    location.pathname === item.path ? 'text-[#f2a54a]' : 'text-[#c2b8d6] hover:text-[#efe6d2]'
                  }`}
                  style={{ fontFamily: 'Cinzel, serif' }}
                  onClick={closeAll}
                >
                  {item.label}
                </Link>
              </motion.div>
            ))}

            <Link to="/instalar" onClick={closeAll} className="mt-2 text-sm text-[#b57bff] hover:underline flex items-center gap-1.5">
              <Smartphone className="w-4 h-4" /> Instalar App no Celular (PWA)
            </Link>

            {isStaff && (
              <Link to="/admin" onClick={closeAll} className="text-sm text-[#c8a45d] hover:underline flex items-center gap-1.5">
                <Shield className="w-4 h-4" /> Painel Administrativo
              </Link>
            )}

            {serverIp && (
              <button
                onClick={copyServerIp}
                className={`mt-2 flex items-center gap-2 px-5 py-2 rounded-lg border text-xs font-mono font-semibold ${
                  ipCopied ? 'bg-[#85dc72]/15 border-[#85dc72] text-[#85dc72]' : 'bg-[#130e22] border-[#f2a54a]/50 text-[#f2a54a]'
                }`}
              >
                <span>{ipCopied ? '✓ IP Copiado!' : `IP: ${serverIp}`}</span>
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
