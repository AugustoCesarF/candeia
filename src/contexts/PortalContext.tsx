import { useState, useEffect, useCallback, type ReactNode } from 'react';
import { PORTAL_UNLOCKED as STATIC_DEFAULT_UNLOCKED } from '../config/portal';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { PortalContext } from './portalContextDef';
import type { SiteSettingsRecord } from '../types/platform';

export function PortalProvider({ children }: { children: ReactNode }) {
  // ESTADO INICIAL OBRIGATÓRIO: LOCKED (false)
  const [portalUnlocked, setPortalUnlocked] = useState<boolean>(STATIC_DEFAULT_UNLOCKED);
  const [settings, setSettings] = useState<SiteSettingsRecord | null>(null);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);

  const refreshPortalState = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .select('*')
        .eq('id', 1)
        .maybeSingle();

      if (!error && data) {
        const record = data as SiteSettingsRecord;
        setSettings(record);
        setPortalUnlocked(Boolean(record.portal_unlocked));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const client = supabase;
    if (!client) return;

    let active = true;
    client
      .from('site_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return;
        if (!error && data) {
          const record = data as SiteSettingsRecord;
          setSettings(record);
          setPortalUnlocked(Boolean(record.portal_unlocked));
        }
        setLoading(false);
      });

    // Sincronização em tempo real via Supabase Realtime para TODOS os visitantes conectados
    const channelName = `portal-state-sync-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const channel = client.channel(channelName);

    try {
      channel
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'site_settings', filter: 'id=eq.1' },
          (payload) => {
            const nextRow = payload.new as Partial<SiteSettingsRecord> | undefined;
            if (nextRow && typeof nextRow.portal_unlocked === 'boolean') {
              setPortalUnlocked(nextRow.portal_unlocked);
              setSettings((prev) => (prev ? { ...prev, ...nextRow } : (nextRow as SiteSettingsRecord)));
            }
          }
        )
        .subscribe();
    } catch {
      // Realtime opcional — fallback via carregamento inicial permanece funcional
    }

    return () => {
      active = false;
      void client.removeChannel(channel);
    };
  }, []);

  const setPortalStateRemote = useCallback(async (unlock: boolean): Promise<{ ok: boolean; error?: string }> => {
    if (!supabase) {
      return { ok: false, error: 'Conexão com o Supabase não configurada neste ambiente.' };
    }
    const { data, error } = await supabase.rpc('set_portal_state', { unlock });
    if (error) {
      return { ok: false, error: error.message };
    }
    const nextUnlocked = Boolean((data as { portal_unlocked?: boolean } | null)?.portal_unlocked ?? unlock);
    setPortalUnlocked(nextUnlocked);
    await refreshPortalState();
    return { ok: true };
  }, [refreshPortalState]);

  return (
    <PortalContext.Provider
      value={{
        portalUnlocked,
        portalState: portalUnlocked ? 'UNLOCKED' : 'LOCKED',
        loading,
        settings,
        lastUpdatedAt: settings?.updated_at ?? null,
        setPortalStateRemote,
        refreshPortalState,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
}
