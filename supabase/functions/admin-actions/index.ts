// ============================================================
// Edge Function Segura — Ações Administrativas Privilegiadas
// Executa no servidor Deno do Supabase utilizando SUPABASE_SERVICE_ROLE_KEY.
// Nunca expõe chaves secretas ao navegador.
// ============================================================

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const authHeader = req.headers.get('Authorization');

    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Token ausente.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const token = authHeader.replace('Bearer ', '');
    const { data: { user: actor }, error: userErr } = await adminClient.auth.getUser(token);

    if (userErr || !actor) {
      return new Response(JSON.stringify({ error: 'Sessão inválida.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: roleRow } = await adminClient
      .from('user_roles')
      .select('role_id')
      .eq('user_id', actor.id)
      .single();
    const actorRole = roleRow?.role_id || 'MEMBER';

    const { data: perms } = await adminClient
      .from('role_permissions')
      .select('permission_key')
      .eq('role_id', actorRole);
    const permSet = new Set((perms || []).map((p: { permission_key: string }) => p.permission_key));

    const body = await req.json();
    const { action, targetUserId, email, payload } = body;

    if (action === 'send_password_reset') {
      if (!permSet.has('manage_users')) {
        return new Response(JSON.stringify({ error: 'Permissão negada.' }), { status: 403, headers: corsHeaders });
      }
      const { error } = await adminClient.auth.resetPasswordForEmail(email);
      if (error) throw error;

      await adminClient.from('audit_logs').insert({
        actor_id: actor.id,
        action: 'ADMIN_PASSWORD_RESET_REQUESTED',
        target_table: 'profiles',
        target_id: targetUserId || '',
        details: { target_email: email },
      });

      return new Response(JSON.stringify({ ok: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (action === 'delete_user') {
      if (!permSet.has('manage_users') || !targetUserId) {
        return new Response(JSON.stringify({ error: 'Permissão negada.' }), { status: 403, headers: corsHeaders });
      }
      const { data: targetProfile } = await adminClient
        .from('profiles')
        .select('is_primary_superadmin, email, username')
        .eq('id', targetUserId)
        .single();

      if (targetProfile?.is_primary_superadmin) {
        return new Response(JSON.stringify({ error: 'O SUPERADMIN principal não pode ser excluído.' }), {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const { error: delErr } = await adminClient.auth.admin.deleteUser(targetUserId);
      if (delErr) throw delErr;

      await adminClient.from('audit_logs').insert({
        actor_id: actor.id,
        action: 'ADMIN_USER_DELETED',
        target_table: 'profiles',
        target_id: targetUserId,
        details: { username: targetProfile?.username, reason: payload?.reason || '' },
      });

      return new Response(JSON.stringify({ ok: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ error: 'Ação desconhecida.' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
