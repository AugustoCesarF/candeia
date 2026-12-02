import { useState, useEffect, useCallback } from 'react';
import { Lock, Unlock, AlertTriangle, History, ShieldCheck } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { usePortal } from '../../hooks/usePortal';
import { useAuth } from '../../hooks/useAuth';
import type { PortalEventRecord } from '../../types/platform';

export function AdminPortalControl() {
  const { portalUnlocked, portalState, lastUpdatedAt, setPortalStateRemote } = usePortal();
  const { hasPermission } = useAuth();
  const canManagePortal = hasPermission('manage_portal_state');

  const [events, setEvents] = useState<PortalEventRecord[]>([]);
  const [confirmAction, setConfirmAction] = useState<'OPEN' | 'CLOSE' | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loadEvents = useCallback(async () => {
    if (!supabase) return;
    const { data } = await supabase
      .from('portal_events')
      .select('*, actor:profiles!portal_events_actor_id_fkey(username, display_name)')
      .order('created_at', { ascending: false })
      .limit(20);
    if (data) setEvents(data as unknown as PortalEventRecord[]);
  }, []);

  useEffect(() => {
    const client = supabase;
    if (!client) return;
    let active = true;
    client
      .from('portal_events')
      .select('*, actor:profiles!portal_events_actor_id_fkey(username, display_name)')
      .order('created_at', { ascending: false })
      .limit(20)
      .then(({ data }) => {
        if (active && data) setEvents(data as unknown as PortalEventRecord[]);
      });
    return () => { active = false; };
  }, []);

  const handleConfirm = async () => {
    if (!confirmAction) return;
    setSubmitting(true);
    setErrorMsg('');
    setFeedback('');

    const unlock = confirmAction === 'OPEN';
    const res = await setPortalStateRemote(unlock);
    setSubmitting(false);
    setConfirmAction(null);

    if (!res.ok) {
      setErrorMsg(res.error || 'Falha ao alterar o estado do Portão da Verdade.');
      return;
    }

    setFeedback(
      unlock
        ? 'O Portão da Verdade foi ABERTO! Todos os visitantes conectados receberão a liberação em tempo real.'
        : 'O Portão da Verdade foi SELADO novamente!'
    );
    await loadEvents();
  };

  return (
    <div className="space-y-8">
      {/* Status Banner */}
      <div className={`p-6 sm:p-8 rounded-2xl border shadow-2xl ${
        portalUnlocked
          ? 'bg-gradient-to-br from-[#19120a] to-[#130e22] border-[#f2a54a]/50'
          : 'bg-gradient-to-br from-[#14070b] to-[#08060f] border-[#8c1d2b]/60'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="text-xs font-mono uppercase tracking-[0.3em] text-[#c2b8d6]/70 block mb-2">
              CONTROLE DO PORTÃO DA VERDADE (/admin/portal)
            </span>
            <div className="flex items-center gap-3 mb-2">
              {portalUnlocked ? (
                <Unlock className="w-8 h-8 text-[#f2a54a]" />
              ) : (
                <Lock className="w-8 h-8 text-[#dc2626]" />
              )}
              <h2 className="text-3xl sm:text-4xl font-bold stone-text" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
                Estado Atual: {portalState}
              </h2>
            </div>
            <p className="text-sm text-[#c2b8d6]/85">
              {portalUnlocked
                ? 'O selamento foi rompido. Lore, Raças, Comunidade, Jornal, Perfis e Cadastro estão liberados publicamente.'
                : 'O site público exibe apenas O Portão da Verdade e Download. Todo o restante está protegido.'}
            </p>
            {lastUpdatedAt && (
              <p className="text-xs font-mono text-[#c2b8d6]/60 mt-2">
                Última alteração: {new Date(lastUpdatedAt).toLocaleString('pt-BR')}
              </p>
            )}
          </div>

          <div className="shrink-0 flex items-center gap-2 px-4 py-2 rounded-lg bg-black/60 border border-[#2b1f47] text-xs text-[#c8a45d]">
            <ShieldCheck className="w-4 h-4" />
            <span>{canManagePortal ? 'Permissão manage_portal_state ativa' : 'Somente leitura (requer manage_portal_state)'}</span>
          </div>
        </div>

        {errorMsg && <div className="mt-5 p-3 rounded bg-[#8c1d2b]/25 border border-[#dc2626] text-xs text-[#ff8fa0]">{errorMsg}</div>}
        {feedback && <div className="mt-5 p-3 rounded bg-[#85dc72]/15 border border-[#85dc72] text-xs text-[#85dc72]">{feedback}</div>}

        {/* Big Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-8">
          <button
            type="button"
            disabled={!canManagePortal || portalUnlocked || submitting}
            onClick={() => setConfirmAction('OPEN')}
            className="py-6 px-6 rounded-xl border-2 border-[#f2a54a] bg-gradient-to-r from-[#2c1d0c] via-[#4a2e0f] to-[#2c1d0c] text-[#f2a54a] hover:brightness-125 disabled:opacity-35 disabled:cursor-not-allowed font-bold tracking-[0.22em] text-base sm:text-lg uppercase shadow-[0_0_35px_rgba(242,165,74,0.25)] transition-all flex items-center justify-center gap-3"
            style={{ fontFamily: 'Cinzel Decorative, serif' }}
          >
            <Unlock className="w-6 h-6" />
            <span>ABRIR PORTÃO</span>
          </button>

          <button
            type="button"
            disabled={!canManagePortal || !portalUnlocked || submitting}
            onClick={() => setConfirmAction('CLOSE')}
            className="py-6 px-6 rounded-xl border-2 border-[#8c1d2b] bg-gradient-to-r from-[#1c080d] via-[#360d17] to-[#1c080d] text-[#ff8fa0] hover:brightness-125 disabled:opacity-35 disabled:cursor-not-allowed font-bold tracking-[0.22em] text-base sm:text-lg uppercase shadow-[0_0_35px_rgba(140,29,43,0.25)] transition-all flex items-center justify-center gap-3"
            style={{ fontFamily: 'Cinzel Decorative, serif' }}
          >
            <Lock className="w-6 h-6" />
            <span>FECHAR PORTÃO</span>
          </button>
        </div>
      </div>

      {/* Portal Event History */}
      <div className="p-6 rounded-2xl bg-[#130e22] border border-[#2b1f47]">
        <h3 className="text-sm font-bold uppercase tracking-wider text-[#f2a54a] mb-4 flex items-center gap-2" style={{ fontFamily: 'Cinzel, serif' }}>
          <History className="w-4 h-4" /> Histórico de Aberturas e Fechamentos
        </h3>

        {events.length === 0 ? (
          <p className="text-xs text-[#c2b8d6]/60 italic">Nenhum evento registrado até o momento.</p>
        ) : (
          <div className="space-y-2">
            {events.map((ev) => (
              <div key={ev.id} className="p-3 rounded-lg bg-[#08060f] border border-[#2b1f47]/60 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-0.5 rounded font-mono font-bold ${ev.action === 'OPEN' ? 'bg-[#f2a54a]/20 text-[#f2a54a]' : 'bg-[#8c1d2b]/30 text-[#ff8fa0]'}`}>
                    {ev.action === 'OPEN' ? 'ABERTO' : 'SELADO'}
                  </span>
                  <span className="text-[#efe6d2]">
                    Responsável: <strong>{ev.actor?.display_name || ev.actor?.username || 'Sistema'}</strong>
                  </span>
                </div>
                <span className="font-mono text-[#c2b8d6]/60">{new Date(ev.created_at).toLocaleString('pt-BR')}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {confirmAction && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#130e22] border border-[#c8a45d] rounded-2xl p-7 shadow-2xl text-center space-y-5">
            <AlertTriangle className={`w-12 h-12 mx-auto ${confirmAction === 'OPEN' ? 'text-[#f2a54a]' : 'text-[#dc2626]'}`} />
            <h3 className="text-xl font-bold stone-text" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
              {confirmAction === 'OPEN' ? 'Confirmar Abertura do Portão' : 'Confirmar Fechamento do Portão'}
            </h3>
            <p className="text-sm text-[#efe6d2]/90 leading-relaxed" style={{ fontFamily: 'Spectral, serif' }}>
              {confirmAction === 'OPEN'
                ? 'Você está prestes a romper o selamento de Candeia. Deseja realmente abrir o Portão da Verdade?'
                : 'Você está prestes a selar novamente o acesso ao universo de Candeia. Deseja continuar?'}
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="px-6 py-2.5 rounded-lg border border-[#2b1f47] text-xs text-[#c2b8d6] hover:text-white uppercase font-semibold"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirm}
                className={`px-6 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider ${
                  confirmAction === 'OPEN'
                    ? 'bg-[#f2a54a] text-[#08060f]'
                    : 'bg-[#8c1d2b] text-white'
                }`}
              >
                {submitting ? 'Processando...' : confirmAction === 'OPEN' ? 'Confirmar abertura' : 'Confirmar fechamento'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
