// ============================================================
// Líderes das Raças — Candeia SMP
// Utiliza exclusivamente as 14 raças configuradas no servidor.
// IMPORTANTE: Nomes dos líderes não devem ser inventados.
// A administração pode preencher leaderName e detalhes aqui.
// ============================================================

import { races } from './racas';

export interface RaceLeader {
  raceSlug: string;
  raceName: string;
  raceColor: string;
  /** Nome do líder — null enquanto aguardando definição administrativa */
  leaderName: string | null;
  description: string;
  knownHistory: string;
  preservedMemories: string[];
  unknownInfo: string[];
}

export const raceLeaders: RaceLeader[] = races.map((race) => ({
  raceSlug: race.slug,
  raceName: race.name,
  raceColor: race.color,
  leaderName: null,
  description: `Líder da linhagem ${race.name} (${race.raceClass}). Sobreviveu ao apagamento do Grande Selamento de maneira diferente dos demais integrantes de seu povo.`,
  knownHistory: `${race.description} Como os demais sobreviventes de sua estirpe, o representante dos ${race.name} preserva vestígios antigos anteriores ao Pacto do Último Véu.`,
  preservedMemories: [
    `Traços fundamentais da linhagem ${race.name}: ${race.pros.join('; ')}.`,
    `Costumes, vulnerabilidades e fragmentos históricos particulares de seu povo.`,
  ],
  unknownInfo: [
    "Identidade oficial e paradeiro no continente (aguardando registro administrativo).",
    "Extensão completa das memórias sobre a Guerra das Coroas e o Poço de Fogo.",
  ],
}));

export function getLeaderByRaceSlug(slug: string): RaceLeader | undefined {
  return raceLeaders.find((leader) => leader.raceSlug === slug);
}
