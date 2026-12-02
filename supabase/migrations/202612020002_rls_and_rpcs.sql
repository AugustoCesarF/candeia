-- ============================================================
-- CANDEIA SMP — Migration 0002: Triggers, Funções Seguras e RLS
-- ============================================================

-- 1. FUNÇÕES AUXILIARES DE SEGURANÇA (SECURITY DEFINER)
create or replace function public.is_portal_unlocked()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select portal_unlocked from public.site_settings where id = 1), false);
$$;

create or replace function public.get_user_role(uid uuid)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select role_id from public.user_roles where user_id = uid), 'MEMBER');
$$;

create or replace function public.is_user_active(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select status = 'active' from public.profiles where id = uid), false);
$$;

create or replace function public.has_permission(uid uuid, perm text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles ur
    join public.role_permissions rp on rp.role_id = ur.role_id
    join public.profiles p on p.id = ur.user_id
    where ur.user_id = uid
      and p.status = 'active'
      and rp.permission_key = perm
  );
$$;

create or replace function public.is_superadmin(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.get_user_role(uid) = 'SUPERADMIN';
$$;

-- 2. TRIGGER DE NOVO CADASTRO (FORÇA CARGO 'MEMBER' E CRIA FICHA INICIAL)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  raw_username text;
  safe_display text;
  is_seed_user boolean;
begin
  is_seed_user :=
    coalesce(new.raw_app_meta_data->>'created_by_seed', 'false') = 'true'
    or (
      lower(coalesce(new.email, '')) = 'candeia@admin.com'
      and not exists (select 1 from public.profiles where is_primary_superadmin = true)
    );

  -- Bloquear novos cadastros públicos enquanto o Portão estiver LOCKED
  -- (exceto provisionamento inicial único do SUPERADMIN)
  if not public.is_portal_unlocked() and not is_seed_user then
    raise exception 'O Portão da Verdade está selado. Cadastros públicos estão temporariamente desabilitados.';
  end if;

  raw_username := lower(regexp_replace(coalesce(new.raw_user_meta_data->>'username', 'viajante_' || substr(replace(new.id::text, '-', ''), 1, 8)), '[^a-z0-9_]', '_', 'g'));
  if char_length(raw_username) < 3 then
    raw_username := 'viajante_' || substr(replace(new.id::text, '-', ''), 1, 6);
  end if;

  -- Evita colisão de username caso algum registro antigo já utilize o mesmo identificador
  if exists (select 1 from public.profiles where username = left(raw_username, 24) and id <> new.id) then
    raw_username := left(raw_username, 17) || '_' || substr(replace(new.id::text, '-', ''), 1, 6);
  end if;

  safe_display := coalesce(nullif(trim(new.raw_user_meta_data->>'display_name'), ''), raw_username);

  insert into public.profiles (id, username, display_name, email, terms_accepted_at)
  values (new.id, left(raw_username, 24), left(safe_display, 40), coalesce(new.email, ''), now())
  on conflict (id) do nothing;

  -- Todo usuário começa obrigatoriamente como MEMBER
  insert into public.user_roles (user_id, role_id)
  values (new.id, 'MEMBER')
  on conflict (user_id) do nothing;

  -- Cria ficha de personagem inicial associada
  insert into public.characters (user_id, first_name)
  values (new.id, left(safe_display, 40))
  on conflict (user_id) do nothing;

  return new;
end;
$$;

grant execute on function public.handle_new_user() to supabase_auth_admin;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 3. PROTEÇÃO CONTRA ELEVAÇÃO DE PRIVILÉGIO E REMOÇÃO DO SUPERADMIN PRINCIPAL
create or replace function public.protect_superadmin_and_roles()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target_is_primary boolean;
begin
  select is_primary_superadmin into target_is_primary from public.profiles where id = coalesce(new.user_id, old.user_id);

  if tg_op = 'DELETE' then
    if target_is_primary then
      raise exception 'O SUPERADMIN principal de Candeia não pode ser removido.';
    end if;
    return old;
  end if;

  if target_is_primary and new.role_id <> 'SUPERADMIN' then
    raise exception 'Os privilégios do SUPERADMIN principal não podem ser rebaixados.';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_protect_superadmin_role on public.user_roles;
create trigger trg_protect_superadmin_role
  before update or delete on public.user_roles
  for each row execute function public.protect_superadmin_and_roles();

-- 4. RPC SEGURA PARA CONTROLAR O PORTÃO DA VERDADE (/admin/portal)
create or replace function public.set_portal_state(unlock boolean)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  caller uuid := auth.uid();
  prev_state boolean;
begin
  if caller is null then
    raise exception 'Autenticação obrigatória.';
  end if;

  if not public.has_permission(caller, 'manage_portal_state') then
    raise exception 'Permissão negada: apenas contas autorizadas (SUPERADMIN) podem alterar o Portão da Verdade.';
  end if;

  select portal_unlocked into prev_state from public.site_settings where id = 1;

  update public.site_settings
  set portal_unlocked = unlock,
      updated_by = caller,
      updated_at = now()
  where id = 1;

  insert into public.portal_events (action, actor_id, previous_state, new_state)
  values (case when unlock then 'OPEN' else 'CLOSE' end, caller, prev_state, unlock);

  insert into public.audit_logs (actor_id, action, target_table, target_id, details)
  values (
    caller,
    case when unlock then 'PORTAL_UNLOCKED' else 'PORTAL_LOCKED' end,
    'site_settings',
    '1',
    jsonb_build_object('previous_state', prev_state, 'new_state', unlock)
  );

  return jsonb_build_object('portal_unlocked', unlock, 'updated_at', now());
end;
$$;

-- 5. HABILITAR RLS EM TODAS AS TABELAS
alter table public.roles enable row level security;
alter table public.permissions enable row level security;
alter table public.role_permissions enable row level security;
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.races enable row level security;
alter table public.race_leaders enable row level security;
alter table public.characters enable row level security;
alter table public.character_images enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.reactions enable row level security;
alter table public.follows enable row level security;
alter table public.notifications enable row level security;
alter table public.news_categories enable row level security;
alter table public.news enable row level security;
alter table public.reports enable row level security;
alter table public.moderation_actions enable row level security;
alter table public.audit_logs enable row level security;
alter table public.site_settings enable row level security;
alter table public.portal_events enable row level security;

-- 6. POLÍTICAS RLS

-- site_settings: Leitura pública liberada (para o app saber se está LOCKED ou UNLOCKED); edição apenas admin com edit_lore / portal via RPC
drop policy if exists "site_settings_public_read" on public.site_settings;
create policy "site_settings_public_read" on public.site_settings
  for select using (true);

drop policy if exists "site_settings_admin_update" on public.site_settings;
create policy "site_settings_admin_update" on public.site_settings
  for update to authenticated
  using (public.has_permission(auth.uid(), 'edit_lore'))
  with check (
    public.has_permission(auth.uid(), 'edit_lore')
    and (portal_unlocked = (select portal_unlocked from public.site_settings where id = 1) or public.has_permission(auth.uid(), 'manage_portal_state'))
  );

-- portal_events & audit_logs: Apenas quem tem view_audit_logs ou access_admin_panel
drop policy if exists "portal_events_admin_read" on public.portal_events;
create policy "portal_events_admin_read" on public.portal_events
  for select to authenticated
  using (public.has_permission(auth.uid(), 'access_admin_panel'));

drop policy if exists "audit_logs_admin_read" on public.audit_logs;
create policy "audit_logs_admin_read" on public.audit_logs
  for select to authenticated
  using (public.has_permission(auth.uid(), 'view_audit_logs'));

drop policy if exists "audit_logs_staff_insert" on public.audit_logs;
create policy "audit_logs_staff_insert" on public.audit_logs
  for insert to authenticated
  with check (public.has_permission(auth.uid(), 'access_admin_panel') and actor_id = auth.uid());

-- roles / permissions / role_permissions
drop policy if exists "roles_read_unlocked_or_self" on public.roles;
create policy "roles_read_unlocked_or_self" on public.roles
  for select using (public.is_portal_unlocked() or public.has_permission(auth.uid(), 'access_admin_panel'));

drop policy if exists "permissions_admin_read" on public.permissions;
create policy "permissions_admin_read" on public.permissions
  for select to authenticated using (true);

drop policy if exists "role_permissions_read" on public.role_permissions;
create policy "role_permissions_read" on public.role_permissions
  for select to authenticated using (true);

drop policy if exists "role_permissions_superadmin_manage" on public.role_permissions;
create policy "role_permissions_superadmin_manage" on public.role_permissions
  for all to authenticated
  using (public.is_superadmin(auth.uid()))
  with check (public.is_superadmin(auth.uid()));

-- profiles: Próprio usuário (para saber status/cargo no admin login), ou público SOMENTE quando UNLOCKED, ou staff
drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles
  for select using (
    auth.uid() = id
    or public.has_permission(auth.uid(), 'access_admin_panel')
    or (public.is_portal_unlocked() and status = 'active' and not is_private)
  );

drop policy if exists "profiles_update_own_or_admin" on public.profiles;
create policy "profiles_update_own_or_admin" on public.profiles
  for update to authenticated
  using (
    (auth.uid() = id and public.is_user_active(auth.uid()))
    or public.has_permission(auth.uid(), 'manage_users')
  )
  with check (
    (auth.uid() = id and is_primary_superadmin = (select is_primary_superadmin from public.profiles where id = auth.uid()))
    or public.has_permission(auth.uid(), 'manage_users')
  );

-- user_roles: Próprio usuário lê seu cargo; apenas promote_admins altera (sem nunca tocar no SUPERADMIN principal)
drop policy if exists "user_roles_select" on public.user_roles;
create policy "user_roles_select" on public.user_roles
  for select using (
    auth.uid() = user_id
    or public.has_permission(auth.uid(), 'access_admin_panel')
    or public.is_portal_unlocked()
  );

drop policy if exists "user_roles_admin_manage" on public.user_roles;
create policy "user_roles_admin_manage" on public.user_roles
  for update to authenticated
  using (public.has_permission(auth.uid(), 'promote_admins'))
  with check (
    public.has_permission(auth.uid(), 'promote_admins')
    and (role_id <> 'SUPERADMIN' or public.is_superadmin(auth.uid()))
  );

-- races & race_leaders: Bloqueado enquanto LOCKED (exceto admin com edit_lore)
drop policy if exists "races_select" on public.races;
create policy "races_select" on public.races
  for select using (public.is_portal_unlocked() or public.has_permission(auth.uid(), 'edit_lore'));

drop policy if exists "races_admin_write" on public.races;
create policy "races_admin_write" on public.races
  for all to authenticated
  using (public.has_permission(auth.uid(), 'edit_lore'))
  with check (public.has_permission(auth.uid(), 'edit_lore'));

drop policy if exists "race_leaders_select" on public.race_leaders;
create policy "race_leaders_select" on public.race_leaders
  for select using (public.is_portal_unlocked() or public.has_permission(auth.uid(), 'edit_lore'));

drop policy if exists "race_leaders_admin_write" on public.race_leaders;
create policy "race_leaders_admin_write" on public.race_leaders
  for all to authenticated
  using (public.has_permission(auth.uid(), 'edit_lore'))
  with check (public.has_permission(auth.uid(), 'edit_lore'));

-- characters & character_images
drop policy if exists "characters_select" on public.characters;
create policy "characters_select" on public.characters
  for select using (
    auth.uid() = user_id
    or public.has_permission(auth.uid(), 'edit_characters')
    or (public.is_portal_unlocked() and is_public)
  );

drop policy if exists "characters_write" on public.characters;
create policy "characters_write" on public.characters
  for all to authenticated
  using (auth.uid() = user_id or public.has_permission(auth.uid(), 'edit_characters'))
  with check (auth.uid() = user_id or public.has_permission(auth.uid(), 'edit_characters'));

drop policy if exists "character_images_select" on public.character_images;
create policy "character_images_select" on public.character_images
  for select using (
    auth.uid() = user_id
    or public.has_permission(auth.uid(), 'edit_characters')
    or public.is_portal_unlocked()
  );

drop policy if exists "character_images_write" on public.character_images;
create policy "character_images_write" on public.character_images
  for all to authenticated
  using (auth.uid() = user_id or public.has_permission(auth.uid(), 'edit_characters'))
  with check (auth.uid() = user_id or public.has_permission(auth.uid(), 'edit_characters'));

-- posts, comments, reactions, follows (COMUNIDADE: estritamente oculto enquanto LOCKED para visitantes comuns)
drop policy if exists "posts_select" on public.posts;
create policy "posts_select" on public.posts
  for select using (
    public.has_permission(auth.uid(), 'moderate_content')
    or (
      public.is_portal_unlocked()
      and (
        visibility = 'public'
        or author_id = auth.uid()
        or (visibility = 'followers' and exists (
          select 1 from public.follows f where f.follower_id = auth.uid() and f.following_id = posts.author_id
        ))
      )
    )
  );

drop policy if exists "posts_insert" on public.posts;
create policy "posts_insert" on public.posts
  for insert to authenticated
  with check (
    author_id = auth.uid()
    and public.is_user_active(auth.uid())
    and (public.is_portal_unlocked() or public.has_permission(auth.uid(), 'access_admin_panel'))
  );

drop policy if exists "posts_update" on public.posts;
create policy "posts_update" on public.posts
  for update to authenticated
  using (author_id = auth.uid() or public.has_permission(auth.uid(), 'moderate_content'))
  with check (author_id = auth.uid() or public.has_permission(auth.uid(), 'moderate_content'));

drop policy if exists "posts_delete" on public.posts;
create policy "posts_delete" on public.posts
  for delete to authenticated
  using (author_id = auth.uid() or public.has_permission(auth.uid(), 'moderate_content'));

drop policy if exists "comments_select" on public.comments;
create policy "comments_select" on public.comments
  for select using (
    public.has_permission(auth.uid(), 'moderate_content')
    or (public.is_portal_unlocked() and not is_hidden)
  );

drop policy if exists "comments_insert" on public.comments;
create policy "comments_insert" on public.comments
  for insert to authenticated
  with check (
    author_id = auth.uid()
    and public.is_user_active(auth.uid())
    and public.is_portal_unlocked()
    and exists (select 1 from public.posts p where p.id = post_id and not p.comments_locked)
  );

drop policy if exists "comments_update_delete" on public.comments;
create policy "comments_update_delete" on public.comments
  for all to authenticated
  using (author_id = auth.uid() or public.has_permission(auth.uid(), 'moderate_content'))
  with check (author_id = auth.uid() or public.has_permission(auth.uid(), 'moderate_content'));

drop policy if exists "reactions_select" on public.reactions;
create policy "reactions_select" on public.reactions
  for select using (public.is_portal_unlocked() or public.has_permission(auth.uid(), 'moderate_content'));

drop policy if exists "reactions_write" on public.reactions;
create policy "reactions_write" on public.reactions
  for all to authenticated
  using (user_id = auth.uid() and public.is_portal_unlocked())
  with check (user_id = auth.uid() and public.is_portal_unlocked() and public.is_user_active(auth.uid()));

drop policy if exists "follows_select" on public.follows;
create policy "follows_select" on public.follows
  for select using (public.is_portal_unlocked() or public.has_permission(auth.uid(), 'access_admin_panel'));

drop policy if exists "follows_write" on public.follows;
create policy "follows_write" on public.follows
  for all to authenticated
  using (follower_id = auth.uid() and public.is_portal_unlocked())
  with check (follower_id = auth.uid() and public.is_portal_unlocked() and public.is_user_active(auth.uid()));

-- notifications
drop policy if exists "notifications_own" on public.notifications;
create policy "notifications_own" on public.notifications
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "notifications_update_own" on public.notifications;
create policy "notifications_update_own" on public.notifications
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "notifications_insert" on public.notifications;
create policy "notifications_insert" on public.notifications
  for insert to authenticated
  with check (public.is_user_active(auth.uid()) and (actor_id = auth.uid() or public.has_permission(auth.uid(), 'access_admin_panel')));

-- news_categories & news (O JORNAL DE CANDEIA)
drop policy if exists "news_categories_read" on public.news_categories;
create policy "news_categories_read" on public.news_categories
  for select using (public.is_portal_unlocked() or public.has_permission(auth.uid(), 'publish_news'));

drop policy if exists "news_categories_manage" on public.news_categories;
create policy "news_categories_manage" on public.news_categories
  for all to authenticated
  using (public.has_permission(auth.uid(), 'publish_news'))
  with check (public.has_permission(auth.uid(), 'publish_news'));

drop policy if exists "news_select" on public.news;
create policy "news_select" on public.news
  for select using (
    public.has_permission(auth.uid(), 'publish_news')
    or (public.is_portal_unlocked() and (status = 'publicado' or author_id = auth.uid()))
  );

drop policy if exists "news_insert" on public.news;
create policy "news_insert" on public.news
  for insert to authenticated
  with check (
    author_id = auth.uid()
    and public.is_user_active(auth.uid())
    and (
      public.has_permission(auth.uid(), 'publish_news')
      or (public.is_portal_unlocked() and status in ('rascunho', 'aguardando_aprovacao') and not is_official)
    )
  );

drop policy if exists "news_update" on public.news;
create policy "news_update" on public.news
  for update to authenticated
  using (
    public.has_permission(auth.uid(), 'publish_news')
    or (author_id = auth.uid() and status in ('rascunho', 'aguardando_aprovacao'))
  )
  with check (
    public.has_permission(auth.uid(), 'publish_news')
    or (author_id = auth.uid() and status in ('rascunho', 'aguardando_aprovacao') and not is_official)
  );

drop policy if exists "news_delete" on public.news;
create policy "news_delete" on public.news
  for delete to authenticated
  using (public.has_permission(auth.uid(), 'publish_news') or (author_id = auth.uid() and status = 'rascunho'));

-- reports & moderation_actions
drop policy if exists "reports_select" on public.reports;
create policy "reports_select" on public.reports
  for select to authenticated
  using (reporter_id = auth.uid() or public.has_permission(auth.uid(), 'manage_reports'));

drop policy if exists "reports_insert" on public.reports;
create policy "reports_insert" on public.reports
  for insert to authenticated
  with check (reporter_id = auth.uid() and public.is_user_active(auth.uid()) and public.is_portal_unlocked());

drop policy if exists "reports_update" on public.reports;
create policy "reports_update" on public.reports
  for update to authenticated
  using (public.has_permission(auth.uid(), 'manage_reports'))
  with check (public.has_permission(auth.uid(), 'manage_reports'));

drop policy if exists "moderation_actions_staff" on public.moderation_actions;
create policy "moderation_actions_staff" on public.moderation_actions
  for all to authenticated
  using (public.has_permission(auth.uid(), 'manage_reports') or public.has_permission(auth.uid(), 'manage_users'))
  with check (public.has_permission(auth.uid(), 'moderate_content') or public.has_permission(auth.uid(), 'manage_users'));

-- 7. BUCKETS DE STORAGE (avatars, banners, characters, community, news)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars', 'avatars', true, 3145728, array['image/jpeg', 'image/png', 'image/webp']),
  ('banners', 'banners', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('characters', 'characters', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('community', 'community', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('news', 'news', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "candeia_storage_public_read" on storage.objects;
create policy "candeia_storage_public_read" on storage.objects
  for select using (bucket_id in ('avatars', 'banners', 'characters', 'community', 'news'));

drop policy if exists "candeia_storage_auth_upload" on storage.objects;
create policy "candeia_storage_auth_upload" on storage.objects
  for insert to authenticated
  with check (
    bucket_id in ('avatars', 'banners', 'characters', 'community', 'news')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "candeia_storage_owner_delete" on storage.objects;
create policy "candeia_storage_owner_delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id in ('avatars', 'banners', 'characters', 'community', 'news')
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.has_permission(auth.uid(), 'moderate_content')
    )
  );
