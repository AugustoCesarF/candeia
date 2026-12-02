export type RoleId = 'SUPERADMIN' | 'ADMIN' | 'MODERATOR' | 'EDITOR' | 'MEMBER';

export type PermissionKey =
  | 'access_admin_panel'
  | 'manage_portal_state'
  | 'manage_users'
  | 'promote_admins'
  | 'edit_characters'
  | 'moderate_content'
  | 'manage_reports'
  | 'publish_news'
  | 'edit_lore'
  | 'view_audit_logs';

export interface ProfileRecord {
  id: string;
  public_id: string;
  username: string;
  display_name: string;
  email: string;
  bio: string;
  avatar_url: string | null;
  banner_url: string | null;
  accent_color: string;
  status: 'active' | 'suspended' | 'banned';
  suspended_until: string | null;
  show_activity_status: boolean;
  is_private: boolean;
  last_seen_at: string;
  must_change_password: boolean;
  is_primary_superadmin: boolean;
  created_at: string;
  updated_at: string;
  role_id?: RoleId;
}

export interface CharacterRecord {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  nickname: string;
  race_slug: string | null;
  apparent_age: string;
  real_age: string;
  gender: string;
  kingdom_origin: string;
  profession: string;
  character_class: string;
  backstory: string;
  personality: string;
  appearance: string;
  abilities: string;
  magic_affinity: string;
  equipment: string;
  important_relations: string;
  milestones: Array<{ title: string; date?: string; detail?: string }>;
  is_public: boolean;
  updated_at: string;
}

export interface CharacterImageRecord {
  id: string;
  character_id: string;
  user_id: string;
  image_url: string;
  caption: string;
  is_primary: boolean;
  created_at: string;
}

export type ReactionType = 'like' | 'candle' | 'sword' | 'eye' | 'bookmark';

export interface PostRecord {
  id: string;
  author_id: string;
  category: string;
  title: string;
  content: string;
  image_url: string | null;
  visibility: 'public' | 'followers' | 'hidden';
  is_pinned: boolean;
  is_featured: boolean;
  comments_locked: boolean;
  created_at: string;
  updated_at: string;
  author?: ProfileRecord;
  character_name?: string;
}

export interface CommentRecord {
  id: string;
  post_id: string;
  author_id: string;
  parent_id: string | null;
  content: string;
  is_hidden: boolean;
  created_at: string;
  author?: ProfileRecord;
}

export interface NotificationRecord {
  id: string;
  user_id: string;
  actor_id: string | null;
  type: string;
  title: string;
  body: string;
  link: string;
  is_read: boolean;
  created_at: string;
}

export interface NewsCategoryRecord {
  slug: string;
  name: string;
  description: string;
  sort_order: number;
}

export type NewsStatus = 'rascunho' | 'aguardando_aprovacao' | 'publicado' | 'arquivado' | 'recusado';

export interface NewsRecord {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  author_id: string | null;
  cover_url: string | null;
  category_slug: string;
  content: string;
  tags: string[];
  status: NewsStatus;
  is_official: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  author?: ProfileRecord;
  category?: NewsCategoryRecord;
}

export interface ReportRecord {
  id: string;
  reporter_id: string | null;
  target_type: 'post' | 'comment' | 'profile' | 'news';
  target_id: string;
  reason: string;
  details: string;
  status: 'pending' | 'resolved' | 'dismissed';
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
}

export interface AuditLogRecord {
  id: string;
  actor_id: string | null;
  action: string;
  target_table: string;
  target_id: string;
  details: Record<string, unknown>;
  created_at: string;
  actor?: { username: string; display_name: string };
}

export interface PortalEventRecord {
  id: string;
  action: 'OPEN' | 'CLOSE';
  actor_id: string | null;
  previous_state: boolean;
  new_state: boolean;
  created_at: string;
  actor?: { username: string; display_name: string };
}

export interface SiteSettingsRecord {
  id: number;
  portal_unlocked: boolean;
  site_name: string;
  tagline: string;
  server_ip: string;
  minecraft_version: string;
  neoforge_version: string;
  trailer_url: string;
  discord_url: string;
  instagram_url: string;
  youtube_url: string;
  lore_cms: unknown[];
  commandments_cms: unknown[];
  mysteries_cms: unknown[];
  reigns_cms: unknown[];
  documents_cms: unknown[];
  important_characters_cms: unknown[];
  updated_by: string | null;
  updated_at: string;
}
