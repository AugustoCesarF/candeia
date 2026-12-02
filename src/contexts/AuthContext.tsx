import { useState, useEffect, useCallback, type ReactNode } from 'react';
import type { User, Session } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { checkRateLimit, validatePasswordStrength, validateUsername, sanitizePlainText } from '../lib/security';
import { AuthContext, type SignUpPayload } from './authContextDef';
import type { ProfileRecord, RoleId, PermissionKey } from '../types/platform';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<ProfileRecord | null>(null);
  const [role, setRole] = useState<RoleId>('MEMBER');
  const [permissions, setPermissions] = useState<Set<PermissionKey>>(new Set());
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [hasMfaEnabled, setHasMfaEnabled] = useState(false);
  const [needsMfaVerification, setNeedsMfaVerification] = useState(false);

  const loadUserProfileAndRole = useCallback(async (uid: string) => {
    if (!supabase) return;

    const [{ data: prof }, { data: roleRow }, { data: aal }, { data: factors }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', uid).maybeSingle(),
      supabase.from('user_roles').select('role_id').eq('user_id', uid).maybeSingle(),
      supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
      supabase.auth.mfa.listFactors(),
    ]);

    const resolvedRole = ((roleRow as { role_id?: RoleId } | null)?.role_id ?? 'MEMBER') as RoleId;
    setRole(resolvedRole);

    if (prof) {
      setProfile({ ...(prof as ProfileRecord), role_id: resolvedRole });
    } else {
      setProfile(null);
    }

    const { data: permRows } = await supabase
      .from('role_permissions')
      .select('permission_key')
      .eq('role_id', resolvedRole);

    const permSet = new Set<PermissionKey>(
      ((permRows as Array<{ permission_key: PermissionKey }> | null) || []).map((r) => r.permission_key)
    );
    setPermissions(permSet);

    const verifiedTotp = (factors?.totp || []).some((f) => f.status === 'verified');
    setHasMfaEnabled(verifiedTotp);
    setNeedsMfaVerification(Boolean(verifiedTotp && aal && aal.currentLevel !== 'aal2' && aal.nextLevel === 'aal2'));
  }, []);

  const refreshProfile = useCallback(async () => {
    const uid = user?.id;
    if (!uid) return;
    await loadUserProfileAndRole(uid);
  }, [user, loadUserProfileAndRole]);

  useEffect(() => {
    const client = supabase;
    if (!client) return;

    let active = true;

    client.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      setSession(data.session);
      setUser(data.session?.user ?? null);
      if (data.session?.user) {
        await loadUserProfileAndRole(data.session.user.id);
      }
      if (active) setLoading(false);
    });

    const { data: sub } = client.auth.onAuthStateChange(async (_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (nextSession?.user) {
        await loadUserProfileAndRole(nextSession.user.id);
      } else {
        setProfile(null);
        setRole('MEMBER');
        setPermissions(new Set());
        setHasMfaEnabled(false);
        setNeedsMfaVerification(false);
      }
      setLoading(false);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [loadUserProfileAndRole]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) return { ok: false, error: 'Backend Supabase não configurado.' };

    const rl = checkRateLimit('login', 6, 60_000);
    if (!rl.allowed) {
      return { ok: false, error: `Muitas tentativas de login. Aguarde ${rl.waitSeconds}s.` };
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    if (error) {
      return { ok: false, error: error.message === 'Invalid login credentials' ? 'E-mail ou senha incorretos.' : error.message };
    }
    return { ok: true };
  }, []);

  const signUp = useCallback(async (payload: SignUpPayload) => {
    if (!supabase) return { ok: false, error: 'Backend Supabase não configurado.' };

    const rl = checkRateLimit('signup', 4, 120_000);
    if (!rl.allowed) {
      return { ok: false, error: `Aguarde ${rl.waitSeconds}s antes de tentar criar outra conta.` };
    }

    const userErr = validateUsername(payload.username);
    if (userErr) return { ok: false, error: userErr };

    const cleanDisplay = sanitizePlainText(payload.displayName, 40);
    if (cleanDisplay.length < 2) {
      return { ok: false, error: 'O nome de exibição deve ter pelo menos 2 caracteres.' };
    }

    if (payload.password !== payload.confirmPassword) {
      return { ok: false, error: 'A senha e a confirmação não coincidem.' };
    }

    const pwErr = validatePasswordStrength(payload.password, 8);
    if (pwErr) return { ok: false, error: pwErr };

    if (!payload.acceptedTerms) {
      return { ok: false, error: 'Você precisa aceitar os Termos de Uso para criar uma conta.' };
    }

    const cleanUsername = payload.username.trim().toLowerCase();

    const { data: existingUser } = await supabase
      .from('profiles')
      .select('id')
      .eq('username', cleanUsername)
      .maybeSingle();

    if (existingUser) {
      return { ok: false, error: 'Este nome de usuário já está em uso.' };
    }

    const { data, error } = await supabase.auth.signUp({
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
      options: {
        emailRedirectTo: `${window.location.origin}${window.location.pathname}#/entrar`,
        data: {
          username: cleanUsername,
          display_name: cleanDisplay,
        },
      },
    });

    if (error) {
      return { ok: false, error: error.message };
    }

    return { ok: true, needsEmailConfirmation: !data.session };
  }, []);

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({ type: 'CANDEIA_LOGOUT' });
    }
  }, []);

  const requestPasswordReset = useCallback(async (email: string) => {
    if (!supabase) return { ok: false, error: 'Backend Supabase não configurado.' };

    const rl = checkRateLimit('pwd_reset', 3, 120_000);
    if (!rl.allowed) {
      return { ok: false, error: `Aguarde ${rl.waitSeconds}s antes de solicitar novo e-mail.` };
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: `${window.location.origin}${window.location.pathname}#/redefinir-senha`,
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }, []);

  const updateOwnPassword = useCallback(async (newPassword: string) => {
    if (!supabase || !user) return { ok: false, error: 'Sessão não encontrada.' };
    const minLen = role === 'SUPERADMIN' || role === 'ADMIN' ? 12 : 8;
    const pwErr = validatePasswordStrength(newPassword, minLen);
    if (pwErr) return { ok: false, error: pwErr };

    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return { ok: false, error: error.message };

    await supabase.from('profiles').update({ must_change_password: false }).eq('id', user.id);
    await refreshProfile();
    return { ok: true };
  }, [user, role, refreshProfile]);

  const hasPermission = useCallback(
    (perm: PermissionKey) => permissions.has(perm),
    [permissions]
  );

  const isStaff = permissions.has('access_admin_panel') || ['SUPERADMIN', 'ADMIN', 'MODERATOR', 'EDITOR'].includes(role);

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        role,
        permissions,
        loading,
        isStaff,
        isSuperAdmin: role === 'SUPERADMIN',
        mustChangePassword: Boolean(profile?.must_change_password),
        hasMfaEnabled,
        needsMfaVerification,
        hasPermission,
        signIn,
        signUp,
        signOut,
        requestPasswordReset,
        updateOwnPassword,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
