// ============================================================
// Menu de navegação — controlado pelo estado do Portão da Verdade
// ============================================================

import { PORTAL_UNLOCKED } from '../config/portal';

export interface MenuItem {
  label: string;
  path: string;
  external?: boolean;
}

/** Enquanto LOCKED: exibe SOMENTE Download */
export const lockedMenuItems: MenuItem[] = [
  { label: 'Download', path: '/download' },
];

/** Quando UNLOCKED: navegação completa do universo Candeia */
export const unlockedMenuItems: MenuItem[] = [
  { label: 'Início', path: '/' },
  { label: 'Trailer', path: '/trailer' },
  { label: 'A História', path: '/lore' },
  { label: 'O Mundo', path: '/mundo' },
  { label: 'Raças', path: '/racas' },
  { label: 'Comunidade', path: '/comunidade' },
  { label: 'Jornal', path: '/jornal' },
  { label: 'Mandamentos', path: '/mandamentos' },
  { label: 'Mistérios', path: '/misterios' },
  { label: 'Download', path: '/download' },
  { label: 'Regras', path: '/regras' },
];

export const menuItems: MenuItem[] = PORTAL_UNLOCKED
  ? unlockedMenuItems
  : lockedMenuItems;
