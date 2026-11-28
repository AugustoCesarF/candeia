// ============================================================
// Menu de navegação — adicione novas páginas aqui
// ============================================================

export interface MenuItem {
  label: string;
  path: string;
  external?: boolean;
}

export const menuItems: MenuItem[] = [
  { label: 'Início', path: '/' },
  { label: 'Lore', path: '/lore' },
  { label: 'Enciclopédia', path: '/enciclopedia' },
  { label: 'Raças', path: '/racas' },
  { label: 'Download', path: '/download' },
];
