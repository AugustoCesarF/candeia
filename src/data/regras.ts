// ============================================================
// Regras do Servidor — Candeia SMP
// Preencha aqui as regras oficiais de conduta da administração.
// NOTA: Os Dez Mandamentos são entidades da lore (/mandamentos),
// não as regras de comportamento dos jogadores.
// ============================================================

export interface RuleCategory {
  id: string;
  title: string;
  items: string[];
}

export const rulesNotice =
  "As leis de conduta e diretrizes oficiais de convivência do servidor são mantidas pela administração de Candeia SMP. Não confunda com Os Dez Mandamentos, que são entidades da mitologia do universo.";

export const serverRules: RuleCategory[] = [
  {
    id: 'conduta-geral',
    title: 'Diretrizes Gerais (Aguardando publicação completa da Staff)',
    items: [
      'A lista detalhada de regras de roleplay, construção, combate e convivência será publicada pela administração através dos canais oficiais do servidor.',
      'Dúvidas sobre regras de raças, trocas e eventos de lore devem ser consultadas diretamente com a moderação no Discord oficial quando divulgado.',
    ],
  },
];
