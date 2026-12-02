import { createContext } from 'react';
import type { User, Session } from '@supabase/supabase-js';
import type { ProfileRecord, RoleId, PermissionKey } from '../types/platform';

export interface SignUpPayload {
  username: string;
  displayName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
}

export interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: ProfileRecord | null;
  role: RoleId;
  permissions: Set<PermissionKey>;
  loading: boolean;
  isStaff: boolean;
  isSuperAdmin: boolean;
  mustChangePassword: boolean;
  hasMfaEnabled: boolean;
  needsMfaVerification: boolean;
  hasPermission: (perm: PermissionKey) => boolean;
  signIn: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signUp: (payload: SignUpPayload) => Promise<{ ok: boolean; error?: string; needsEmailConfirmation?: boolean }>;
  signOut: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<{ ok: boolean; error?: string }>;
  updateOwnPassword: (newPassword: string) => Promise<{ ok: boolean; error?: string }>;
  refreshProfile: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue>({
  session: null,
  user: null,
  profile: null,
  role: 'MEMBER',
  permissions: new Set(),
  loading: false,
  isStaff: false,
  isSuperAdmin: false,
  mustChangePassword: false,
  hasMfaEnabled: false,
  needsMfaVerification: false,
  hasPermission: () => false,
  signIn: async () => ({ ok: false, error: 'Supabase não configurado.' }),
  signUp: async () => ({ ok: false, error: 'Supabase não configurado.' }),
  signOut: async () => {},
  requestPasswordReset: async () => ({ ok: false, error: 'Supabase não configurado.' }),
  updateOwnPassword: async () => ({ ok: false, error: 'Supabase não configurado.' }),
  refreshProfile: async () => {},
});
