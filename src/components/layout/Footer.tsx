import { Link } from 'react-router-dom';
import { menuItems } from '../../data/menu';
import { siteConfig } from '../../config/site';

export function Footer() {
  return (
    <footer className="relative border-t border-[#2b1f47]/50 bg-[#08060f]/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Logo & About */}
          <div className="space-y-4">
            <h3 className="text-xl stone-text" style={{ fontFamily: 'Cinzel, serif' }}>
              Candeia
            </h3>
            <p className="text-sm text-[#c2b8d6]" style={{ fontFamily: 'Inter, sans-serif' }}>
              {siteConfig.tagline}
            </p>
          </div>

          {/* Nav links */}
          <div>
            <h4 className="text-sm font-semibold text-[#f2a54a] mb-4 uppercase tracking-wider" style={{ fontFamily: 'Inter, sans-serif' }}>
              Navegação
            </h4>
            <ul className="space-y-2">
              {menuItems.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className="text-sm text-[#c2b8d6] hover:text-[#efe6d2] transition-colors"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Social */}
          <div>
            <h4 className="text-sm font-semibold text-[#f2a54a] mb-4 uppercase tracking-wider" style={{ fontFamily: 'Inter, sans-serif' }}>
              Comunidade
            </h4>
            <div className="flex gap-4">
              {siteConfig.discordUrl && (
                <a href={siteConfig.discordUrl} target="_blank" rel="noopener noreferrer" className="text-[#c2b8d6] hover:text-[#7289da] transition-colors" aria-label="Discord">
                  Discord
                </a>
              )}
              {siteConfig.instagramUrl && (
                <a href={siteConfig.instagramUrl} target="_blank" rel="noopener noreferrer" className="text-[#c2b8d6] hover:text-[#E1306C] transition-colors" aria-label="Instagram">
                  Instagram
                </a>
              )}
              {siteConfig.youtubeUrl && (
                <a href={siteConfig.youtubeUrl} target="_blank" rel="noopener noreferrer" className="text-[#c2b8d6] hover:text-[#FF0000] transition-colors" aria-label="YouTube">
                  YouTube
                </a>
              )}
              {!siteConfig.discordUrl && !siteConfig.instagramUrl && !siteConfig.youtubeUrl && (
                <p className="text-sm text-[#c2b8d6]/50 italic">Em breve</p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-[#2b1f47]/30 text-center space-y-2">
          <p className="text-xs text-[#c2b8d6]/60" style={{ fontFamily: 'Inter, sans-serif' }}>
            Projeto não oficial. Minecraft é marca da Mojang/Microsoft. As raças vêm do mod Races Reborn.
          </p>
          <p className="text-xs text-[#c2b8d6]/50" style={{ fontFamily: 'Inter, sans-serif' }}>
            Trilha sonora ambiente: <span className="text-[#f2a54a]/80">"Crann Na Beatha"</span> por <span className="text-[#f2a54a]/80">Adrian von Ziegler</span>.
          </p>
        </div>
      </div>
    </footer>
  );
}
