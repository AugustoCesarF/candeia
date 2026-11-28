import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { races, allRoles } from '../data/racas';
import type { RaceRole } from '../data/racas';
import { RaceCard } from '../components/races/RaceCard';
import { Breadcrumb } from '../components/ui/Breadcrumb';

const pageVariants = {
  initial: { opacity: 0, filter: 'blur(8px)' },
  animate: { opacity: 1, filter: 'blur(0px)', transition: { duration: 0.6 } },
  exit: { opacity: 0, filter: 'blur(8px)', transition: { duration: 0.3 } },
};

export function RacesPage() {
  const [activeRole, setActiveRole] = useState<RaceRole | 'Todas'>('Todas');
  const [search, setSearch] = useState('');
  const [compareList, setCompareList] = useState<string[]>([]);

  const filtered = useMemo(() => {
    return races.filter(r => {
      const matchesRole = activeRole === 'Todas' || r.roles.includes(activeRole as RaceRole);
      const matchesSearch = !search || r.name.toLowerCase().includes(search.toLowerCase());
      return matchesRole && matchesSearch;
    });
  }, [activeRole, search]);

  const toggleCompare = (slug: string) => {
    setCompareList(prev => {
      if (prev.includes(slug)) return prev.filter(s => s !== slug);
      if (prev.length >= 3) return prev;
      return [...prev, slug];
    });
  };

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" className="min-h-screen pt-28 pb-20 px-4">
      <div className="max-w-7xl mx-auto">
        <Breadcrumb items={[
          { label: 'Início', path: '/' },
          { label: 'Enciclopédia', path: '/enciclopedia' },
          { label: 'Raças' },
        ]} />

        {/* Header */}
        <div className="text-center mb-10">
          <p className="text-xs uppercase tracking-[0.3em] text-[#8b3df0] font-semibold mb-2" style={{ fontFamily: 'Inter, sans-serif' }}>
            Enciclopédia do Universo
          </p>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl stone-text font-bold mb-4" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
            Catálogo de Raças
          </h1>
          <p className="text-[#c2b8d6] max-w-2xl mx-auto text-lg leading-relaxed mb-3" style={{ fontFamily: 'Spectral, serif' }}>
            Os povos que habitam Candeia. Cada linhagem carrega seus próprios dons, penalidades e destino após o rompimento do véu.
          </p>
          <p className="text-sm text-[#f2a54a]/80 italic max-w-xl mx-auto" style={{ fontFamily: 'Inter, sans-serif' }}>
            As raças vêm do mod Races Reborn. Escolha com cuidado: trocar de raça exige cheats.
          </p>
        </div>

        {/* Legend Notice Box */}
        <div className="mb-8 p-4 bg-[#130e22] border border-[#2b1f47] rounded-lg text-sm text-[#c2b8d6]/80 flex flex-wrap items-center gap-x-6 gap-y-2 shadow-inner" style={{ fontFamily: 'Inter, sans-serif' }}>
          <span className="text-[#f2a54a] font-semibold flex items-center gap-1.5">
            <span>🕯️</span> Legenda do Arquivo:
          </span>
          <span><strong>Tamanho:</strong> escala do corpo (1,0x é normal)</span>
          <span><strong>Vida:</strong> corações máximos</span>
          <span><strong>Movimento:</strong> bônus/penalidade de velocidade</span>
          <span><strong>[R]:</strong> tecla da habilidade racial ativa</span>
        </div>

        {/* Filters and Search Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-8">
          {/* Role Chips */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setActiveRole('Todas')}
              className={`px-4 py-1.5 text-xs uppercase tracking-wider rounded-full transition-all font-semibold ${
                activeRole === 'Todas'
                  ? 'bg-gradient-to-r from-[#f2a54a] to-[#e0602f] text-[#08060f] shadow-md shadow-[#f2a54a]/20'
                  : 'bg-[#130e22] border border-[#2b1f47] text-[#c2b8d6] hover:border-[#8b3df0]/50 hover:text-[#efe6d2]'
              }`}
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              Todas ({races.length})
            </button>
            {allRoles.map(role => {
              const count = races.filter(r => r.roles.includes(role)).length;
              const isSelected = activeRole === role;
              return (
                <button
                  key={role}
                  onClick={() => setActiveRole(role)}
                  className={`px-4 py-1.5 text-xs uppercase tracking-wider rounded-full transition-all font-semibold ${
                    isSelected
                      ? 'bg-[#8b3df0] text-white shadow-md shadow-[#8b3df0]/30'
                      : 'bg-[#130e22] border border-[#2b1f47] text-[#c2b8d6] hover:border-[#8b3df0]/50 hover:text-[#efe6d2]'
                  }`}
                  style={{ fontFamily: 'Cinzel, serif' }}
                >
                  {role} ({count})
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filtrar por nome..."
              className="w-full md:w-64 pl-9 pr-4 py-2 bg-[#130e22] border border-[#2b1f47] rounded-md text-sm text-[#efe6d2] placeholder-[#c2b8d6]/40 focus:border-[#f2a54a]/70 outline-none transition-colors"
              style={{ fontFamily: 'Inter, sans-serif' }}
            />
            <svg className="w-4 h-4 text-[#c2b8d6]/50 absolute left-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* Races Grid */}
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          <AnimatePresence mode="popLayout">
            {filtered.map(race => (
              <RaceCard key={race.slug} race={race} total={races.length} />
            ))}
          </AnimatePresence>
        </motion.div>

        {filtered.length === 0 && (
          <div className="text-center py-16 bg-[#130e22] border border-[#2b1f47] rounded-lg">
            <span className="text-4xl block mb-2">📜</span>
            <p className="text-[#c2b8d6] text-lg mb-2" style={{ fontFamily: 'Cinzel, serif' }}>
              Nenhum registro encontrado
            </p>
            <p className="text-sm text-[#c2b8d6]/50" style={{ fontFamily: 'Inter, sans-serif' }}>
              Tente redefinir o filtro de papel ou o termo de busca.
            </p>
          </div>
        )}

        {/* Compare Races Interactive Section */}
        <section className="p-8 bg-[#130e22] border border-[#2b1f47] rounded-xl shadow-xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-bold stone-text" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
                Comparador de Raças
              </h2>
              <p className="text-sm text-[#c2b8d6]/70 mt-1" style={{ fontFamily: 'Inter, sans-serif' }}>
                Escolha até 3 raças para analisar atributos, prós e contras lado a lado.
              </p>
            </div>
            {compareList.length > 0 && (
              <button
                onClick={() => setCompareList([])}
                className="text-xs text-[#ff8fa0] hover:underline self-start md:self-auto"
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                Limpar seleção ({compareList.length}/3)
              </button>
            )}
          </div>

          {/* Quick Select Pills */}
          <div className="flex flex-wrap gap-2 mb-6">
            {races.map(r => {
              const selected = compareList.includes(r.slug);
              return (
                <button
                  key={r.slug}
                  onClick={() => toggleCompare(r.slug)}
                  className={`px-3 py-1 text-xs rounded-full border transition-all ${
                    selected
                      ? 'border-transparent font-bold shadow-md'
                      : 'border-[#2b1f47] text-[#c2b8d6]/70 hover:border-[#8b3df0]/40'
                  }`}
                  style={{
                    backgroundColor: selected ? r.color : 'transparent',
                    color: selected ? '#08060f' : r.color,
                  }}
                >
                  {selected ? `✓ ${r.name}` : `+ ${r.name}`}
                </button>
              );
            })}
          </div>

          {/* Side by side comparison table */}
          {compareList.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse" style={{ fontFamily: 'Inter, sans-serif' }}>
                <thead>
                  <tr className="border-b border-[#2b1f47] bg-[#0e0a1a]">
                    <th className="text-left py-3 px-4 text-[#c2b8d6]/60 uppercase tracking-wider font-semibold w-36">
                      Atributo
                    </th>
                    {compareList.map(slug => {
                      const r = races.find(x => x.slug === slug)!;
                      return (
                        <th key={slug} className="text-center py-3 px-4 text-lg font-bold" style={{ color: r.color, fontFamily: 'Cinzel, serif' }}>
                          {r.name}
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-[#2b1f47]/30">
                    <td className="py-3 px-4 text-[#c2b8d6]/80 font-medium">Classe</td>
                    {compareList.map(slug => {
                      const r = races.find(x => x.slug === slug)!;
                      return <td key={slug} className="text-center py-3 px-4 text-[#efe6d2]">{r.raceClass}</td>;
                    })}
                  </tr>
                  <tr className="border-b border-[#2b1f47]/30">
                    <td className="py-3 px-4 text-[#c2b8d6]/80 font-medium">Tamanho</td>
                    {compareList.map(slug => {
                      const r = races.find(x => x.slug === slug)!;
                      return <td key={slug} className="text-center py-3 px-4 text-[#efe6d2] font-semibold">{r.size}</td>;
                    })}
                  </tr>
                  <tr className="border-b border-[#2b1f47]/30">
                    <td className="py-3 px-4 text-[#c2b8d6]/80 font-medium">Vida</td>
                    {compareList.map(slug => {
                      const r = races.find(x => x.slug === slug)!;
                      return <td key={slug} className="text-center py-3 px-4 text-[#e0602f] font-semibold">{r.hearts} corações</td>;
                    })}
                  </tr>
                  <tr className="border-b border-[#2b1f47]/30">
                    <td className="py-3 px-4 text-[#c2b8d6]/80 font-medium">Movimento</td>
                    {compareList.map(slug => {
                      const r = races.find(x => x.slug === slug)!;
                      return <td key={slug} className="text-center py-3 px-4 text-[#efe6d2]">{r.movement}</td>;
                    })}
                  </tr>
                  <tr className="border-b border-[#2b1f47]/30 align-top">
                    <td className="py-3 px-4 text-[#8be3a8] font-medium">Forças (+)</td>
                    {compareList.map(slug => {
                      const r = races.find(x => x.slug === slug)!;
                      return (
                        <td key={slug} className="py-3 px-4 text-xs text-[#8be3a8] space-y-1">
                          {r.pros.map((p, i) => (
                            <div key={i}>• {p}</div>
                          ))}
                        </td>
                      );
                    })}
                  </tr>
                  <tr className="align-top">
                    <td className="py-3 px-4 text-[#ff8fa0] font-medium">Fraquezas (−)</td>
                    {compareList.map(slug => {
                      const r = races.find(x => x.slug === slug)!;
                      return (
                        <td key={slug} className="py-3 px-4 text-xs text-[#ff8fa0] space-y-1">
                          {r.cons.map((c, i) => (
                            <div key={i}>• {c}</div>
                          ))}
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-[#c2b8d6]/40 italic text-center py-6" style={{ fontFamily: 'Inter, sans-serif' }}>
              Nenhuma raça selecionada para comparação. Clique nas tags acima para adicionar.
            </p>
          )}
        </section>
      </div>
    </motion.div>
  );
}
