import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Shield, KeyRound, Ban, CheckCircle, Trash2, Edit3 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import type { ProfileRecord, RoleId, AuditLogRecord } from '../../types/platform';

const ROLES: RoleId[] = ['SUPERADMIN', 'ADMIN', 'MODERATOR', 'EDITOR', 'MEMBER'];

export function AdminAccountsTab() {
  const { user, isSuperAdmin, hasPermission } = useAuth();
  const canManageUsers = hasPermission('manage_users');
  const canPromote = hasPermission('promote_admins');

  const [users, setUsers] = useState<ProfileRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loadAccounts = useCallback(async () => {
    if (!supabase) return;
    const [{ data: profiles }, { data: roleRows }, { data: logs }] = await Promise.all([
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('user_roles').select('user_id, role_id'),
      hasPermission('view_audit_logs')
        ? supabase.from('audit_logs').select('*, actor:profiles!audit_logs_actor_id_fkey(username, display_name)').order('created_at', { ascending: false }).limit(25)
        : Promise.resolve({ data: [] }),
    ]);

    const roleMap = new Map<string, RoleId>(
      ((roleRows as Array<{ user_id: string; role_id: RoleId }> | null) || []).map((r) => [r.user_id, r.role_id])
    );

    setUsers(
      ((profiles as ProfileRecord[]) || []).map((p) => ({
        ...p,
        role_id: roleMap.get(p.id) || 'MEMBER',
      }))
    );
    setAuditLogs((logs as unknown as AuditLogRecord[]) || []);
  }, [hasPermission]);

  useEffect(() => {
    const client = supabase;
    if (!client) return;
    let active = true;
    const canViewAudit = hasPermission('view_audit_logs');
    Promise.all([
      client.from('profiles').select('*').order('created_at', { ascending: false }),
      client.from('user_roles').select('user_id, role_id'),
      canViewAudit
        ? client.from('audit_logs').select('*, actor:profiles!audit_logs_actor_id_fkey(username, display_name)').order('created_at', { ascending: false }).limit(25)
        : Promise.resolve({ data: [] }),
    ]).then(([{ data: profiles }, { data: roleRows }, { data: logs }]) => {
      if (!active) return;
      const roleMap = new Map<string, RoleId>(
        ((roleRows as Array<{ user_id: string; role_id: RoleId }> | null) || []).map((r) => [r.user_id, r.role_id])
      );
      setUsers(
        ((profiles as ProfileRecord[]) || []).map((p) => ({
          ...p,
          role_id: roleMap.get(p.id) || 'MEMBER',
        }))
      );
      setAuditLogs((logs as unknown as AuditLogRecord[]) || []);
    });
    return () => { active = false; };
  }, [hasPermission]);

  const handleChangeRole = async (target: ProfileRecord, nextRole: RoleId) => {
    if (!supabase || !user || !canPromote) return;
    setErrorMsg('');
    setFeedback('');

    if (target.is_primary_superadmin) {
      setErrorMsg('O SUPERADMIN principal não pode ter seu cargo alterado.');
      return;
    }
    if (nextRole === 'SUPERADMIN' && !isSuperAdmin) {
      setErrorMsg('Apenas o SUPERADMIN pode atribuir o cargo SUPERADMIN.');
      return;
    }

    const { error } = await supabase
      .from('user_roles')
      .update({ role_id: nextRole, assigned_by: user.id, updated_at: new Date().toISOString() })
      .eq('user_id', target.id);

    if (error) { setErrorMsg(error.message); return; }

    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: 'ROLE_UPDATED',
      target_table: 'user_roles',
      target_id: target.id,
      details: { username: target.username, previous_role: target.role_id, next_role: nextRole },
    });

    setFeedback(`Cargo de @${target.username} atualizado para ${nextRole}.`);
    await loadAccounts();
  };

  const handleChangeStatus = async (target: ProfileRecord, nextStatus: 'active' | 'suspended' | 'banned') => {
    if (!supabase || !user || !canManageUsers) return;
    if (target.is_primary_superadmin) {
      setErrorMsg('O SUPERADMIN principal não pode ser suspenso ou banido.');
      return;
    }

    const { error } = await supabase.from('profiles').update({ status: nextStatus }).eq('id', target.id);
    if (error) { setErrorMsg(error.message); return; }

    await supabase.from('moderation_actions').insert({
      moderator_id: user.id,
      target_user_id: target.id,
      action_type: `STATUS_${nextStatus.toUpperCase()}`,
      reason: 'Ação via painel CONTAS',
    });

    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: `USER_${nextStatus.toUpperCase()}`,
      target_table: 'profiles',
      target_id: target.id,
      details: { username: target.username },
    });

    setFeedback(`Status de @${target.username} alterado para ${nextStatus}.`);
    await loadAccounts();
  };

  const handleRequestPasswordReset = async (target: ProfileRecord) => {
    if (!supabase) return;
    setErrorMsg('');
    setFeedback('');
    const { data, error } = await supabase.functions.invoke('admin-actions', {
      body: { action: 'send_password_reset', targetUserId: target.id, email: target.email },
    });
    if (error || (data as { error?: string } | null)?.error) {
      setErrorMsg(error?.message || (data as { error?: string })?.error || 'Erro ao solicitar redefinição.');
      return;
    }
    setFeedback(`E-mail de redefinição de senha enviado para ${target.email}.`);
  };

  const handleDeleteUser = async (target: ProfileRecord) => {
    if (!supabase || target.is_primary_superadmin) return;
    if (!window.confirm(`Confirmar exclusão permanente da conta @${target.username}? Esta ação é registrada em auditoria.`)) return;
    const { data, error } = await supabase.functions.invoke('admin-actions', {
      body: { action: 'delete_user', targetUserId: target.id, payload: { reason: 'Exclusão controlada pelo painel' } },
    });
    if (error || (data as { error?: string } | null)?.error) {
      setErrorMsg(error?.message || (data as { error?: string })?.error || 'Erro ao excluir conta.');
      return;
    }
    setFeedback(`Conta @${target.username} removida.`);
    await loadAccounts();
  };

  const filtered = users.filter((u) => {
    const q = query.toLowerCase();
    const matchQ =
      !q ||
      u.username.toLowerCase().includes(q) ||
      u.display_name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.public_id.toLowerCase().includes(q);
    const matchRole = roleFilter === 'ALL' || u.role_id === roleFilter;
    const matchStatus = statusFilter === 'ALL' || u.status === statusFilter;
    return matchQ && matchRole && matchStatus;
  });

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold stone-text mb-1" style={{ fontFamily: 'Cinzel, serif' }}>
          CONTAS &amp; PERMISSÕES
        </h2>
        <p className="text-xs text-[#c2b8d6]/70">
          Gerencie jogadores, fichas de personagens, cargos administrativos e auditoria. Senhas nunca são exibidas.
        </p>
      </div>

      {errorMsg && <div className="p-3 rounded bg-[#8c1d2b]/25 border border-[#dc2626] text-xs text-[#ff8fa0]">{errorMsg}</div>}
      {feedback && <div className="p-3 rounded bg-[#85dc72]/15 border border-[#85dc72] text-xs text-[#85dc72]">{feedback}</div>}

      {/* Search & Filters */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_180px_160px] gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#c2b8d6]/50 absolute left-3 top-2.5" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nome, e-mail, @usuario ou ID (CND-...)..."
            className="w-full pl-9 pr-3 py-2 bg-[#08060f] border border-[#2b1f47] rounded-lg text-xs text-[#efe6d2]"
          />
        </div>
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="px-3 py-2 bg-[#08060f] border border-[#2b1f47] rounded-lg text-xs text-[#efe6d2]">
          <option value="ALL">Todos os cargos</option>
          {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 bg-[#08060f] border border-[#2b1f47] rounded-lg text-xs text-[#efe6d2]">
          <option value="ALL">Todos os status</option>
          <option value="active">Ativo</option>
          <option value="suspended">Suspenso</option>
          <option value="banned">Banido</option>
        </select>
      </div>

      {/* Users Table */}
      <div className="overflow-x-auto rounded-xl border border-[#2b1f47] bg-[#130e22]">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#08060f] text-[#c8a45d] uppercase font-mono">
            <tr>
              <th className="p-3">Usuário</th>
              <th className="p-3">ID / E-mail</th>
              <th className="p-3">Cargo</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2b1f47]/50">
            {filtered.map((u) => (
              <tr key={u.id} className="hover:bg-[#1a132c]/60">
                <td className="p-3">
                  <p className="font-bold text-[#efe6d2]">{u.display_name}</p>
                  <p className="text-[11px] text-[#c2b8d6]/60 font-mono">@{u.username}</p>
                </td>
                <td className="p-3 font-mono text-[11px] text-[#c2b8d6]/80">
                  <p>{u.public_id}</p>
                  <p>{u.email}</p>
                </td>
                <td className="p-3">
                  {canPromote && !u.is_primary_superadmin ? (
                    <select
                      value={u.role_id || 'MEMBER'}
                      onChange={(e) => handleChangeRole(u, e.target.value as RoleId)}
                      className="px-2 py-1 rounded bg-[#08060f] border border-[#2b1f47] text-xs text-[#f2a54a]"
                    >
                      {ROLES.filter((r) => r !== 'SUPERADMIN' || isSuperAdmin).map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#08060f] border border-[#2b1f47] text-[#c8a45d] font-mono">
                      <Shield className="w-3 h-3" /> {u.role_id}
                    </span>
                  )}
                </td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded font-mono text-[10px] uppercase ${
                    u.status === 'active' ? 'bg-[#85dc72]/15 text-[#85dc72]' : u.status === 'suspended' ? 'bg-[#f2a54a]/15 text-[#f2a54a]' : 'bg-[#8c1d2b]/30 text-[#ff8fa0]'
                  }`}>
                    {u.status}
                  </span>
                </td>
                <td className="p-3">
                  <div className="flex justify-end items-center gap-1.5">
                    <Link to={`/perfil/${u.username}`} className="p-1.5 rounded bg-[#08060f] border border-[#2b1f47] hover:border-[#f2a54a] text-[#c2b8d6]" title="Abrir perfil / Editar ficha">
                      <Edit3 className="w-3.5 h-3.5" />
                    </Link>
                    {canManageUsers && (
                      <>
                        <button onClick={() => handleRequestPasswordReset(u)} className="p-1.5 rounded bg-[#08060f] border border-[#2b1f47] hover:border-[#b57bff] text-[#b57bff]" title="Enviar redefinição de senha">
                          <KeyRound className="w-3.5 h-3.5" />
                        </button>
                        {!u.is_primary_superadmin && (
                          <>
                            {u.status !== 'active' ? (
                              <button onClick={() => handleChangeStatus(u, 'active')} className="p-1.5 rounded bg-[#08060f] border border-[#2b1f47] text-[#85dc72]" title="Reativar conta">
                                <CheckCircle className="w-3.5 h-3.5" />
                              </button>
                            ) : (
                              <button onClick={() => handleChangeStatus(u, 'suspended')} className="p-1.5 rounded bg-[#08060f] border border-[#2b1f47] text-[#f2a54a]" title="Suspender conta">
                                <Ban className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button onClick={() => handleDeleteUser(u)} className="p-1.5 rounded bg-[#08060f] border border-[#2b1f47] text-[#dc2626]" title="Excluir conta">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Audit Logs */}
      {hasPermission('view_audit_logs') && (
        <div className="p-6 rounded-2xl bg-[#130e22] border border-[#2b1f47]">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#f2a54a] mb-4" style={{ fontFamily: 'Cinzel, serif' }}>
            Registros de Auditoria Recentes
          </h3>
          <div className="space-y-2 max-h-72 overflow-y-auto text-xs">
            {auditLogs.map((log) => (
              <div key={log.id} className="p-2.5 rounded bg-[#08060f] border border-[#2b1f47]/50 flex flex-wrap justify-between gap-2">
                <div>
                  <span className="font-mono text-[#b57bff] mr-2">[{log.action}]</span>
                  <span className="text-[#efe6d2]">{log.actor?.username || 'Sistema'}</span>
                  <span className="text-[#c2b8d6]/60 ml-2">→ {log.target_table} ({log.target_id.slice(0, 8)})</span>
                </div>
                <span className="font-mono text-[#c2b8d6]/50">{new Date(log.created_at).toLocaleString('pt-BR')}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
