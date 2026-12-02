// ============================================================
// Script seguro e idempotente de inicialização do SUPERADMIN
// Uso (apenas em ambiente server-side seguro):
//   SUPABASE_URL=https://neifpbcwhvzgfbdyrrwt.supabase.co
//   SUPABASE_SERVICE_ROLE_KEY=...
//   ADMIN_INITIAL_PASSWORD=...
//   node scripts/seed-superadmin.mjs
//
// NUNCA inserir senhas ou service_role_key no código-fonte!
// ============================================================

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const ADMIN_PASSWORD = process.env.ADMIN_INITIAL_PASSWORD;
const ADMIN_EMAIL = 'candeia@admin.com';

if (!SUPABASE_URL || !SERVICE_ROLE_KEY || !ADMIN_PASSWORD) {
  console.error('Erro: Defina SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY e ADMIN_INITIAL_PASSWORD nas variáveis de ambiente.');
  process.exit(1);
}

if (ADMIN_PASSWORD.length < 12) {
  console.error('Erro: ADMIN_INITIAL_PASSWORD deve ter no mínimo 12 caracteres.');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function main() {
  console.log(`Verificando conta administrativa inicial (${ADMIN_EMAIL})...`);

  const { data: listData, error: listErr } = await supabase.auth.admin.listUsers();
  if (listErr) throw listErr;

  let adminUser = listData.users.find((u) => u.email?.toLowerCase() === ADMIN_EMAIL);

  if (!adminUser) {
    const { data: created, error: createErr } = await supabase.auth.admin.createUser({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      email_confirm: true,
      app_metadata: { created_by_seed: true },
      user_metadata: {
        username: 'candeia_admin',
        display_name: 'Guardião da Candeia',
      },
    });
    if (createErr) throw createErr;
    adminUser = created.user;
    console.log('Conta criada no Supabase Auth com sucesso:', adminUser.id);
  } else {
    console.log('Conta já existente encontrada:', adminUser.id);
  }

  // Garante perfil, obrigatoriedade de troca de senha no 1º acesso e marcação de SUPERADMIN principal
  const { error: profileErr } = await supabase.from('profiles').upsert({
    id: adminUser.id,
    username: 'candeia_admin',
    display_name: 'Guardião da Candeia',
    email: ADMIN_EMAIL,
    status: 'active',
    must_change_password: true,
    is_primary_superadmin: true,
  }, { onConflict: 'id' });
  if (profileErr) throw profileErr;

  const { error: roleErr } = await supabase.from('user_roles').upsert({
    user_id: adminUser.id,
    role_id: 'SUPERADMIN',
    assigned_by: adminUser.id,
  }, { onConflict: 'user_id' });
  if (roleErr) throw roleErr;

  // Garante existência da ficha vinculada
  await supabase.from('characters').upsert({
    user_id: adminUser.id,
    first_name: 'Guardião',
  }, { onConflict: 'user_id' });

  // Registra em auditoria
  await supabase.from('audit_logs').insert({
    actor_id: adminUser.id,
    action: 'INITIAL_SUPERADMIN_PROVISIONED',
    target_table: 'user_roles',
    target_id: adminUser.id,
    details: { email: ADMIN_EMAIL, role: 'SUPERADMIN', must_change_password: true },
  });

  console.log('SUPERADMIN inicial provisionado e auditado com sucesso.');
}

main().catch((err) => {
  console.error('Falha ao provisionar SUPERADMIN:', err.message || err);
  if (err?.status || err?.code) {
    console.error('Detalhes Auth/DB:', { status: err.status, code: err.code });
  }
  process.exit(1);
});
