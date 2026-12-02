import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Shield, Users, Newspaper, MessageSquare, Lock, BookOpen,
  BarChart3, KeyRound, ShieldAlert, LogOut, QrCode
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import { AdminPortalControl } from '../components/admin/AdminPortalControl';
import { AdminAccountsTab } from '../components/admin/AdminAccountsTab';
import { AdminCommunityTab } from '../components/admin/AdminCommunityTab';
import { AdminLoreTab } from '../components/admin/AdminLoreTab';

type AdminTab = 'dashboard' | 'portal' | 'accounts' | 'community' | 'lore' | 'security';

interface AdminPageProps {
  initialTab?: AdminTab;
}

interface DashboardStats {
  totalMembers: number;
  recentSignups: number;
  activeAccounts: number;
  adminsCount: number;
  modsCount: number;
  postsCount: number;
  newsCount: number;
  commentsCount: number;
  pendingReports: number;
  suspendedCount: number;
  activitySeries: number[];
}

export function AdminPage({ initialTab = 'dashboard' }: AdminPageProps) {
  const {
    user, profile, role, isStaff, loading, mustChangePassword,
    hasMfaEnabled, needsMfaVerification, hasPermission,
    signIn, signOut, updateOwnPassword, refreshProfile
  } = useAuth();

  const [tab, setTab] = useState<AdminTab>(initialTab);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Forced password change
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');

  // MFA / 2FA state
  const [qrSvg, setQrSvg] = useState('');
  const [mfaFactorId, setMfaFactorId] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [mfaMsg, setMfaMsg] = useState('');

  const [stats, setStats] = useState<DashboardStats>({
    totalMembers: 0,
    recentSignups: 0,
    activeAccounts: 0,
    adminsCount: 0,
    modsCount: 0,
    postsCount: 0,
    newsCount: 0,
    commentsCount: 0,
    pendingReports: 0,
    suspendedCount: 0,
    activitySeries: [0, 0, 0, 0, 0, 0, 0],
  });

  useEffect(() => {
    const client = supabase;
    if (!client || !isStaff) return;
    let active = true;
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

    Promise.all([
      client.from('profiles').select('*', { count: 'exact', head: true }),
      client.from('profiles').select('*', { count: 'exact', head: true }).gte('created_at', weekAgo),
      client.from('profiles').select('*', { count: 'exact', head: true }).eq('status', 'active'),
      client.from('profiles').select('*', { count: 'exact', head: true }).neq('status', 'active'),
      client.from('user_roles').select('*', { count: 'exact', head: true }).in('role_id', ['SUPERADMIN', 'ADMIN']),
      client.from('user_roles').select('*', { count: 'exact', head: true }).eq('role_id', 'MODERATOR'),
      client.from('posts').select('*', { count: 'exact', head: true }),
      client.from('news').select('*', { count: 'exact', head: true }).eq('status', 'publicado'),
      client.from('comments').select('*', { count: 'exact', head: true }),
      client.from('reports').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
      client.from('posts').select('created_at').gte('created_at', weekAgo),
    ]).then(([
      { count: totalMembers },
      { count: recentSignups },
      { count: activeAccounts },
      { count: suspendedCount },
      { count: adminsCount },
      { count: modsCount },
      { count: postsCount },
      { count: newsCount },
      { count: commentsCount },
      { count: pendingReports },
      { data: recentPosts },
    ]) => {
      if (!active) return;
      const bins = [0, 0, 0, 0, 0, 0, 0];
      ((recentPosts as Array<{ created_at: string }> | null) || []).forEach((p) => {
        const daysAgo = Math.min(6, Math.max(0, Math.floor((Date.now() - new Date(p.created_at).getTime()) / (24 * 60 * 60 * 1000))));
        bins[6 - daysAgo] += 1;
      });

      setStats({
        totalMembers: totalMembers || 0,
        recentSignups: recentSignups || 0,
        activeAccounts: activeAccounts || 0,
        suspendedCount: suspendedCount || 0,
        adminsCount: adminsCount || 0,
        modsCount: modsCount || 0,
        postsCount: postsCount || 0,
        newsCount: newsCount || 0,
        commentsCount: commentsCount || 0,
        pendingReports: pendingReports || 0,
        activitySeries: bins,
      });
    });
    return () => { active = false; };
  }, [isStaff]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    const res = await signIn(email, password);
    setAuthLoading(false);
    if (!res.ok) setAuthError(res.error || 'Falha na autenticação.');
  };

  const handleForceChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (newPwd !== confirmPwd) {
      setAuthError('As senhas não coincidem.');
      return;
    }
    const res = await updateOwnPassword(newPwd);
    if (!res.ok) setAuthError(res.error || 'Erro ao atualizar senha.');
  };

  const handleEnrollMfa = async () => {
    if (!supabase) return;
    setMfaMsg('');
    const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Candeia Admin 2FA' });
    if (error) { setMfaMsg(error.message); return; }
    setMfaFactorId(data.id);
    setQrSvg(data.totp.qr_code);
  };

  const handleVerifyMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setMfaMsg('');
    let factorId = mfaFactorId;
    if (!factorId) {
      const { data: list } = await supabase.auth.mfa.listFactors();
      factorId = list?.totp?.[0]?.id || '';
    }
    if (!factorId) { setMfaMsg('Nenhum fator TOTP encontrado.'); return; }

    const { data: challenge, error: chErr } = await supabase.auth.mfa.challenge({ factorId });
    if (chErr) { setMfaMsg(chErr.message); return; }

    const { error: verErr } = await supabase.auth.mfa.verify({
      factorId,
      challengeId: challenge.id,
      code: totpCode.trim(),
    });
    if (verErr) { setMfaMsg(verErr.message); return; }

    setQrSvg('');
    setTotpCode('');
    setMfaMsg('Autenticação de dois fatores (2FA) verificada!');
    await refreshProfile();
  };

  if (loading) {
    return <div className="min-h-screen pt-32 text-center text-[#c2b8d6]">Verificando credenciais...</div>;
  }

  // 1) Não autenticado: Login isolado e protegido (sem expor informações internas)
  if (!user) {
    return (
      <div className="min-h-screen pt-28 pb-16 px-4 flex items-center justify-center bg-[#040308]">
        <div className="w-full max-w-md bg-[#110c1c] border border-[#2b1f47] rounded-2xl p-8 shadow-2xl">
          <div className="text-center mb-6">
            <Shield className="w-10 h-10 text-[#c8a45d] mx-auto mb-3" />
            <h1 className="text-2xl font-bold stone-text" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
              Acesso Restrito
            </h1>
            <p className="text-xs text-[#c2b8d6]/70 mt-1">
              Autenticação administrativa de Candeia SMP
            </p>
          </div>

          {!isSupabaseConfigured && (
            <div className="mb-4 p-3 rounded bg-[#8c1d2b]/20 border border-[#f2a54a]/40 text-xs text-[#efe6d2]">
              Configure <code>VITE_SUPABASE_ANON_KEY</code> no ambiente para conectar ao Supabase Auth.
            </div>
          )}

          {authError && (
            <div className="mb-4 p-3 rounded bg-[#8c1d2b]/25 border border-[#dc2626] text-xs text-[#ff8fa0]">
              {authError}
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="E-mail administrativo"
              className="w-full px-4 py-2.5 bg-[#08060f] border border-[#2b1f47] rounded-lg text-sm text-[#efe6d2]"
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Senha"
              className="w-full px-4 py-2.5 bg-[#08060f] border border-[#2b1f47] rounded-lg text-sm text-[#efe6d2]"
            />
            <button
              type="submit"
              disabled={authLoading || !isSupabaseConfigured}
              className="w-full py-3 rounded-lg bg-gradient-to-r from-[#c8a45d] to-[#9b7638] text-black font-bold text-xs uppercase tracking-wider disabled:opacity-40"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              {authLoading ? 'Verificando...' : 'Acessar Painel'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // 2) Acesso negado para contas comuns (MEMBER)
  if (!isStaff) {
    return (
      <div className="min-h-screen pt-32 px-4 text-center">
        <ShieldAlert className="w-14 h-14 text-[#dc2626] mx-auto mb-4" />
        <h1 className="text-3xl font-bold text-[#ff8fa0] mb-3" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
          Acesso Negado
        </h1>
        <p className="text-sm text-[#c2b8d6] max-w-md mx-auto mb-6">
          Sua conta ({role}) não possui autorização administrativa para acessar esta área.
        </p>
        <button onClick={() => signOut()} className="px-5 py-2 rounded border border-[#2b1f47] text-xs text-[#c2b8d6]">
          Encerrar sessão
        </button>
      </div>
    );
  }

  // 3) Troca obrigatória de senha no primeiro acesso do SUPERADMIN
  if (mustChangePassword) {
    return (
      <div className="min-h-screen pt-28 pb-16 px-4 flex items-center justify-center bg-[#040308]">
        <div className="w-full max-w-md bg-[#130e22] border border-[#f2a54a] rounded-2xl p-8 space-y-4">
          <KeyRound className="w-10 h-10 text-[#f2a54a] mx-auto" />
          <h1 className="text-2xl font-bold stone-text text-center" style={{ fontFamily: 'Cinzel, serif' }}>
            Altere sua Senha Inicial
          </h1>
          <p className="text-xs text-[#c2b8d6]/85 text-center">
            Por segurança obrigatória, redefina a senha inicial da conta administrativa antes de acessar o painel.
          </p>
          {authError && <div className="p-3 rounded bg-[#8c1d2b]/25 border border-[#dc2626] text-xs text-[#ff8fa0]">{authError}</div>}
          <form onSubmit={handleForceChangePassword} className="space-y-3">
            <input type="password" required value={newPwd} onChange={(e) => setNewPwd(e.target.value)} placeholder="Nova senha forte (mín. 12 caracteres)" className="w-full px-3.5 py-2.5 bg-[#08060f] border border-[#2b1f47] rounded text-sm text-[#efe6d2]" />
            <input type="password" required value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)} placeholder="Confirmar nova senha" className="w-full px-3.5 py-2.5 bg-[#08060f] border border-[#2b1f47] rounded text-sm text-[#efe6d2]" />
            <button type="submit" className="w-full py-3 rounded bg-[#f2a54a] text-[#08060f] font-bold text-xs uppercase">Salvar Nova Senha</button>
          </form>
        </div>
      </div>
    );
  }

  // 4) Desafio 2FA se já habilitado
  if (needsMfaVerification) {
    return (
      <div className="min-h-screen pt-28 pb-16 px-4 flex items-center justify-center bg-[#040308]">
        <div className="w-full max-w-md bg-[#130e22] border border-[#8b3df0] rounded-2xl p-8 space-y-4 text-center">
          <QrCode className="w-10 h-10 text-[#b57bff] mx-auto" />
          <h1 className="text-2xl font-bold stone-text" style={{ fontFamily: 'Cinzel, serif' }}>
            Verificação 2FA
          </h1>
          <p className="text-xs text-[#c2b8d6]/80">Digite o código de 6 dígitos do seu aplicativo autenticador.</p>
          {mfaMsg && <div className="p-2 rounded bg-[#8c1d2b]/20 text-xs text-[#ff8fa0]">{mfaMsg}</div>}
          <form onSubmit={handleVerifyMfa} className="space-y-3">
            <input
              type="text"
              required
              maxLength={6}
              value={totpCode}
              onChange={(e) => setTotpCode(e.target.value)}
              placeholder="000000"
              className="w-full px-4 py-3 text-center font-mono text-xl tracking-[0.5em] bg-[#08060f] border border-[#2b1f47] rounded text-[#efe6d2]"
            />
            <button type="submit" className="w-full py-3 rounded bg-[#8b3df0] text-white font-bold text-xs uppercase">Validar Código</button>
          </form>
        </div>
      </div>
    );
  }

  const maxActivity = Math.max(1, ...stats.activitySeries);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen pt-24 pb-20 px-4 bg-[#07050c]">
      <div className="max-w-7xl mx-auto">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-8 border-b border-[#2b1f47]">
          <div>
            <span className="text-xs font-mono uppercase tracking-[0.3em] text-[#c8a45d]">
              Painel Administrativo · {role}
            </span>
            <h1 className="text-3xl font-bold stone-text mt-1" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
              Câmara de Comando de Candeia
            </h1>
            <p className="text-xs text-[#c2b8d6]/70">
              Conectado como <strong>{profile?.display_name || user.email}</strong>
            </p>
          </div>
          <button
            onClick={() => signOut()}
            className="self-start sm:self-auto px-4 py-2 rounded-lg border border-[#2b1f47] hover:border-[#dc2626] text-xs text-[#c2b8d6] hover:text-[#ff8fa0] flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" /> Sair do Painel
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          <button onClick={() => setTab('dashboard')} className={`px-4 py-2 rounded-lg text-xs font-bold uppercase flex items-center gap-2 ${tab === 'dashboard' ? 'bg-[#f2a54a] text-[#08060f]' : 'bg-[#130e22] text-[#c2b8d6] border border-[#2b1f47]'}`}>
            <BarChart3 className="w-4 h-4" /> Dashboard
          </button>
          <button onClick={() => setTab('portal')} className={`px-4 py-2 rounded-lg text-xs font-bold uppercase flex items-center gap-2 ${tab === 'portal' ? 'bg-[#f2a54a] text-[#08060f]' : 'bg-[#130e22] text-[#c2b8d6] border border-[#2b1f47]'}`}>
            <Lock className="w-4 h-4" /> Controle do Portão
          </button>
          {hasPermission('manage_users') && (
            <button onClick={() => setTab('accounts')} className={`px-4 py-2 rounded-lg text-xs font-bold uppercase flex items-center gap-2 ${tab === 'accounts' ? 'bg-[#f2a54a] text-[#08060f]' : 'bg-[#130e22] text-[#c2b8d6] border border-[#2b1f47]'}`}>
              <Users className="w-4 h-4" /> Contas
            </button>
          )}
          {(hasPermission('moderate_content') || hasPermission('manage_reports') || hasPermission('publish_news')) && (
            <button onClick={() => setTab('community')} className={`px-4 py-2 rounded-lg text-xs font-bold uppercase flex items-center gap-2 ${tab === 'community' ? 'bg-[#f2a54a] text-[#08060f]' : 'bg-[#130e22] text-[#c2b8d6] border border-[#2b1f47]'}`}>
              <MessageSquare className="w-4 h-4" /> Comunidade &amp; Jornal
            </button>
          )}
          {hasPermission('edit_lore') && (
            <button onClick={() => setTab('lore')} className={`px-4 py-2 rounded-lg text-xs font-bold uppercase flex items-center gap-2 ${tab === 'lore' ? 'bg-[#f2a54a] text-[#08060f]' : 'bg-[#130e22] text-[#c2b8d6] border border-[#2b1f47]'}`}>
              <BookOpen className="w-4 h-4" /> Lore &amp; Config
            </button>
          )}
          <button onClick={() => setTab('security')} className={`px-4 py-2 rounded-lg text-xs font-bold uppercase flex items-center gap-2 ${tab === 'security' ? 'bg-[#f2a54a] text-[#08060f]' : 'bg-[#130e22] text-[#c2b8d6] border border-[#2b1f47]'}`}>
            <Shield className="w-4 h-4" /> 2FA ({hasMfaEnabled ? 'Ativo' : 'Pendente'})
          </button>
        </div>

        {/* TAB CONTENT */}
        {tab === 'dashboard' && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {[
                { label: 'Total de Membros', val: stats.totalMembers, color: '#efe6d2' },
                { label: 'Novos Cadastros (7d)', val: stats.recentSignups, color: '#85dc72' },
                { label: 'Contas Ativas', val: stats.activeAccounts, color: '#5fcde6' },
                { label: 'Administradores', val: stats.adminsCount, color: '#f2a54a' },
                { label: 'Moderadores', val: stats.modsCount, color: '#b57bff' },
                { label: 'Publicações', val: stats.postsCount, color: '#efe6d2' },
                { label: 'Notícias Publicadas', val: stats.newsCount, color: '#c8a45d' },
                { label: 'Comentários', val: stats.commentsCount, color: '#c2b8d6' },
                { label: 'Denúncias Pendentes', val: stats.pendingReports, color: '#ff8fa0' },
                { label: 'Contas Suspensas/Ban', val: stats.suspendedCount, color: '#dc2626' },
              ].map((kpi) => (
                <div key={kpi.label} className="p-4 rounded-xl bg-[#130e22] border border-[#2b1f47]">
                  <span className="text-[11px] uppercase tracking-wider text-[#c2b8d6]/65 block mb-1">{kpi.label}</span>
                  <span className="text-2xl font-bold font-mono" style={{ color: kpi.color }}>{kpi.val}</span>
                </div>
              ))}
            </div>

            {/* Growth / Activity SVG Chart */}
            <div className="p-6 rounded-2xl bg-[#130e22] border border-[#2b1f47]">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#f2a54a] mb-4 flex items-center gap-2" style={{ fontFamily: 'Cinzel, serif' }}>
                <Newspaper className="w-4 h-4" /> Atividade da Comunidade (Últimos 7 Dias)
              </h3>
              <div className="flex items-end gap-3 h-40 pt-4">
                {stats.activitySeries.map((val, idx) => (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                    <div className="w-full bg-[#08060f] rounded-t h-28 flex items-end overflow-hidden border border-[#2b1f47]/50">
                      <div
                        className="w-full bg-gradient-to-t from-[#8b3df0] to-[#f2a54a] transition-all"
                        style={{ height: `${Math.max(8, (val / maxActivity) * 100)}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-mono text-[#c2b8d6]/60">D-{6 - idx} ({val})</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'portal' && <AdminPortalControl />}
        {tab === 'accounts' && <AdminAccountsTab />}
        {tab === 'community' && <AdminCommunityTab />}
        {tab === 'lore' && <AdminLoreTab />}

        {tab === 'security' && (
          <div className="p-7 rounded-2xl bg-[#130e22] border border-[#2b1f47] max-w-xl space-y-4">
            <h2 className="text-xl font-bold stone-text" style={{ fontFamily: 'Cinzel, serif' }}>
              Autenticação em Dois Fatores (2FA / TOTP)
            </h2>
            <p className="text-xs text-[#c2b8d6]/85 leading-relaxed">
              Contas administrativas devem habilitar TOTP (Google Authenticator, Authy ou Bitwarden) para proteção extra do Portão da Verdade e dos dados.
            </p>
            {mfaMsg && <div className="p-3 rounded bg-[#08060f] border border-[#c8a45d]/50 text-xs text-[#f2a54a]">{mfaMsg}</div>}

            {!hasMfaEnabled && !qrSvg && (
              <button onClick={handleEnrollMfa} className="px-5 py-2.5 rounded bg-[#f2a54a] text-[#08060f] text-xs font-bold uppercase">
                Gerar QR Code 2FA
              </button>
            )}

            {qrSvg && (
              <form onSubmit={handleVerifyMfa} className="space-y-4">
                <div className="w-48 h-48 bg-white p-2 rounded-lg mx-auto" dangerouslySetInnerHTML={{ __html: qrSvg }} />
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value)}
                  placeholder="Digite o código de 6 dígitos"
                  className="w-full px-3 py-2 text-center font-mono bg-[#08060f] border border-[#2b1f47] rounded text-sm text-[#efe6d2]"
                />
                <button type="submit" className="w-full py-2.5 rounded bg-[#8b3df0] text-white text-xs font-bold uppercase">
                  Confirmar Ativação 2FA
                </button>
              </form>
            )}

            {hasMfaEnabled && (
              <div className="p-3 rounded bg-[#85dc72]/15 border border-[#85dc72]/40 text-xs text-[#85dc72]">
                ✓ Autenticação de dois fatores ativa nesta conta administrativa.
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
