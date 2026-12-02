import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UserPlus, UserCheck, Edit3, Save, Shield, Award, Upload, Image as ImageIcon } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import { races } from '../data/racas';
import { sanitizePlainText, validateImageFile } from '../lib/security';
import type { ProfileRecord, CharacterRecord, CharacterImageRecord, PostRecord } from '../types/platform';
import { Breadcrumb } from '../components/ui/Breadcrumb';

const ALLOWED_ACCENTS = ['#c8a45d', '#f2a54a', '#8b3df0', '#8c1d2b', '#5fcde6', '#85dc72'];

export function ProfilePage() {
  const { username } = useParams<{ username?: string }>();
  const { user, profile: myProfile, hasPermission, refreshProfile } = useAuth();

  const [targetProfile, setTargetProfile] = useState<ProfileRecord | null>(null);
  const [character, setCharacter] = useState<CharacterRecord | null>(null);
  const [charImages, setCharImages] = useState<CharacterImageRecord[]>([]);
  const [posts, setPosts] = useState<PostRecord[]>([]);
  const [followersCount, setFollowersCount] = useState(0);
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(Boolean(supabase));

  // Editing States
  const [editingProfile, setEditingProfile] = useState(false);
  const [editingChar, setEditingChar] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Profile form
  const [pDisplayName, setPDisplayName] = useState('');
  const [pBio, setPBio] = useState('');
  const [pAccent, setPAccent] = useState('#c8a45d');
  const [pShowActivity, setPShowActivity] = useState(true);
  const [pIsPrivate, setPIsPrivate] = useState(false);

  // Character form
  const [cForm, setCForm] = useState<Partial<CharacterRecord>>({});
  const [newMilestone, setNewMilestone] = useState('');

  const isOwnProfile = Boolean(user && targetProfile && user.id === targetProfile.id);
  const canEditProfile = isOwnProfile || hasPermission('manage_users');
  const canEditCharacter = isOwnProfile || hasPermission('edit_characters');

  const loadData = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      let profQuery = supabase.from('profiles').select('*');
      if (username) {
        profQuery = profQuery.eq('username', username.toLowerCase());
      } else if (user?.id) {
        profQuery = profQuery.eq('id', user.id);
      } else {
        setLoading(false);
        return;
      }

      const { data: prof } = await profQuery.maybeSingle();
      if (!prof) {
        setTargetProfile(null);
        setLoading(false);
        return;
      }

      const { data: roleData } = await supabase.from('user_roles').select('role_id').eq('user_id', prof.id).maybeSingle();
      const loadedProf: ProfileRecord = { ...(prof as ProfileRecord), role_id: (roleData?.role_id || 'MEMBER') };
      setTargetProfile(loadedProf);
      setPDisplayName(loadedProf.display_name);
      setPBio(loadedProf.bio);
      setPAccent(loadedProf.accent_color || '#c8a45d');
      setPShowActivity(loadedProf.show_activity_status);
      setPIsPrivate(loadedProf.is_private);

      const [{ data: charData }, { data: postRows }, { count: fCount }] = await Promise.all([
        supabase.from('characters').select('*').eq('user_id', prof.id).maybeSingle(),
        supabase.from('posts').select('*').eq('author_id', prof.id).order('created_at', { ascending: false }).limit(10),
        supabase.from('follows').select('*', { count: 'exact', head: true }).eq('following_id', prof.id),
      ]);

      setFollowersCount(fCount || 0);

      if (charData) {
        const c = charData as CharacterRecord;
        setCharacter(c);
        setCForm(c);
        const { data: imgs } = await supabase
          .from('character_images')
          .select('*')
          .eq('character_id', c.id)
          .order('created_at', { ascending: false });
        setCharImages((imgs as CharacterImageRecord[]) || []);
      }

      setPosts((postRows as PostRecord[]) || []);

      if (user && user.id !== prof.id) {
        const { data: followRow } = await supabase
          .from('follows')
          .select('follower_id')
          .eq('follower_id', user.id)
          .eq('following_id', prof.id)
          .maybeSingle();
        setIsFollowing(Boolean(followRow));
      }
    } finally {
      setLoading(false);
    }
  }, [username, user]);

  useEffect(() => {
    const client = supabase;
    if (!client || (!username && !user?.id)) return;
    let active = true;

    async function fetchProfileData() {
      let profQuery = client!.from('profiles').select('*');
      if (username) {
        profQuery = profQuery.eq('username', username.toLowerCase());
      } else if (user?.id) {
        profQuery = profQuery.eq('id', user.id);
      }
      const { data: prof } = await profQuery.maybeSingle();
      if (!active) return;
      if (!prof) {
        setTargetProfile(null);
        setLoading(false);
        return;
      }

      const { data: roleData } = await client!.from('user_roles').select('role_id').eq('user_id', prof.id).maybeSingle();
      const loadedProf: ProfileRecord = { ...(prof as ProfileRecord), role_id: roleData?.role_id || 'MEMBER' };
      if (!active) return;

      setTargetProfile(loadedProf);
      setPDisplayName(loadedProf.display_name);
      setPBio(loadedProf.bio);
      setPAccent(loadedProf.accent_color || '#c8a45d');
      setPShowActivity(loadedProf.show_activity_status);
      setPIsPrivate(loadedProf.is_private);

      const [{ data: charData }, { data: postRows }, { count: fCount }] = await Promise.all([
        client!.from('characters').select('*').eq('user_id', prof.id).maybeSingle(),
        client!.from('posts').select('*').eq('author_id', prof.id).order('created_at', { ascending: false }).limit(10),
        client!.from('follows').select('*', { count: 'exact', head: true }).eq('following_id', prof.id),
      ]);
      if (!active) return;

      setFollowersCount(fCount || 0);
      if (charData) {
        const c = charData as CharacterRecord;
        setCharacter(c);
        setCForm(c);
        const { data: imgs } = await client!
          .from('character_images')
          .select('*')
          .eq('character_id', c.id)
          .order('created_at', { ascending: false });
        if (active) setCharImages((imgs as CharacterImageRecord[]) || []);
      }
      setPosts((postRows as PostRecord[]) || []);

      if (user && user.id !== prof.id) {
        const { data: followRow } = await client!
          .from('follows')
          .select('follower_id')
          .eq('follower_id', user.id)
          .eq('following_id', prof.id)
          .maybeSingle();
        if (active) setIsFollowing(Boolean(followRow));
      }
      if (active) setLoading(false);
    }

    fetchProfileData();
    return () => { active = false; };
  }, [username, user]);

  if (!username && !user && !loading) {
    return <Navigate to="/entrar" replace />;
  }

  const handleToggleFollow = async () => {
    if (!supabase || !user || !targetProfile || user.id === targetProfile.id) return;
    if (isFollowing) {
      await supabase.from('follows').delete().eq('follower_id', user.id).eq('following_id', targetProfile.id);
      setIsFollowing(false);
      setFollowersCount((c) => Math.max(0, c - 1));
    } else {
      await supabase.from('follows').insert({ follower_id: user.id, following_id: targetProfile.id });
      await supabase.from('notifications').insert({
        user_id: targetProfile.id,
        actor_id: user.id,
        type: 'follow',
        title: `${myProfile?.display_name || 'Um viajante'} começou a seguir você`,
        link: `/perfil/${myProfile?.username || ''}`,
      });
      setIsFollowing(true);
      setFollowersCount((c) => c + 1);
    }
  };

  const handleUploadProfileMedia = async (file: File, bucket: 'avatars' | 'banners') => {
    if (!supabase || !targetProfile) return;
    setErrorMsg('');
    const err = await validateImageFile(file, bucket === 'avatars' ? 3 * 1024 * 1024 : 5 * 1024 * 1024);
    if (err) { setErrorMsg(err); return; }

    const ext = file.name.split('.').pop() || 'png';
    const path = `${targetProfile.id}/${bucket}_${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage.from(bucket).upload(path, file, { upsert: true });
    if (upErr) { setErrorMsg(upErr.message); return; }

    const { data: pub } = supabase.storage.from(bucket).getPublicUrl(path);
    const field = bucket === 'avatars' ? 'avatar_url' : 'banner_url';
    await supabase.from('profiles').update({ [field]: pub.publicUrl }).eq('id', targetProfile.id);
    setStatusMsg(bucket === 'avatars' ? 'Foto de perfil atualizada!' : 'Capa atualizada!');
    await loadData();
    if (isOwnProfile) await refreshProfile();
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !targetProfile) return;
    setErrorMsg('');
    const { error } = await supabase
      .from('profiles')
      .update({
        display_name: sanitizePlainText(pDisplayName, 40),
        bio: sanitizePlainText(pBio, 500),
        accent_color: ALLOWED_ACCENTS.includes(pAccent) ? pAccent : '#c8a45d',
        show_activity_status: pShowActivity,
        is_private: pIsPrivate,
        updated_at: new Date().toISOString(),
      })
      .eq('id', targetProfile.id);
    if (error) { setErrorMsg(error.message); return; }
    setEditingProfile(false);
    setStatusMsg('Perfil atualizado com sucesso!');
    await loadData();
    if (isOwnProfile) await refreshProfile();
  };

  const handleSaveCharacter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !targetProfile) return;
    setErrorMsg('');

    const payload = {
      user_id: targetProfile.id,
      first_name: sanitizePlainText(cForm.first_name || '', 60),
      last_name: sanitizePlainText(cForm.last_name || '', 60),
      nickname: sanitizePlainText(cForm.nickname || '', 50),
      race_slug: cForm.race_slug || null,
      apparent_age: sanitizePlainText(cForm.apparent_age || '', 30),
      real_age: sanitizePlainText(cForm.real_age || '', 30),
      gender: sanitizePlainText(cForm.gender || '', 30),
      kingdom_origin: sanitizePlainText(cForm.kingdom_origin || '', 80),
      profession: sanitizePlainText(cForm.profession || '', 80),
      character_class: sanitizePlainText(cForm.character_class || '', 80),
      backstory: sanitizePlainText(cForm.backstory || '', 6000),
      personality: sanitizePlainText(cForm.personality || '', 2000),
      appearance: sanitizePlainText(cForm.appearance || '', 2000),
      abilities: sanitizePlainText(cForm.abilities || '', 2000),
      magic_affinity: sanitizePlainText(cForm.magic_affinity || '', 120),
      equipment: sanitizePlainText(cForm.equipment || '', 2000),
      important_relations: sanitizePlainText(cForm.important_relations || '', 2000),
      milestones: cForm.milestones || [],
      updated_by: user?.id || null,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase.from('characters').upsert(payload, { onConflict: 'user_id' });
    if (error) { setErrorMsg(error.message); return; }

    if (!isOwnProfile && user) {
      await supabase.from('audit_logs').insert({
        actor_id: user.id,
        action: 'ADMIN_CHARACTER_EDITED',
        target_table: 'characters',
        target_id: targetProfile.id,
        details: { target_username: targetProfile.username },
      });
    }

    setEditingChar(false);
    setStatusMsg('Ficha de personagem salva!');
    await loadData();
  };

  const handleUploadCharacterImage = async (file: File) => {
    if (!supabase || !character || !targetProfile) return;
    const err = await validateImageFile(file, 5 * 1024 * 1024);
    if (err) { setErrorMsg(err); return; }

    const ext = file.name.split('.').pop() || 'png';
    const path = `${targetProfile.id}/char_${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage.from('characters').upload(path, file);
    if (upErr) { setErrorMsg(upErr.message); return; }

    const { data: pub } = supabase.storage.from('characters').getPublicUrl(path);
    await supabase.from('character_images').insert({
      character_id: character.id,
      user_id: targetProfile.id,
      image_url: pub.publicUrl,
      caption: sanitizePlainText(file.name, 100),
    });
    setStatusMsg('Imagem adicionada à ficha do personagem!');
    await loadData();
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-32 text-center text-[#c2b8d6]">
        Consultando arquivos do viajante...
      </div>
    );
  }

  if (!targetProfile) {
    return (
      <div className="min-h-screen pt-32 px-4 text-center">
        <h1 className="text-3xl stone-text mb-3" style={{ fontFamily: 'Cinzel Decorative, serif' }}>Perfil não encontrado</h1>
        <p className="text-sm text-[#c2b8d6] mb-6">Este viajante não existe ou seu perfil está privado.</p>
        <Link to="/comunidade" className="px-5 py-2.5 rounded bg-[#f2a54a] text-[#08060f] text-xs font-bold uppercase">Voltar à Comunidade</Link>
      </div>
    );
  }

  const raceInfo = races.find((r) => r.slug === character?.race_slug);
  const accent = targetProfile.accent_color || '#c8a45d';

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen pt-24 pb-20 px-4">
      <div className="max-w-6xl mx-auto">
        <Breadcrumb items={[
          { label: 'Início', path: '/' },
          { label: 'Comunidade', path: '/comunidade' },
          { label: `@${targetProfile.username}` },
        ]} />

        {errorMsg && <div className="mb-4 p-3 rounded bg-[#8c1d2b]/20 border border-[#dc2626]/50 text-xs text-[#ff8fa0]">{errorMsg}</div>}
        {statusMsg && <div className="mb-4 p-3 rounded bg-[#85dc72]/15 border border-[#85dc72]/50 text-xs text-[#85dc72]">{statusMsg}</div>}

        {/* CABEÇALHO DO PERFIL */}
        <div className="bg-[#130e22] border rounded-2xl overflow-hidden shadow-2xl mb-10" style={{ borderColor: accent + '50' }}>
          {/* Cover Banner */}
          <div className="relative h-44 sm:h-60 bg-gradient-to-r from-[#0d0918] via-[#1c112d] to-[#08060f]">
            {targetProfile.banner_url && (
              <img src={targetProfile.banner_url} alt="Capa do perfil" className="w-full h-full object-cover" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#130e22] via-transparent to-black/30" />
            {canEditProfile && (
              <label className="absolute top-4 right-4 cursor-pointer px-3 py-1.5 rounded bg-black/75 border border-[#2b1f47] hover:border-[#f2a54a] text-xs text-[#efe6d2] flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" /> Alterar Capa
                <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => e.target.files?.[0] && handleUploadProfileMedia(e.target.files[0], 'banners')} />
              </label>
            )}
          </div>

          {/* Profile Info Row */}
          <div className="px-6 sm:px-10 pb-8 -mt-14 relative z-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div className="flex items-end gap-4">
                <div className="relative w-28 h-28 rounded-2xl overflow-hidden border-4 bg-[#08060f] shadow-xl shrink-0" style={{ borderColor: accent }}>
                  {targetProfile.avatar_url ? (
                    <img src={targetProfile.avatar_url} alt={targetProfile.display_name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-3xl font-bold" style={{ color: accent, fontFamily: 'Cinzel, serif' }}>
                      {targetProfile.display_name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  {canEditProfile && (
                    <label className="absolute inset-x-0 bottom-0 bg-black/75 py-1 text-[10px] text-center text-[#efe6d2] cursor-pointer hover:text-[#f2a54a]">
                      Foto
                      <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => e.target.files?.[0] && handleUploadProfileMedia(e.target.files[0], 'avatars')} />
                    </label>
                  )}
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h1 className="text-2xl sm:text-3xl font-bold text-[#efe6d2]" style={{ fontFamily: 'Cinzel, serif' }}>
                      {targetProfile.display_name}
                    </h1>
                    {/* Cargo administrativo do site (separado da hierarquia narrativa do RP) */}
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider bg-[#08060f] border border-[#2b1f47] text-[#c8a45d] flex items-center gap-1" title="Cargo na plataforma (não representa cargo no RP)">
                      <Shield className="w-3 h-3" /> {targetProfile.role_id || 'MEMBER'}
                    </span>
                  </div>
                  <p className="text-xs text-[#c2b8d6]/70 font-mono">
                    @{targetProfile.username} · ID {targetProfile.public_id} · {followersCount} seguidores
                  </p>
                  <p className="text-[11px] text-[#c2b8d6]/50 mt-0.5">
                    Na comunidade desde {new Date(targetProfile.created_at).toLocaleDateString('pt-BR')}
                    {targetProfile.show_activity_status && ' · Atividade visível'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {!isOwnProfile && user && (
                  <button
                    onClick={handleToggleFollow}
                    className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all ${
                      isFollowing
                        ? 'bg-[#2b1f47] text-[#efe6d2]'
                        : 'bg-[#f2a54a] text-[#08060f]'
                    }`}
                  >
                    {isFollowing ? <><UserCheck className="w-4 h-4" /> Seguindo</> : <><UserPlus className="w-4 h-4" /> Seguir</>}
                  </button>
                )}
                {canEditProfile && (
                  <button
                    onClick={() => setEditingProfile((v) => !v)}
                    className="px-4 py-2 rounded-lg border border-[#2b1f47] hover:border-[#f2a54a] text-xs text-[#efe6d2] flex items-center gap-1.5"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Editar Perfil
                  </button>
                )}
              </div>
            </div>

            {targetProfile.bio && !editingProfile && (
              <p className="text-sm text-[#efe6d2]/85 leading-relaxed max-w-3xl" style={{ fontFamily: 'Spectral, serif' }}>
                {targetProfile.bio}
              </p>
            )}

            {/* Edit Profile Form */}
            {editingProfile && canEditProfile && (
              <form onSubmit={handleSaveProfile} className="mt-4 p-5 rounded-xl bg-[#08060f] border border-[#2b1f47] space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#c2b8d6] mb-1">Nome de exibição</label>
                    <input value={pDisplayName} onChange={(e) => setPDisplayName(e.target.value)} className="w-full px-3 py-2 bg-[#130e22] border border-[#2b1f47] rounded text-sm text-[#efe6d2]" required />
                  </div>
                  <div>
                    <label className="block text-xs text-[#c2b8d6] mb-1">Cor de destaque</label>
                    <div className="flex gap-2 items-center pt-1">
                      {ALLOWED_ACCENTS.map((col) => (
                        <button type="button" key={col} onClick={() => setPAccent(col)} className={`w-6 h-6 rounded-full border-2 ${pAccent === col ? 'border-white scale-110' : 'border-transparent'}`} style={{ backgroundColor: col }} />
                      ))}
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-[#c2b8d6] mb-1">Biografia</label>
                  <textarea value={pBio} onChange={(e) => setPBio(e.target.value)} rows={3} maxLength={500} className="w-full px-3 py-2 bg-[#130e22] border border-[#2b1f47] rounded text-sm text-[#efe6d2]" />
                </div>
                <div className="flex flex-wrap gap-6 text-xs text-[#c2b8d6]">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={pShowActivity} onChange={(e) => setPShowActivity(e.target.checked)} className="accent-[#f2a54a]" />
                    Mostrar status de atividade
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={pIsPrivate} onChange={(e) => setPIsPrivate(e.target.checked)} className="accent-[#f2a54a]" />
                    Perfil privado
                  </label>
                </div>
                <div className="flex gap-2">
                  <button type="submit" className="px-4 py-2 rounded bg-[#f2a54a] text-[#08060f] text-xs font-bold uppercase flex items-center gap-1">
                    <Save className="w-3.5 h-3.5" /> Salvar Perfil
                  </button>
                  <button type="button" onClick={() => setEditingProfile(false)} className="px-4 py-2 rounded border border-[#2b1f47] text-xs text-[#c2b8d6]">
                    Cancelar
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* FICHA DO PERSONAGEM NO RP */}
        <section className="bg-[#130e22] border border-[#2b1f47] rounded-2xl p-6 sm:p-8 shadow-xl mb-10">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-6 border-b border-[#2b1f47]/60">
            <div>
              <span className="text-xs uppercase tracking-[0.3em] text-[#c8a45d] font-semibold block mb-1" style={{ fontFamily: 'Cinzel, serif' }}>
                Identidade em Candeia (RP)
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold stone-text" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
                {[character?.first_name, character?.last_name].filter(Boolean).join(' ') || 'Personagem Sem Registro'}
                {character?.nickname ? ` "${character.nickname}"` : ''}
              </h2>
            </div>

            {canEditCharacter && (
              <button
                onClick={() => setEditingChar((v) => !v)}
                className="px-4 py-2 rounded-lg bg-[#08060f] border border-[#c8a45d]/50 text-xs text-[#f2a54a] hover:bg-[#f2a54a]/10 flex items-center gap-1.5"
              >
                <Edit3 className="w-3.5 h-3.5" /> {editingChar ? 'Fechar Edição' : 'Editar Ficha do Personagem'}
              </button>
            )}
          </div>

          {!editingChar ? (
            <div className="space-y-8">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                <div className="p-3.5 rounded-lg bg-[#08060f] border border-[#2b1f47]">
                  <span className="text-[11px] uppercase tracking-wider text-[#c2b8d6]/60 block">Raça</span>
                  <span className="font-bold" style={{ color: raceInfo?.color || '#efe6d2' }}>{raceInfo?.name || 'Não definida'}</span>
                </div>
                <div className="p-3.5 rounded-lg bg-[#08060f] border border-[#2b1f47]">
                  <span className="text-[11px] uppercase tracking-wider text-[#c2b8d6]/60 block">Classe / Especialização</span>
                  <span className="font-semibold text-[#efe6d2]">{character?.character_class || '—'}</span>
                </div>
                <div className="p-3.5 rounded-lg bg-[#08060f] border border-[#2b1f47]">
                  <span className="text-[11px] uppercase tracking-wider text-[#c2b8d6]/60 block">Profissão</span>
                  <span className="font-semibold text-[#efe6d2]">{character?.profession || '—'}</span>
                </div>
                <div className="p-3.5 rounded-lg bg-[#08060f] border border-[#2b1f47]">
                  <span className="text-[11px] uppercase tracking-wider text-[#c2b8d6]/60 block">Reino de Origem</span>
                  <span className="font-semibold text-[#efe6d2]">{character?.kingdom_origin || '—'}</span>
                </div>
                <div className="p-3.5 rounded-lg bg-[#08060f] border border-[#2b1f47]">
                  <span className="text-[11px] uppercase tracking-wider text-[#c2b8d6]/60 block">Idade Aparente</span>
                  <span className="font-semibold text-[#efe6d2]">{character?.apparent_age || '—'}</span>
                </div>
                <div className="p-3.5 rounded-lg bg-[#08060f] border border-[#2b1f47]">
                  <span className="text-[11px] uppercase tracking-wider text-[#c2b8d6]/60 block">Idade Real</span>
                  <span className="font-semibold text-[#efe6d2]">{character?.real_age || 'Desconhecida'}</span>
                </div>
                <div className="p-3.5 rounded-lg bg-[#08060f] border border-[#2b1f47]">
                  <span className="text-[11px] uppercase tracking-wider text-[#c2b8d6]/60 block">Gênero</span>
                  <span className="font-semibold text-[#efe6d2]">{character?.gender || '—'}</span>
                </div>
                <div className="p-3.5 rounded-lg bg-[#08060f] border border-[#2b1f47]">
                  <span className="text-[11px] uppercase tracking-wider text-[#c2b8d6]/60 block">Afinidade Mágica</span>
                  <span className="font-semibold text-[#b57bff]">{character?.magic_affinity || '—'}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm" style={{ fontFamily: 'Spectral, serif' }}>
                <div className="p-5 rounded-xl bg-[#08060f]/80 border border-[#2b1f47]">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#c8a45d] mb-2" style={{ fontFamily: 'Cinzel, serif' }}>História</h3>
                  <p className="text-[#efe6d2]/85 whitespace-pre-line">{character?.backstory || 'Memórias ainda fragmentadas...'}</p>
                </div>
                <div className="p-5 rounded-xl bg-[#08060f]/80 border border-[#2b1f47]">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#c8a45d] mb-2" style={{ fontFamily: 'Cinzel, serif' }}>Personalidade &amp; Aparência</h3>
                  <p className="text-[#efe6d2]/85 mb-3"><strong>Personalidade:</strong> {character?.personality || '—'}</p>
                  <p className="text-[#efe6d2]/85"><strong>Aparência:</strong> {character?.appearance || '—'}</p>
                </div>
                <div className="p-5 rounded-xl bg-[#08060f]/80 border border-[#2b1f47]">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#c8a45d] mb-2" style={{ fontFamily: 'Cinzel, serif' }}>Habilidades &amp; Equipamentos</h3>
                  <p className="text-[#efe6d2]/85 mb-3"><strong>Habilidades:</strong> {character?.abilities || '—'}</p>
                  <p className="text-[#efe6d2]/85"><strong>Equipamentos:</strong> {character?.equipment || '—'}</p>
                </div>
                <div className="p-5 rounded-xl bg-[#08060f]/80 border border-[#2b1f47]">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#c8a45d] mb-2" style={{ fontFamily: 'Cinzel, serif' }}>Relações &amp; Acontecimentos</h3>
                  <p className="text-[#efe6d2]/85 mb-3">{character?.important_relations || 'Nenhuma relação registrada.'}</p>
                  {(character?.milestones || []).length > 0 && (
                    <ul className="space-y-1 text-xs text-[#f2a54a]">
                      {character!.milestones.map((m, i) => (
                        <li key={i} className="flex items-center gap-1.5"><Award className="w-3.5 h-3.5" /> {m.title}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Galeria do Personagem */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#c8a45d] flex items-center gap-2" style={{ fontFamily: 'Cinzel, serif' }}>
                    <ImageIcon className="w-4 h-4" /> Imagens do Personagem
                  </h3>
                  {canEditCharacter && (
                    <label className="cursor-pointer px-3 py-1.5 rounded bg-[#08060f] border border-[#2b1f47] hover:border-[#f2a54a] text-xs text-[#efe6d2]">
                      + Enviar Imagem
                      <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => e.target.files?.[0] && handleUploadCharacterImage(e.target.files[0])} />
                    </label>
                  )}
                </div>
                {charImages.length === 0 ? (
                  <p className="text-xs text-[#c2b8d6]/50 italic">Nenhuma imagem adicionada.</p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {charImages.map((img) => (
                      <div key={img.id} className="aspect-[3/4] rounded-lg overflow-hidden border border-[#2b1f47] bg-[#08060f]">
                        <img src={img.image_url} alt={img.caption} className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSaveCharacter} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input placeholder="Nome do personagem" value={cForm.first_name || ''} onChange={(e) => setCForm({ ...cForm, first_name: e.target.value })} className="px-3 py-2 bg-[#08060f] border border-[#2b1f47] rounded text-sm text-[#efe6d2]" />
                <input placeholder="Sobrenome" value={cForm.last_name || ''} onChange={(e) => setCForm({ ...cForm, last_name: e.target.value })} className="px-3 py-2 bg-[#08060f] border border-[#2b1f47] rounded text-sm text-[#efe6d2]" />
                <input placeholder="Apelido" value={cForm.nickname || ''} onChange={(e) => setCForm({ ...cForm, nickname: e.target.value })} className="px-3 py-2 bg-[#08060f] border border-[#2b1f47] rounded text-sm text-[#efe6d2]" />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <select value={cForm.race_slug || ''} onChange={(e) => setCForm({ ...cForm, race_slug: e.target.value })} className="px-3 py-2 bg-[#08060f] border border-[#2b1f47] rounded text-sm text-[#efe6d2]">
                  <option value="">Selecionar Raça...</option>
                  {races.map((r) => <option key={r.slug} value={r.slug}>{r.name}</option>)}
                </select>
                <input placeholder="Idade aparente" value={cForm.apparent_age || ''} onChange={(e) => setCForm({ ...cForm, apparent_age: e.target.value })} className="px-3 py-2 bg-[#08060f] border border-[#2b1f47] rounded text-sm text-[#efe6d2]" />
                <input placeholder="Idade real (se conhecida)" value={cForm.real_age || ''} onChange={(e) => setCForm({ ...cForm, real_age: e.target.value })} className="px-3 py-2 bg-[#08060f] border border-[#2b1f47] rounded text-sm text-[#efe6d2]" />
                <input placeholder="Gênero" value={cForm.gender || ''} onChange={(e) => setCForm({ ...cForm, gender: e.target.value })} className="px-3 py-2 bg-[#08060f] border border-[#2b1f47] rounded text-sm text-[#efe6d2]" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input placeholder="Reino de origem" value={cForm.kingdom_origin || ''} onChange={(e) => setCForm({ ...cForm, kingdom_origin: e.target.value })} className="px-3 py-2 bg-[#08060f] border border-[#2b1f47] rounded text-sm text-[#efe6d2]" />
                <input placeholder="Profissão" value={cForm.profession || ''} onChange={(e) => setCForm({ ...cForm, profession: e.target.value })} className="px-3 py-2 bg-[#08060f] border border-[#2b1f47] rounded text-sm text-[#efe6d2]" />
                <input placeholder="Classe / Especialização" value={cForm.character_class || ''} onChange={(e) => setCForm({ ...cForm, character_class: e.target.value })} className="px-3 py-2 bg-[#08060f] border border-[#2b1f47] rounded text-sm text-[#efe6d2]" />
                <input placeholder="Afinidade mágica" value={cForm.magic_affinity || ''} onChange={(e) => setCForm({ ...cForm, magic_affinity: e.target.value })} className="px-3 py-2 bg-[#08060f] border border-[#2b1f47] rounded text-sm text-[#efe6d2]" />
              </div>
              <textarea rows={4} placeholder="História do personagem..." value={cForm.backstory || ''} onChange={(e) => setCForm({ ...cForm, backstory: e.target.value })} className="w-full px-3 py-2 bg-[#08060f] border border-[#2b1f47] rounded text-sm text-[#efe6d2]" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <textarea rows={3} placeholder="Personalidade" value={cForm.personality || ''} onChange={(e) => setCForm({ ...cForm, personality: e.target.value })} className="px-3 py-2 bg-[#08060f] border border-[#2b1f47] rounded text-sm text-[#efe6d2]" />
                <textarea rows={3} placeholder="Aparência" value={cForm.appearance || ''} onChange={(e) => setCForm({ ...cForm, appearance: e.target.value })} className="px-3 py-2 bg-[#08060f] border border-[#2b1f47] rounded text-sm text-[#efe6d2]" />
                <textarea rows={3} placeholder="Habilidades" value={cForm.abilities || ''} onChange={(e) => setCForm({ ...cForm, abilities: e.target.value })} className="px-3 py-2 bg-[#08060f] border border-[#2b1f47] rounded text-sm text-[#efe6d2]" />
                <textarea rows={3} placeholder="Equipamentos" value={cForm.equipment || ''} onChange={(e) => setCForm({ ...cForm, equipment: e.target.value })} className="px-3 py-2 bg-[#08060f] border border-[#2b1f47] rounded text-sm text-[#efe6d2]" />
              </div>
              <textarea rows={2} placeholder="Relações importantes" value={cForm.important_relations || ''} onChange={(e) => setCForm({ ...cForm, important_relations: e.target.value })} className="w-full px-3 py-2 bg-[#08060f] border border-[#2b1f47] rounded text-sm text-[#efe6d2]" />
              <div className="flex gap-2">
                <input placeholder="Adicionar conquista ou marco importante..." value={newMilestone} onChange={(e) => setNewMilestone(e.target.value)} className="flex-1 px-3 py-2 bg-[#08060f] border border-[#2b1f47] rounded text-sm text-[#efe6d2]" />
                <button
                  type="button"
                  onClick={() => {
                    if (!newMilestone.trim()) return;
                    setCForm({ ...cForm, milestones: [...(cForm.milestones || []), { title: sanitizePlainText(newMilestone, 100) }] });
                    setNewMilestone('');
                  }}
                  className="px-4 py-2 rounded bg-[#2b1f47] text-[#efe6d2]"
                >
                  + Marco
                </button>
              </div>
              <button type="submit" className="px-6 py-2.5 rounded bg-[#f2a54a] text-[#08060f] font-bold uppercase tracking-wider">
                Salvar Ficha Completa
              </button>
            </form>
          )}
        </section>

        {/* PUBLICAÇÕES DO MEMBRO */}
        <section>
          <h2 className="text-xl font-bold stone-text mb-4" style={{ fontFamily: 'Cinzel, serif' }}>
            Crônicas e Publicações Recentes
          </h2>
          {posts.length === 0 ? (
            <p className="text-sm text-[#c2b8d6]/60 italic">Nenhuma publicação feita ainda.</p>
          ) : (
            <div className="space-y-4">
              {posts.map((p) => (
                <div key={p.id} className="p-5 rounded-xl bg-[#130e22] border border-[#2b1f47]">
                  <div className="flex items-center justify-between text-xs text-[#c2b8d6]/60 mb-2">
                    <span className="text-[#f2a54a] font-semibold">{p.category}</span>
                    <span>{new Date(p.created_at).toLocaleDateString('pt-BR')}</span>
                  </div>
                  {p.title && <h3 className="text-lg font-bold text-[#efe6d2] mb-1">{p.title}</h3>}
                  <p className="text-sm text-[#efe6d2]/85 whitespace-pre-line">{p.content}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </motion.div>
  );
}
