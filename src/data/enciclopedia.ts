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
    description: 'Os povos que habitam Candeia, suas habilidades e origens.',
    icon: '⚔️',
    status: 'liberada',
    count: 14,
    route: '/racas',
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
    description: 'Territórios, cidades e pontos de interesse.',
    icon: '🗺️',
    status: 'selada',
  },
  {
    slug: 'personagens',
    title: 'Personagens',
    description: 'Figuras notáveis e NPCs do universo.',
    icon: '👤',
    status: 'selada',
  },
  {
    slug: 'criaturas',
    title: 'Criaturas',
    description: 'Bestas, monstros e seres sobrenaturais.',
    icon: '🐉',
    status: 'selada',
  },
  {
    slug: 'acontecimentos',
    title: 'Acontecimentos',
    description: 'Eventos históricos e marcos temporais.',
    icon: '📜',
    status: 'selada',
  },
  {
    slug: 'regras',
    title: 'Regras',
    description: 'As leis e diretrizes do servidor.',
    icon: '📋',
    status: 'selada',
  },
];
