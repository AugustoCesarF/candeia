import { siteConfig } from '../../config/site';

export function SeasonBanner() {
  if (!siteConfig.seasonLabel) return null;

  return (
    <div className="bg-gradient-to-r from-[#3b1670]/80 via-[#8b3df0]/30 to-[#3b1670]/80 border-b border-[#2b1f47]/50 py-2 text-center relative z-50">
      <a
        href={siteConfig.seasonLink || '#'}
        className="text-sm text-[#c2b8d6] hover:text-[#f2a54a] transition-colors inline-flex items-center gap-2"
        style={{ fontFamily: 'Inter, sans-serif' }}
      >
        <span className="inline-block w-2 h-3 bg-gradient-to-t from-[#e0602f] to-[#f2a54a] rounded-full animate-pulse" />
        <span>Anúncio oficial · {siteConfig.seasonLabel}</span>
      </a>
    </div>
  );
}
