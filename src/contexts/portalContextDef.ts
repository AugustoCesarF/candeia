import { createContext } from 'react';
import { PORTAL_UNLOCKED as STATIC_DEFAULT_UNLOCKED } from '../config/portal';
import type { SiteSettingsRecord } from '../types/platform';

export interface PortalContextValue {
  portalUnlocked: boolean;
  portalState: 'LOCKED' | 'UNLOCKED';
  loading: boolean;
  settings: SiteSettingsRecord | null;
  lastUpdatedAt: string | null;
  setPortalStateRemote: (unlock: boolean) => Promise<{ ok: boolean; error?: string }>;
  refreshPortalState: () => Promise<void>;
}

export const PortalContext = createContext<PortalContextValue>({
  portalUnlocked: STATIC_DEFAULT_UNLOCKED,
  portalState: STATIC_DEFAULT_UNLOCKED ? 'UNLOCKED' : 'LOCKED',
  loading: false,
  settings: null,
  lastUpdatedAt: null,
  setPortalStateRemote: async () => ({ ok: false, error: 'Supabase não configurado.' }),
  refreshPortalState: async () => {},
});
