// ============================================================
// Os Dez Mandamentos — Entidades Mitológicas de Candeia
// IMPORTANTE: Não são regras de conduta do servidor.
// Preencha nomes, leis e consequências somente quando autorizado
// pela administração do servidor.
// ============================================================

export interface CommandmentEntry {
  number: number;
  roman: string;
  slotTitle: string;
  /** Nome revelado pela administração (null enquanto sigiloso) */
  entityName: string | null;
  /** Lei sobrenatural carregada pelo Mandamento (null enquanto sigiloso) */
  law: string | null;
  /** Consequência da lei (null enquanto sigiloso) */
  consequence: string | null;
  /** Descrição ou fragmentos conhecidos */
  fragment: string;
  status: 'selado' | 'revelado';
}

export const commandmentsIntro = [
  "Durante a ascensão da Corte Abissal, dez dos mais poderosos demônios receberam leis sobrenaturais capazes de alterar a realidade.",
  "Eles ficaram conhecidos como Os Dez Mandamentos.",
  "Cada um carregava uma lei e uma consequência.",
  "Seus poderes ultrapassavam a força física e podiam interferir na alma, na mente, na memória e na própria existência.",
  "Eles foram peças fundamentais durante a Guerra das Coroas e também foram submetidos ao Grande Selamento por meio do Pacto do Último Véu.",
  "Suas histórias, identidades e poderes permanecem envolvidos em mistério após o selamento.",
];

export const commandmentsList: CommandmentEntry[] = [
  { number: 1, roman: 'I', slotTitle: 'Primeiro Mandamento', entityName: null, law: null, consequence: null, fragment: 'Identidade, lei sobrenatural e consequência seladas após o Pacto do Último Véu.', status: 'selado' },
  { number: 2, roman: 'II', slotTitle: 'Segundo Mandamento', entityName: null, law: null, consequence: null, fragment: 'Identidade, lei sobrenatural e consequência seladas após o Pacto do Último Véu.', status: 'selado' },
  { number: 3, roman: 'III', slotTitle: 'Terceiro Mandamento', entityName: null, law: null, consequence: null, fragment: 'Identidade, lei sobrenatural e consequência seladas após o Pacto do Último Véu.', status: 'selado' },
  { number: 4, roman: 'IV', slotTitle: 'Quarto Mandamento', entityName: null, law: null, consequence: null, fragment: 'Identidade, lei sobrenatural e consequência seladas após o Pacto do Último Véu.', status: 'selado' },
  { number: 5, roman: 'V', slotTitle: 'Quinto Mandamento', entityName: null, law: null, consequence: null, fragment: 'Identidade, lei sobrenatural e consequência seladas após o Pacto do Último Véu.', status: 'selado' },
  { number: 6, roman: 'VI', slotTitle: 'Sexto Mandamento', entityName: null, law: null, consequence: null, fragment: 'Identidade, lei sobrenatural e consequência seladas após o Pacto do Último Véu.', status: 'selado' },
  { number: 7, roman: 'VII', slotTitle: 'Sétimo Mandamento', entityName: null, law: null, consequence: null, fragment: 'Identidade, lei sobrenatural e consequência seladas após o Pacto do Último Véu.', status: 'selado' },
  { number: 8, roman: 'VIII', slotTitle: 'Oitavo Mandamento', entityName: null, law: null, consequence: null, fragment: 'Identidade, lei sobrenatural e consequência seladas após o Pacto do Último Véu.', status: 'selado' },
  { number: 9, roman: 'IX', slotTitle: 'Nono Mandamento', entityName: null, law: null, consequence: null, fragment: 'Identidade, lei sobrenatural e consequência seladas após o Pacto do Último Véu.', status: 'selado' },
  { number: 10, roman: 'X', slotTitle: 'Décimo Mandamento', entityName: null, law: null, consequence: null, fragment: 'Identidade, lei sobrenatural e consequência seladas após o Pacto do Último Véu.', status: 'selado' },
];
