-- ============================================================
-- CANDEIA SMP — Migration 0001: Schema Principal
-- Projeto Supabase: neifpbcwhvzgfbdyrrwt
-- ============================================================

create extension if not exists "pgcrypto";

-- 1. CARGOS E PERMISSÕES
create table if not exists public.roles (
  id text primary key,
  label text not null,
  rank_level int not null,
  description text not null,
  color text not null default '#c2b8d6',
  created_at timestamptz not null default now()
);

create table if not exists public.permissions (
  key text primary key,
  label text not null,
  description text not null
);

create table if not exists public.role_permissions (
  role_id text not null references public.roles(id) on delete cascade,
  permission_key text not null references public.permissions(key) on delete cascade,
  primary key (role_id, permission_key)
);

-- 2. PERFIS E ATRIBUIÇÃO DE CARGOS
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  public_id text unique not null default ('CND-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))),
  username text unique not null check (username ~ '^[a-z0-9_]{3,24}$'),
  display_name text not null check (char_length(display_name) between 2 and 40),
  email text not null,
  bio text not null default '' check (char_length(bio) <= 500),
  avatar_url text,
  banner_url text,
  accent_color text not null default '#c8a45d',
  status text not null default 'active' check (status in ('active', 'suspended', 'banned')),
  suspended_until timestamptz,
  show_activity_status boolean not null default true,
  is_private boolean not null default false,
  last_seen_at timestamptz not null default now(),
  must_change_password boolean not null default false,
  is_primary_superadmin boolean not null default false,
  terms_accepted_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_username on public.profiles(username);
create index if not exists idx_profiles_status on public.profiles(status);

create table if not exists public.user_roles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  role_id text not null references public.roles(id) default 'MEMBER',
  assigned_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- 3. UNIVERSO: RAÇAS E LÍDERES RACIAIS
create table if not exists public.races (
  slug text primary key,
  number int not null,
  name text not null,
  tagline text not null default '',
  race_class text not null default '',
  color text not null default '#c8a45d',
  size text not null default '1,0x',
  hearts int not null default 10,
  movement text not null default 'Normal',
  description text not null default '',
  pros jsonb not null default '[]'::jsonb,
  cons jsonb not null default '[]'::jsonb,
  roles jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.race_leaders (
  race_slug text primary key references public.races(slug) on delete cascade,
  leader_name text,
  description text not null default '',
  known_history text not null default '',
  preserved_memories jsonb not null default '[]'::jsonb,
  unknown_info jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- 4. PERSONAGENS E IMAGENS
create table if not exists public.characters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique not null references public.profiles(id) on delete cascade,
  first_name text not null default '',
  last_name text not null default '',
  nickname text not null default '',
  race_slug text references public.races(slug) on delete set null,
  apparent_age text not null default '',
  real_age text not null default '',
  gender text not null default '',
  kingdom_origin text not null default '',
  profession text not null default '',
  character_class text not null default '',
  backstory text not null default '' check (char_length(backstory) <= 6000),
  personality text not null default '' check (char_length(personality) <= 2000),
  appearance text not null default '' check (char_length(appearance) <= 2000),
  abilities text not null default '' check (char_length(abilities) <= 2000),
  magic_affinity text not null default '',
  equipment text not null default '' check (char_length(equipment) <= 2000),
  important_relations text not null default '' check (char_length(important_relations) <= 2000),
  milestones jsonb not null default '[]'::jsonb,
  is_public boolean not null default true,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.character_images (
  id uuid primary key default gen_random_uuid(),
  character_id uuid not null references public.characters(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  image_url text not null,
  caption text not null default '' check (char_length(caption) <= 180),
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

-- 5. COMUNIDADE: PUBLICAÇÕES, COMENTÁRIOS, REAÇÕES E SEGUIDORES
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  category text not null default 'Acontecimento RP',
  title text not null default '' check (char_length(title) <= 140),
  content text not null check (char_length(content) between 1 and 4000),
  image_url text,
  visibility text not null default 'public' check (visibility in ('public', 'followers', 'hidden')),
  is_pinned boolean not null default false,
  is_featured boolean not null default false,
  comments_locked boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_posts_author on public.posts(author_id);
create index if not exists idx_posts_created_at on public.posts(created_at desc);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  parent_id uuid references public.comments(id) on delete cascade,
  content text not null check (char_length(content) between 1 and 1500),
  is_hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_comments_post on public.comments(post_id, created_at);

create table if not exists public.reactions (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  reaction_type text not null check (reaction_type in ('like', 'candle', 'sword', 'eye', 'bookmark')),
  created_at timestamptz not null default now(),
  unique (post_id, user_id, reaction_type)
);

create table if not exists public.follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  following_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

-- 6. NOTIFICAÇÕES
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  type text not null,
  title text not null,
  body text not null default '',
  link text not null default '/',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user on public.notifications(user_id, is_read, created_at desc);

-- 7. O JORNAL DE CANDEIA
create table if not exists public.news_categories (
  slug text primary key,
  name text not null,
  description text not null default '',
  sort_order int not null default 0
);

create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null check (char_length(title) between 3 and 180),
  subtitle text not null default '' check (char_length(subtitle) <= 260),
  author_id uuid references public.profiles(id) on delete set null,
  cover_url text,
  category_slug text not null references public.news_categories(slug),
  content text not null check (char_length(content) <= 20000),
  tags text[] not null default '{}',
  status text not null default 'aguardando_aprovacao' check (status in ('rascunho', 'aguardando_aprovacao', 'publicado', 'arquivado', 'recusado')),
  is_official boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_news_status_published on public.news(status, published_at desc);

-- 8. MODERAÇÃO E AUDITORIA
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.profiles(id) on delete set null,
  target_type text not null check (target_type in ('post', 'comment', 'profile', 'news')),
  target_id uuid not null,
  reason text not null check (char_length(reason) between 3 and 240),
  details text not null default '' check (char_length(details) <= 1500),
  status text not null default 'pending' check (status in ('pending', 'resolved', 'dismissed')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.moderation_actions (
  id uuid primary key default gen_random_uuid(),
  moderator_id uuid references public.profiles(id) on delete set null,
  target_user_id uuid references public.profiles(id) on delete set null,
  action_type text not null,
  reason text not null default '',
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  target_table text not null default '',
  target_id text not null default '',
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_created on public.audit_logs(created_at desc);

-- 9. CONFIGURAÇÕES GERAIS & PORTÃO DA VERDADE (ESTADO INICIAL OBRIGATÓRIO: LOCKED)
create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  portal_unlocked boolean not null default false,
  site_name text not null default 'Candeia RP',
  tagline text not null default 'Um mundo onde nem tudo que existe deveria existir.',
  server_ip text not null default 'candeiasmp.enxada.io',
  minecraft_version text not null default '1.21.1',
  neoforge_version text not null default '21.1.265',
  trailer_url text not null default '/video/candeia-trailer.mp4',
  discord_url text not null default '',
  instagram_url text not null default '',
  youtube_url text not null default '',
  lore_cms jsonb not null default '[]'::jsonb,
  commandments_cms jsonb not null default '[]'::jsonb,
  mysteries_cms jsonb not null default '[]'::jsonb,
  reigns_cms jsonb not null default '[]'::jsonb,
  documents_cms jsonb not null default '[]'::jsonb,
  important_characters_cms jsonb not null default '[]'::jsonb,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

create table if not exists public.portal_events (
  id uuid primary key default gen_random_uuid(),
  action text not null check (action in ('OPEN', 'CLOSE')),
  actor_id uuid references public.profiles(id) on delete set null,
  previous_state boolean not null,
  new_state boolean not null,
  created_at timestamptz not null default now()
);

-- Seeds iniciais idempotentes
insert into public.roles (id, label, rank_level, description, color) values
  ('SUPERADMIN', 'Superadministrador', 100, 'Proprietário principal de Candeia com controle absoluto.', '#dc2626'),
  ('ADMIN', 'Administrador', 80, 'Administração ampla do servidor, comunidade e fichas.', '#f2a54a'),
  ('MODERATOR', 'Moderador', 50, 'Moderação da comunidade, comentários e denúncias.', '#8b3df0'),
  ('EDITOR', 'Editor / Jornalista', 35, 'Criação e aprovação de matérias do Jornal de Candeia.', '#5fcde6'),
  ('MEMBER', 'Membro', 10, 'Jogador registrado da comunidade de Candeia.', '#c2b8d6')
on conflict (id) do nothing;

insert into public.permissions (key, label, description) values
  ('access_admin_panel', 'Acessar Painel Admin', 'Permite entrar na rota privada /admin.'),
  ('manage_portal_state', 'Controlar Portão da Verdade', 'Permite abrir e fechar o Portão da Verdade.'),
  ('manage_users', 'Gerenciar Contas', 'Permite editar perfis, suspender, banir e reativar usuários.'),
  ('promote_admins', 'Gerenciar Administradores', 'Permite promover/rebaixar cargos administrativos.'),
  ('edit_characters', 'Editar Fichas de Personagens', 'Permite alterar fichas de qualquer jogador.'),
  ('moderate_content', 'Moderar Comunidade', 'Permite fixar, destacar, ocultar, editar ou apagar posts/comentários.'),
  ('manage_reports', 'Analisar Denúncias', 'Permite revisar e resolver denúncias.'),
  ('publish_news', 'Publicar no Jornal', 'Permite publicar e aprovar matérias oficiais do jornal.'),
  ('edit_lore', 'Gerenciar Lore e Configurações', 'Permite editar raças, líderes, mandamentos, mistérios e ajustes do site.'),
  ('view_audit_logs', 'Consultar Auditoria', 'Permite visualizar registros administrativos.')
on conflict (key) do nothing;

-- Permissões padrão por cargo
insert into public.role_permissions (role_id, permission_key) values
  ('SUPERADMIN', 'access_admin_panel'),
  ('SUPERADMIN', 'manage_portal_state'),
  ('SUPERADMIN', 'manage_users'),
  ('SUPERADMIN', 'promote_admins'),
  ('SUPERADMIN', 'edit_characters'),
  ('SUPERADMIN', 'moderate_content'),
  ('SUPERADMIN', 'manage_reports'),
  ('SUPERADMIN', 'publish_news'),
  ('SUPERADMIN', 'edit_lore'),
  ('SUPERADMIN', 'view_audit_logs'),

  ('ADMIN', 'access_admin_panel'),
  ('ADMIN', 'manage_users'),
  ('ADMIN', 'promote_admins'),
  ('ADMIN', 'edit_characters'),
  ('ADMIN', 'moderate_content'),
  ('ADMIN', 'manage_reports'),
  ('ADMIN', 'publish_news'),
  ('ADMIN', 'edit_lore'),
  ('ADMIN', 'view_audit_logs'),

  ('MODERATOR', 'access_admin_panel'),
  ('MODERATOR', 'moderate_content'),
  ('MODERATOR', 'manage_reports'),

  ('EDITOR', 'access_admin_panel'),
  ('EDITOR', 'publish_news')
on conflict do nothing;

-- Configuração inicial obrigatória do Portão: LOCKED (portal_unlocked = false)
insert into public.site_settings (id, portal_unlocked)
values (1, false)
on conflict (id) do nothing;

insert into public.news_categories (slug, name, description, sort_order) values
  ('noticias-oficiais', 'Notícias Oficiais', 'Comunicados e anúncios oficiais do servidor.', 1),
  ('acontecimentos', 'Acontecimentos do Continente', 'Eventos marcantes ocorridos em Candeia.', 2),
  ('reinos', 'Notícias dos Reinos', 'Política, alianças e disputas territoriais.', 3),
  ('descobertas', 'Descobertas', 'Novos achados, ruínas e registros antigos.', 4),
  ('misterios', 'Mistérios', 'Relatos inexplicáveis além do Véu.', 5),
  ('historias', 'Histórias dos Personagens', 'Crônicas e feitos de aventureiros.', 6),
  ('eventos', 'Eventos', 'Festivais, torneios e encontros programados.', 7),
  ('economia', 'Economia', 'Rotas comerciais, guildas e mercados.', 8),
  ('atualizacoes', 'Atualizações do Servidor', 'Notas técnicas e atualizações do modpack.', 9),
  ('comunicados', 'Comunicados Administrativos', 'Avisos da equipe de administração.', 10)
on conflict (slug) do nothing;

-- Categorias/Raças iniciais (espelham as 14 raças do servidor)
insert into public.races (slug, number, name, color) values
  ('humano', 1, 'Humano', '#e8c15a'),
  ('vampiro', 2, 'Vampiro', '#e8638a'),
  ('gigante', 3, 'Gigante', '#72d4b4'),
  ('elfo', 4, 'Elfo', '#85dc72'),
  ('anao', 5, 'Anão', '#dba66a'),
  ('povo-do-mar', 6, 'Povo do Mar', '#5fcde6'),
  ('demonio', 7, 'Demônio', '#f07a58'),
  ('anjo', 8, 'Anjo', '#f0e08a'),
  ('aracnideo', 9, 'Aracnídeo', '#b995e0'),
  ('slime', 10, 'Slime', '#7fe35c'),
  ('filho-do-gelo', 11, 'Filho do Gelo', '#8fd8f2'),
  ('golem', 12, 'Golem', '#cfcfb8'),
  ('driade', 13, 'Dríade', '#6fcf6f'),
  ('espectro', 14, 'Espectro', '#a3a4e8')
on conflict (slug) do nothing;

insert into public.race_leaders (race_slug, leader_name)
select slug, null from public.races
on conflict (race_slug) do nothing;

-- Habilitar Realtime para propagação instantânea do Portão da Verdade e Notificações (idempotente)
do $$
begin
  alter publication supabase_realtime add table public.site_settings;
exception
  when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.notifications;
exception
  when duplicate_object then null;
end $$;
