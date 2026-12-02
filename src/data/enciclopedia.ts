// ============================================================
// Categorias da enciclopédia
// Para adicionar uma categoria, adicione um objeto ao array.
// ============================================================

export interface EncyclopediaCategory {
  slug: string;
  title: string;
  description: string;
  icon: string;
  status: 'liberada' | 'selada';
  count?: number;
  route?: string;
}

export const encyclopediaCategories: EncyclopediaCategory[] = [
  {
    slug: 'racas',
    title: 'Raças',
    description: 'Os 14 povos configurados no servidor, seus atributos, passivas e linhagens.',
    icon: '⚔️',
    status: 'liberada',
    count: 14,
    route: '/racas',
  },
  {
    slug: 'lideres',
    title: 'Líderes das Raças',
    description: 'Os representantes que atravessaram o Grande Selamento preservando memórias de suas linhagens.',
    icon: '👑',
    status: 'liberada',
    count: 14,
    route: '/lideres',
  },
  {
    slug: 'mandamentos',
    title: 'Os Dez Mandamentos',
    description: 'Entidades abissais portadoras de leis sobrenaturais seladas após a Guerra das Coroas.',
    icon: '⛓️',
    status: 'liberada',
    count: 10,
    route: '/mandamentos',
  },
  {
    slug: 'a-verdade',
    title: 'A Verdade',
    description: 'Indícios sobre a entidade considerada o Deus deste mundo e sua ligação com o Véu.',
    icon: '👁️',
    status: 'liberada',
    route: '/a-verdade',
  },
  {
    slug: 'misterios',
    title: 'Aquilo que foi Esquecido',
    description: 'Os grandes enigmas que moldam Candeia e aguardam descoberta durante a jornada.',
    icon: '🕯️',
    status: 'liberada',
    count: 9,
    route: '/misterios',
  },
  {
    slug: 'regras',
    title: 'Regras',
    description: 'Diretrizes oficiais de conduta e convivência mantidas pela administração.',
    icon: '📋',
    status: 'liberada',
    route: '/regras',
  },
  {
    slug: 'faccoes',
    title: 'Facções',
    description: 'Grupos, alianças e organizações do mundo de Candeia.',
    icon: '🏴',
    status: 'selada',
  },
  {
    slug: 'locais',
    title: 'Locais',
    description: 'Territórios, cidades e pontos de interesse além do Planalto de Cobre.',
    icon: '🗺️',
    status: 'selada',
  },
  {
    slug: 'criaturas',
    title: 'Criaturas',
    description: 'Bestas, monstros e seres sobrenaturais.',
    icon: '🐉',
    status: 'selada',
  },
];
