import { useState, useEffect } from 'react';
import { Save } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { usePortal } from '../../hooks/usePortal';
import { useAuth } from '../../hooks/useAuth';
import { sanitizePlainText } from '../../lib/security';

interface LeaderRow {
  race_slug: string;
  leader_name: string | null;
  description: string;
  known_history: string;
}

export function AdminLoreTab() {
  const { settings, refreshPortalState } = usePortal();
  const { user } = useAuth();

  const [siteName, setSiteName] = useState(settings?.site_name || 'Candeia RP');
  const [serverIp, setServerIp] = useState(settings?.server_ip || 'candeiasmp.enxada.io');
  const [mcVer, setMcVer] = useState(settings?.minecraft_version || '1.21.1');
  const [nfVer, setNfVer] = useState(settings?.neoforge_version || '21.1.265');
  const [discordUrl, setDiscordUrl] = useState(settings?.discord_url || '');
  const [leaders, setLeaders] = useState<LeaderRow[]>([]);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    const client = supabase;
    if (!client) return;
    let active = true;
    client.from('race_leaders').select('*').order('race_slug').then(({ data }) => {
      if (active && data) setLeaders(data as LeaderRow[]);
    });
    return () => { active = false; };
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !user) return;
    const { error } = await supabase
      .from('site_settings')
      .update({
        site_name: sanitizePlainText(siteName, 80),
        server_ip: sanitizePlainText(serverIp, 120),
        minecraft_version: sanitizePlainText(mcVer, 20),
        neoforge_version: sanitizePlainText(nfVer, 20),
        discord_url: sanitizePlainText(discordUrl, 240),
        updated_by: user.id,
        updated_at: new Date().toISOString(),
      })
      .eq('id', 1);

    if (error) { setFeedback(error.message); return; }

    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: 'SITE_SETTINGS_UPDATED',
      target_table: 'site_settings',
      target_id: '1',
    });

    setFeedback('Configurações gerais salvas!');
    await refreshPortalState();
  };

  const handleSaveLeader = async (leader: LeaderRow) => {
    if (!supabase || !user) return;
    await supabase
      .from('race_leaders')
      .update({
        leader_name: leader.leader_name ? sanitizePlainText(leader.leader_name, 80) : null,
        description: sanitizePlainText(leader.description, 1000),
        known_history: sanitizePlainText(leader.known_history, 2000),
        updated_at: new Date().toISOString(),
      })
      .eq('race_slug', leader.race_slug);

    setFeedback(`Registro do líder (${leader.race_slug}) salvo!`);
  };

  return (
    <div className="space-y-8">
      {feedback && <div className="p-3 rounded bg-[#85dc72]/15 border border-[#85dc72] text-xs text-[#85dc72]">{feedback}</div>}

      {/* CONFIGURAÇÕES GERAIS */}
      <form onSubmit={handleSaveSettings} className="p-6 rounded-2xl bg-[#130e22] border border-[#2b1f47] space-y-4">
        <h3 className="text-lg font-bold text-[#f2a54a]" style={{ fontFamily: 'Cinzel, serif' }}>
          Configurações Gerais do Servidor
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block text-[#c2b8d6] mb-1">Nome do Servidor</label>
            <input value={siteName} onChange={(e) => setSiteName(e.target.value)} className="w-full px-3 py-2 bg-[#08060f] border border-[#2b1f47] rounded text-[#efe6d2]" />
          </div>
          <div>
            <label className="block text-[#c2b8d6] mb-1">IP Oficial</label>
            <input value={serverIp} onChange={(e) => setServerIp(e.target.value)} className="w-full px-3 py-2 bg-[#08060f] border border-[#2b1f47] rounded text-[#efe6d2]" />
          </div>
          <div>
            <label className="block text-[#c2b8d6] mb-1">Versão Minecraft</label>
            <input value={mcVer} onChange={(e) => setMcVer(e.target.value)} className="w-full px-3 py-2 bg-[#08060f] border border-[#2b1f47] rounded text-[#efe6d2]" />
          </div>
          <div>
            <label className="block text-[#c2b8d6] mb-1">Versão NeoForge</label>
            <input value={nfVer} onChange={(e) => setNfVer(e.target.value)} className="w-full px-3 py-2 bg-[#08060f] border border-[#2b1f47] rounded text-[#efe6d2]" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[#c2b8d6] mb-1">URL do Discord</label>
            <input value={discordUrl} onChange={(e) => setDiscordUrl(e.target.value)} placeholder="https://discord.gg/..." className="w-full px-3 py-2 bg-[#08060f] border border-[#2b1f47] rounded text-[#efe6d2]" />
          </div>
        </div>
        <button type="submit" className="px-5 py-2.5 rounded bg-[#f2a54a] text-[#08060f] text-xs font-bold uppercase inline-flex items-center gap-1.5">
          <Save className="w-3.5 h-3.5" /> Salvar Configurações
        </button>
      </form>

      {/* GERENCIAMENTO DOS LÍDERES DAS 14 RAÇAS */}
      <div className="p-6 rounded-2xl bg-[#130e22] border border-[#2b1f47] space-y-4">
        <h3 className="text-lg font-bold text-[#c8a45d]" style={{ fontFamily: 'Cinzel, serif' }}>
          Líderes Raciais (14 Raças Configuradas)
        </h3>
        <p className="text-xs text-[#c2b8d6]/70">
          Defina o nome oficial do líder e detalhes de lore apenas quando estiverem definidos pela administração.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {leaders.map((leader, idx) => (
            <div key={leader.race_slug} className="p-4 rounded-xl bg-[#08060f] border border-[#2b1f47] space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-mono uppercase text-[#f2a54a] font-bold">{leader.race_slug}</span>
                <button
                  type="button"
                  onClick={() => handleSaveLeader(leader)}
                  className="px-2.5 py-1 rounded bg-[#2b1f47] hover:bg-[#f2a54a] hover:text-black text-[#efe6d2]"
                >
                  Salvar
                </button>
              </div>
              <input
                value={leader.leader_name || ''}
                placeholder="Nome oficial do líder (deixe vazio se sigiloso)"
                onChange={(e) => {
                  const copy = [...leaders];
                  copy[idx] = { ...leader, leader_name: e.target.value };
                  setLeaders(copy);
                }}
                className="w-full px-3 py-1.5 bg-[#130e22] border border-[#2b1f47] rounded text-[#efe6d2]"
              />
              <textarea
                rows={2}
                value={leader.known_history || ''}
                placeholder="História conhecida e lembranças..."
                onChange={(e) => {
                  const copy = [...leaders];
                  copy[idx] = { ...leader, known_history: e.target.value };
                  setLeaders(copy);
                }}
                className="w-full px-3 py-1.5 bg-[#130e22] border border-[#2b1f47] rounded text-[#efe6d2]"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
