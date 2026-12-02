import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, UserPlus, KeyRound, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { usePortal } from '../hooks/usePortal';
import { isSupabaseConfigured, SUPABASE_DEFAULT_URL } from '../lib/supabase';

type AuthMode = 'login' | 'register' | 'recover' | 'reset';

interface AuthPageProps {
  initialMode?: AuthMode;
}

export function AuthPage({ initialMode = 'login' }: AuthPageProps) {
  const { portalUnlocked } = usePortal();
  const { user, profile, mustChangePassword, signIn, signUp, requestPasswordReset, updateOwnPassword, signOut } = useAuth();
  const navigate = useNavigate();

  // Enquanto LOCKED, não permite modo de cadastro público
  const [mode, setMode] = useState<AuthMode>(
    !portalUnlocked && initialMode === 'register' ? 'login' : initialMode
  );

  // Login fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Register fields
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  // Reset / Force change password
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);
    const res = await signIn(email, password);
    setSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.error || 'Erro ao entrar.');
      return;
    }
    navigate('/');
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    if (!portalUnlocked) {
      setErrorMsg('O Portão da Verdade está selado. Cadastros públicos não estão liberados.');
      return;
    }
    setSubmitting(true);
    const res = await signUp({
      username,
      displayName,
      email,
      password,
      confirmPassword,
      acceptedTerms,
    });
    setSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.error || 'Erro ao criar conta.');
      return;
    }
    if (res.needsEmailConfirmation) {
      setSuccessMsg('Conta criada! Verifique sua caixa de entrada para confirmar o e-mail antes de entrar.');
    } else {
      navigate('/meu-perfil');
    }
  };

  const handleRecover = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);
    const res = await requestPasswordReset(email);
    setSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.error || 'Não foi possível enviar o e-mail de recuperação.');
      return;
    }
    setSuccessMsg('Se o e-mail estiver cadastrado, enviamos um link seguro para redefinição de senha.');
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    if (newPassword !== confirmNewPassword) {
      setErrorMsg('As senhas não coincidem.');
      return;
    }
    setSubmitting(true);
    const res = await updateOwnPassword(newPassword);
    setSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.error || 'Erro ao atualizar senha.');
      return;
    }
    setSuccessMsg('Senha atualizada com sucesso!');
    setTimeout(() => navigate('/'), 1000);
  };

  // Se usuário precisa trocar senha obrigatoriamente (ex.: primeiro login SUPERADMIN) ou modo redefinir-senha
  if ((user && mustChangePassword) || mode === 'reset') {
    return (
      <div className="min-h-screen pt-28 pb-16 px-4 flex items-center justify-center bg-[#08060f]">
        <div className="w-full max-w-md bg-[#130e22] border border-[#c8a45d]/50 rounded-2xl p-8 shadow-2xl">
          <div className="text-center mb-6">
            <KeyRound className="w-10 h-10 text-[#f2a54a] mx-auto mb-3" />
            <h1 className="text-2xl font-bold stone-text" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
              Nova Senha Obrigatória
            </h1>
            <p className="text-xs text-[#c2b8d6]/80 mt-2">
              {mustChangePassword
                ? 'Por segurança, defina uma nova senha forte antes de continuar.'
                : 'Digite sua nova senha de acesso.'}
            </p>
          </div>

          {errorMsg && <div className="mb-4 p-3 rounded bg-[#8c1d2b]/20 border border-[#dc2626]/50 text-xs text-[#ff8fa0]">{errorMsg}</div>}
          {successMsg && <div className="mb-4 p-3 rounded bg-[#85dc72]/15 border border-[#85dc72]/50 text-xs text-[#85dc72]">{successMsg}</div>}

          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#c2b8d6] mb-1">Nova Senha</label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#08060f] border border-[#2b1f47] focus:border-[#f2a54a] rounded-lg text-sm text-[#efe6d2] outline-none"
                placeholder="Mínimo 12 caracteres (letras e números)"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#c2b8d6] mb-1">Confirmar Nova Senha</label>
              <input
                type="password"
                required
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#08060f] border border-[#2b1f47] focus:border-[#f2a54a] rounded-lg text-sm text-[#efe6d2] outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-gradient-to-r from-[#f2a54a] to-[#e0602f] text-[#08060f] font-bold uppercase tracking-wider text-xs rounded-lg hover:scale-[1.01] transition-transform disabled:opacity-50"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              {submitting ? 'Salvando...' : 'Atualizar Senha'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen pt-28 pb-16 px-4 flex items-center justify-center bg-[#06040a]"
    >
      <div className="w-full max-w-md bg-[#130e22] border border-[#2b1f47] rounded-2xl p-8 shadow-2xl">
        <div className="text-center mb-6">
          <span className="text-[11px] uppercase tracking-[0.35em] text-[#c8a45d] font-semibold block mb-1" style={{ fontFamily: 'Cinzel, serif' }}>
            CANDEIA SMP
          </span>
          <h1 className="text-3xl font-bold stone-text" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
            {mode === 'login' ? 'Entrar' : mode === 'register' ? 'Criar Conta' : 'Recuperar Senha'}
          </h1>
        </div>

        {!isSupabaseConfigured && (
          <div className="mb-5 p-4 rounded-xl bg-[#8c1d2b]/15 border border-[#f2a54a]/40 text-xs text-[#efe6d2]/90 space-y-1">
            <div className="flex items-center gap-2 font-bold text-[#f2a54a]">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>Supabase aguardando chave pública (.env)</span>
            </div>
            <p className="text-[#c2b8d6]/80">
              Configure <code className="text-[#f2a54a]">VITE_SUPABASE_ANON_KEY</code> para o projeto <code className="text-[#b57bff]">{SUPABASE_DEFAULT_URL}</code> para ativar autenticação real.
            </p>
          </div>
        )}

        {user && (
          <div className="mb-6 p-4 rounded-xl bg-[#08060f] border border-[#2b1f47] text-center space-y-3">
            <CheckCircle2 className="w-8 h-8 text-[#85dc72] mx-auto" />
            <p className="text-sm text-[#efe6d2]">
              Conectado como <strong>{profile?.display_name || user.email}</strong>
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              {portalUnlocked && (
                <Link to="/meu-perfil" className="px-4 py-2 rounded bg-[#f2a54a] text-[#08060f] text-xs font-bold uppercase">
                  Meu Perfil
                </Link>
              )}
              <button
                onClick={() => signOut()}
                className="px-4 py-2 rounded border border-[#2b1f47] text-xs text-[#c2b8d6] hover:text-white"
              >
                Sair
              </button>
            </div>
          </div>
        )}

        {/* Mode Switch Tabs */}
        <div className="flex gap-2 mb-6 border-b border-[#2b1f47] pb-3 text-xs">
          <button
            type="button"
            onClick={() => { setMode('login'); setErrorMsg(''); setSuccessMsg(''); }}
            className={`flex-1 py-2 rounded font-semibold flex items-center justify-center gap-1.5 transition-colors ${
              mode === 'login' ? 'bg-[#f2a54a] text-[#08060f]' : 'text-[#c2b8d6] hover:bg-[#2b1f47]/40'
            }`}
          >
            <Lock className="w-3.5 h-3.5" /> Entrar
          </button>

          {portalUnlocked && (
            <button
              type="button"
              onClick={() => { setMode('register'); setErrorMsg(''); setSuccessMsg(''); }}
              className={`flex-1 py-2 rounded font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                mode === 'register' ? 'bg-[#f2a54a] text-[#08060f]' : 'text-[#c2b8d6] hover:bg-[#2b1f47]/40'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" /> Criar conta
            </button>
          )}

          <button
            type="button"
            onClick={() => { setMode('recover'); setErrorMsg(''); setSuccessMsg(''); }}
            className={`flex-1 py-2 rounded font-semibold flex items-center justify-center gap-1.5 transition-colors ${
              mode === 'recover' ? 'bg-[#f2a54a] text-[#08060f]' : 'text-[#c2b8d6] hover:bg-[#2b1f47]/40'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" /> Recuperar
          </button>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-lg bg-[#8c1d2b]/20 border border-[#dc2626]/50 text-xs text-[#ff8fa0]">
            {errorMsg}
          </div>
        )}
        {successMsg && (
          <div className="mb-4 p-3 rounded-lg bg-[#85dc72]/15 border border-[#85dc72]/50 text-xs text-[#85dc72]">
            {successMsg}
          </div>
        )}

        {/* LOGIN FORM */}
        {mode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#c2b8d6] mb-1">E-mail</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#08060f] border border-[#2b1f47] focus:border-[#f2a54a] rounded-lg text-sm text-[#efe6d2] outline-none"
                placeholder="voce@exemplo.com"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#c2b8d6] mb-1">Senha</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#08060f] border border-[#2b1f47] focus:border-[#f2a54a] rounded-lg text-sm text-[#efe6d2] outline-none"
                placeholder="••••••••"
              />
            </div>
            <button
              type="submit"
              disabled={submitting || !isSupabaseConfigured}
              className="w-full py-3 bg-gradient-to-r from-[#f2a54a] to-[#e0602f] text-[#08060f] font-bold uppercase tracking-wider text-xs rounded-lg hover:scale-[1.01] transition-transform disabled:opacity-40"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              {submitting ? 'Autenticando...' : 'Entrar em Candeia'}
            </button>
          </form>
        )}

        {/* REGISTER FORM (UNLOCKED ONLY) */}
        {mode === 'register' && portalUnlocked && (
          <form onSubmit={handleRegister} className="space-y-3.5">
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#c2b8d6] mb-1">Nome de usuário</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase())}
                className="w-full px-4 py-2 bg-[#08060f] border border-[#2b1f47] focus:border-[#f2a54a] rounded-lg text-sm text-[#efe6d2] outline-none"
                placeholder="ex: viajante_sul (minúsculo, sem espaços)"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#c2b8d6] mb-1">Nome de exibição</label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-4 py-2 bg-[#08060f] border border-[#2b1f47] focus:border-[#f2a54a] rounded-lg text-sm text-[#efe6d2] outline-none"
                placeholder="Seu nome público"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#c2b8d6] mb-1">E-mail</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2 bg-[#08060f] border border-[#2b1f47] focus:border-[#f2a54a] rounded-lg text-sm text-[#efe6d2] outline-none"
                placeholder="voce@exemplo.com"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#c2b8d6] mb-1">Senha</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 bg-[#08060f] border border-[#2b1f47] focus:border-[#f2a54a] rounded-lg text-sm text-[#efe6d2] outline-none"
                placeholder="Mín. 8 caracteres (letras e números)"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#c2b8d6] mb-1">Confirmar senha</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-2 bg-[#08060f] border border-[#2b1f47] focus:border-[#f2a54a] rounded-lg text-sm text-[#efe6d2] outline-none"
              />
            </div>
            <label className="flex items-start gap-2.5 text-xs text-[#c2b8d6]/85 pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5 accent-[#f2a54a]"
              />
              <span>
                Aceito os Termos de Uso e Diretrizes de Convivência de Candeia SMP. Todo novo membro inicia com o cargo padrão <strong>MEMBER</strong>.
              </span>
            </label>
            <button
              type="submit"
              disabled={submitting || !isSupabaseConfigured}
              className="w-full py-3 bg-gradient-to-r from-[#f2a54a] to-[#e0602f] text-[#08060f] font-bold uppercase tracking-wider text-xs rounded-lg hover:scale-[1.01] transition-transform disabled:opacity-40"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              {submitting ? 'Criando conta...' : 'Criar Conta de Membro'}
            </button>
          </form>
        )}

        {/* RECOVER PASSWORD FORM */}
        {mode === 'recover' && (
          <form onSubmit={handleRecover} className="space-y-4">
            <p className="text-xs text-[#c2b8d6]/80">
              Informe o e-mail da sua conta para receber um link seguro de redefinição de senha.
            </p>
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#c2b8d6] mb-1">E-mail</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#08060f] border border-[#2b1f47] focus:border-[#f2a54a] rounded-lg text-sm text-[#efe6d2] outline-none"
                placeholder="voce@exemplo.com"
              />
            </div>
            <button
              type="submit"
              disabled={submitting || !isSupabaseConfigured}
              className="w-full py-3 bg-gradient-to-r from-[#8b3df0] to-[#3b1670] text-white font-bold uppercase tracking-wider text-xs rounded-lg hover:scale-[1.01] transition-transform disabled:opacity-40"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              {submitting ? 'Enviando...' : 'Enviar Link de Recuperação'}
            </button>
          </form>
        )}
      </div>
    </motion.div>
  );
}
