import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MessageSquare, Heart, Flame, Sword, Eye, Bookmark, Share2, Flag,
  Search, Pin, Trash2, Upload, Send, Newspaper
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import { checkRateLimit, sanitizePlainText, validateImageFile } from '../lib/security';
import type { PostRecord, CommentRecord, NewsRecord, ReactionType, ProfileRecord } from '../types/platform';
import { Breadcrumb } from '../components/ui/Breadcrumb';

const POST_CATEGORIES = [
  'Todas',
  'História de Personagem',
  'Relato de Aventura',
  'Teoria da Lore',
  'Arte / Construção',
  'Descoberta',
  'Acontecimento RP',
  'Evento',
  'Notícia',
];

const REACTIONS: Array<{ type: ReactionType; label: string; icon: typeof Heart }> = [
  { type: 'like', label: 'Curtir', icon: Heart },
  { type: 'candle', label: 'Chama', icon: Flame },
  { type: 'sword', label: 'Glória', icon: Sword },
  { type: 'eye', label: 'Mistério', icon: Eye },
  { type: 'bookmark', label: 'Salvar', icon: Bookmark },
];

interface ReactionRow {
  post_id: string;
  user_id: string;
  reaction_type: ReactionType;
}

export function CommunityPage() {
  const { user, profile, hasPermission } = useAuth();
  const [posts, setPosts] = useState<PostRecord[]>([]);
  const [commentsByPost, setCommentsByPost] = useState<Record<string, CommentRecord[]>>({});
  const [reactions, setReactions] = useState<ReactionRow[]>([]);
  const [latestNews, setLatestNews] = useState<NewsRecord[]>([]);
  const [userResults, setUserResults] = useState<ProfileRecord[]>([]);
  const [loading, setLoading] = useState(Boolean(supabase));

  const [categoryFilter, setCategoryFilter] = useState('Todas');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlySaved, setOnlySaved] = useState(false);

  // Composer
  const [newCategory, setNewCategory] = useState('Acontecimento RP');
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newVisibility, setNewVisibility] = useState<'public' | 'followers'>('public');
  const [newImageUrl, setNewImageUrl] = useState<string | null>(null);
  const [posting, setPosting] = useState(false);
  const [feedback, setFeedback] = useState('');

  // Comments & Reports
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({});
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [replyTo, setReplyTo] = useState<Record<string, string | null>>({});
  const [reportTarget, setReportTarget] = useState<{ type: 'post' | 'comment'; id: string } | null>(null);
  const [reportReason, setReportReason] = useState('');

  const loadFeed = useCallback(async () => {
    if (!supabase) { setLoading(false); return; }
    setLoading(true);
    try {
      const [{ data: postRows }, { data: reactRows }, { data: newsRows }] = await Promise.all([
        supabase
          .from('posts')
          .select('*, author:profiles!posts_author_id_fkey(*)')
          .order('is_pinned', { ascending: false })
          .order('created_at', { ascending: false })
          .limit(50),
        supabase.from('reactions').select('post_id, user_id, reaction_type'),
        supabase
          .from('news')
          .select('*')
          .eq('status', 'publicado')
          .order('published_at', { ascending: false })
          .limit(3),
      ]);

      setPosts((postRows as unknown as PostRecord[]) || []);
      setReactions((reactRows as ReactionRow[]) || []);
      setLatestNews((newsRows as NewsRecord[]) || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const client = supabase;
    if (!client) return;
    let active = true;
    Promise.all([
      client
        .from('posts')
        .select('*, author:profiles!posts_author_id_fkey(*)')
        .order('is_pinned', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(50),
      client.from('reactions').select('post_id, user_id, reaction_type'),
      client
        .from('news')
        .select('*')
        .eq('status', 'publicado')
        .order('published_at', { ascending: false })
        .limit(3),
    ]).then(([{ data: postRows }, { data: reactRows }, { data: newsRows }]) => {
      if (!active) return;
      setPosts((postRows as unknown as PostRecord[]) || []);
      setReactions((reactRows as ReactionRow[]) || []);
      setLatestNews((newsRows as NewsRecord[]) || []);
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  // Search users dynamically
  useEffect(() => {
    const client = supabase;
    const q = searchQuery.trim();
    if (!client || !q) return;
    let active = true;
    const timer = setTimeout(async () => {
      const { data } = await client
        .from('profiles')
        .select('*')
        .or(`username.ilike.%${q}%,display_name.ilike.%${q}%`)
        .limit(5);
      if (active) setUserResults((data as ProfileRecord[]) || []);
    }, 300);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchQuery]);

  const handleImageUpload = async (file: File) => {
    if (!supabase || !user) return;
    const err = await validateImageFile(file, 5 * 1024 * 1024);
    if (err) { setFeedback(err); return; }

    const ext = file.name.split('.').pop() || 'png';
    const path = `${user.id}/post_${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from('community').upload(path, file);
    if (error) { setFeedback(error.message); return; }
    const { data } = supabase.storage.from('community').getPublicUrl(path);
    setNewImageUrl(data.publicUrl);
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !user) return;

    const rl = checkRateLimit('create_post', 4, 60_000);
    if (!rl.allowed) {
      setFeedback(`Limite de frequência atingido. Aguarde ${rl.waitSeconds}s.`);
      return;
    }

    const cleanContent = sanitizePlainText(newContent, 4000);
    if (!cleanContent) return;

    setPosting(true);
    const { error } = await supabase.from('posts').insert({
      author_id: user.id,
      category: newCategory,
      title: sanitizePlainText(newTitle, 140),
      content: cleanContent,
      image_url: newImageUrl,
      visibility: newVisibility,
    });
    setPosting(false);
    if (error) { setFeedback(error.message); return; }

    setNewTitle('');
    setNewContent('');
    setNewImageUrl(null);
    setFeedback('Crônica publicada na Comunidade!');
    await loadFeed();
  };

  const toggleReaction = async (post: PostRecord, type: ReactionType) => {
    if (!supabase || !user) return;
    const exists = reactions.some((r) => r.post_id === post.id && r.user_id === user.id && r.reaction_type === type);
    if (exists) {
      await supabase.from('reactions').delete().eq('post_id', post.id).eq('user_id', user.id).eq('reaction_type', type);
      setReactions((prev) => prev.filter((r) => !(r.post_id === post.id && r.user_id === user.id && r.reaction_type === type)));
    } else {
      await supabase.from('reactions').insert({ post_id: post.id, user_id: user.id, reaction_type: type });
      setReactions((prev) => [...prev, { post_id: post.id, user_id: user.id, reaction_type: type }]);
      if (post.author_id !== user.id && type !== 'bookmark') {
        await supabase.from('notifications').insert({
          user_id: post.author_id,
          actor_id: user.id,
          type: 'reaction',
          title: `${profile?.display_name || 'Alguém'} reagiu à sua publicação`,
          link: '/comunidade',
        });
      }
    }
  };

  const loadComments = async (postId: string) => {
    if (!supabase) return;
    const { data } = await supabase
      .from('comments')
      .select('*, author:profiles!comments_author_id_fkey(*)')
      .eq('post_id', postId)
      .order('created_at', { ascending: true });
    setCommentsByPost((prev) => ({ ...prev, [postId]: (data as unknown as CommentRecord[]) || [] }));
  };

  const handleToggleComments = (postId: string) => {
    const next = !expandedComments[postId];
    setExpandedComments((prev) => ({ ...prev, [postId]: next }));
    if (next) loadComments(postId);
  };

  const handleSendComment = async (post: PostRecord) => {
    if (!supabase || !user) return;
    const text = sanitizePlainText(commentDrafts[post.id] || '', 1500);
    if (!text) return;

    const rl = checkRateLimit('comment', 8, 60_000);
    if (!rl.allowed) {
      setFeedback(`Aguarde ${rl.waitSeconds}s antes de comentar novamente.`);
      return;
    }

    const { error } = await supabase.from('comments').insert({
      post_id: post.id,
      author_id: user.id,
      parent_id: replyTo[post.id] || null,
      content: text,
    });
    if (error) { setFeedback(error.message); return; }

    if (post.author_id !== user.id) {
      await supabase.from('notifications').insert({
        user_id: post.author_id,
        actor_id: user.id,
        type: 'comment',
        title: `${profile?.display_name || 'Um membro'} comentou em sua publicação`,
        body: text.slice(0, 90),
        link: '/comunidade',
      });
    }

    setCommentDrafts((prev) => ({ ...prev, [post.id]: '' }));
    setReplyTo((prev) => ({ ...prev, [post.id]: null }));
    await loadComments(post.id);
  };

  const handleDeletePost = async (postId: string) => {
    if (!supabase) return;
    await supabase.from('posts').delete().eq('id', postId);
    setPosts((prev) => prev.filter((p) => p.id !== postId));
  };

  const handleTogglePin = async (post: PostRecord) => {
    if (!supabase || !hasPermission('moderate_content')) return;
    await supabase.from('posts').update({ is_pinned: !post.is_pinned }).eq('id', post.id);
    await loadFeed();
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !user || !reportTarget) return;
    const clean = sanitizePlainText(reportReason, 240);
    if (clean.length < 3) return;
    await supabase.from('reports').insert({
      reporter_id: user.id,
      target_type: reportTarget.type,
      target_id: reportTarget.id,
      reason: clean,
    });
    setReportTarget(null);
    setReportReason('');
    setFeedback('Denúncia enviada à moderação.');
  };

  const filteredPosts = posts.filter((p) => {
    const matchCat = categoryFilter === 'Todas' || p.category === categoryFilter;
    const matchQuery =
      !searchQuery.trim() ||
      p.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.author?.display_name || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchSaved =
      !onlySaved ||
      (user && reactions.some((r) => r.post_id === p.id && r.user_id === user.id && r.reaction_type === 'bookmark'));
    return matchCat && matchQuery && matchSaved;
  });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen pt-24 pb-20 px-4">
      <div className="max-w-6xl mx-auto">
        <Breadcrumb items={[
          { label: 'Início', path: '/' },
          { label: 'Comunidade' },
        ]} />

        <div className="text-center mb-10">
          <span className="text-xs uppercase tracking-[0.35em] text-[#f2a54a] font-semibold block mb-2" style={{ fontFamily: 'Cinzel, serif' }}>
            Taverna, Relatos e Crônicas
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold stone-text mb-3" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
            Comunidade de Candeia
          </h1>
          <p className="text-base text-[#c2b8d6] max-w-2xl mx-auto" style={{ fontFamily: 'Spectral, serif' }}>
            Compartilhe acontecimentos do seu personagem, descobertas do continente, teorias sobre o Véu e interaja com outros membros.
          </p>
        </div>

        {/* DESTAQUE DO JORNAL NA COMUNIDADE */}
        {latestNews.length > 0 && (
          <section className="mb-10 p-6 rounded-2xl bg-[#130e22] border border-[#c8a45d]/40 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold uppercase tracking-widest text-[#c8a45d] flex items-center gap-2" style={{ fontFamily: 'Cinzel, serif' }}>
                <Newspaper className="w-4 h-4" /> Últimas de O Jornal de Candeia
              </h2>
              <Link to="/jornal" className="text-xs text-[#f2a54a] hover:underline">Ver Jornal completo →</Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {latestNews.map((item) => (
                <Link key={item.id} to={`/jornal/${item.slug}`} className="p-4 rounded-xl bg-[#08060f] border border-[#2b1f47] hover:border-[#c8a45d] transition-colors">
                  <span className="text-[10px] font-mono uppercase text-[#f2a54a]">{item.category_slug}</span>
                  <h3 className="text-sm font-bold text-[#efe6d2] mt-1 line-clamp-2" style={{ fontFamily: 'Cinzel, serif' }}>{item.title}</h3>
                  {item.subtitle && <p className="text-xs text-[#c2b8d6]/70 mt-1 line-clamp-2">{item.subtitle}</p>}
                </Link>
              ))}
            </div>
          </section>
        )}

        {feedback && (
          <div className="mb-6 p-3 rounded-lg bg-[#130e22] border border-[#f2a54a]/50 text-xs text-[#f2a54a] flex justify-between">
            <span>{feedback}</span>
            <button onClick={() => setFeedback('')}>✕</button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8 items-start">
          {/* FEED PRINCIPAL */}
          <div className="space-y-6">
            {/* Composer */}
            {user ? (
              <form onSubmit={handleCreatePost} className="p-6 rounded-2xl bg-[#130e22] border border-[#2b1f47] shadow-xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs uppercase tracking-wider text-[#f2a54a] font-semibold" style={{ fontFamily: 'Cinzel, serif' }}>
                    Nova Publicação
                  </span>
                  <div className="flex gap-2">
                    <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)} className="px-2.5 py-1 rounded bg-[#08060f] border border-[#2b1f47] text-xs text-[#efe6d2]">
                      {POST_CATEGORIES.filter((c) => c !== 'Todas').map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <select value={newVisibility} onChange={(e) => setNewVisibility(e.target.value as 'public' | 'followers')} className="px-2.5 py-1 rounded bg-[#08060f] border border-[#2b1f47] text-xs text-[#efe6d2]">
                      <option value="public">Público</option>
                      <option value="followers">Apenas seguidores</option>
                    </select>
                  </div>
                </div>

                <input
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  maxLength={140}
                  placeholder="Título opcional..."
                  className="w-full px-3.5 py-2 bg-[#08060f] border border-[#2b1f47] rounded-lg text-sm text-[#efe6d2] outline-none focus:border-[#f2a54a]"
                />

                <textarea
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  rows={3}
                  maxLength={4000}
                  required
                  placeholder="Relate o acontecimento, teoria, construção ou descoberta..."
                  className="w-full px-3.5 py-2.5 bg-[#08060f] border border-[#2b1f47] rounded-lg text-sm text-[#efe6d2] outline-none focus:border-[#f2a54a]"
                />

                {newImageUrl && (
                  <div className="relative w-40 rounded-lg overflow-hidden border border-[#2b1f47]">
                    <img src={newImageUrl} alt="Prévia" className="w-full h-24 object-cover" />
                    <button type="button" onClick={() => setNewImageUrl(null)} className="absolute top-1 right-1 bg-black/80 text-white text-[10px] px-1.5 rounded">✕</button>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="cursor-pointer px-3 py-1.5 rounded bg-[#08060f] border border-[#2b1f47] hover:border-[#f2a54a] text-xs text-[#c2b8d6] flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" /> Anexar Imagem
                    <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0])} />
                  </label>

                  <button
                    type="submit"
                    disabled={posting}
                    className="px-6 py-2 bg-gradient-to-r from-[#f2a54a] to-[#e0602f] text-[#08060f] font-bold text-xs uppercase tracking-wider rounded-lg hover:scale-105 transition-transform"
                  >
                    {posting ? 'Publicando...' : 'Publicar'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="p-6 rounded-2xl bg-[#130e22] border border-[#2b1f47] text-center">
                <p className="text-sm text-[#c2b8d6] mb-3">Entre com sua conta para publicar histórias, reagir e comentar.</p>
                <Link to="/entrar" className="inline-block px-5 py-2 rounded bg-[#f2a54a] text-[#08060f] text-xs font-bold uppercase">
                  Entrar / Criar Conta
                </Link>
              </div>
            )}

            {/* Filter Chips */}
            <div className="flex flex-wrap gap-2">
              {POST_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${
                    categoryFilter === cat
                      ? 'bg-[#f2a54a] text-[#08060f] border-[#f2a54a] font-bold'
                      : 'bg-[#130e22] text-[#c2b8d6] border-[#2b1f47] hover:border-[#8b3df0]'
                  }`}
                >
                  {cat}
                </button>
              ))}
              {user && (
                <button
                  onClick={() => setOnlySaved((v) => !v)}
                  className={`px-3 py-1.5 rounded-full text-xs border flex items-center gap-1 ${
                    onlySaved ? 'bg-[#8b3df0] text-white border-[#8b3df0]' : 'bg-[#130e22] text-[#c2b8d6] border-[#2b1f47]'
                  }`}
                >
                  <Bookmark className="w-3 h-3" /> Favoritos
                </button>
              )}
            </div>

            {/* Posts List */}
            {loading ? (
              <p className="text-center text-sm text-[#c2b8d6]/70 py-10">Carregando crônicas da comunidade...</p>
            ) : filteredPosts.length === 0 ? (
              <div className="p-10 rounded-xl bg-[#130e22] border border-[#2b1f47] text-center text-sm text-[#c2b8d6]/60 italic">
                Nenhuma publicação encontrada nesta categoria.
              </div>
            ) : (
              filteredPosts.map((post) => {
                const isOwner = user?.id === post.author_id;
                const canMod = hasPermission('moderate_content');
                const postComments = commentsByPost[post.id] || [];

                return (
                  <article key={post.id} className="p-6 rounded-2xl bg-[#130e22] border border-[#2b1f47] shadow-lg">
                    {/* Post Header */}
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <Link to={`/perfil/${post.author?.username || ''}`} className="flex items-center gap-3 group">
                        <div className="w-10 h-10 rounded-full bg-[#08060f] border border-[#c8a45d]/40 overflow-hidden flex items-center justify-center text-xs font-bold text-[#f2a54a]">
                          {post.author?.avatar_url ? (
                            <img src={post.author.avatar_url} alt="" className="w-full h-full object-cover" />
                          ) : (
                            (post.author?.display_name || 'V').slice(0, 2).toUpperCase()
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-[#efe6d2] group-hover:text-[#f2a54a]">
                              {post.author?.display_name || 'Viajante'}
                            </span>
                            {post.is_pinned && <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#f2a54a]/20 text-[#f2a54a]">📌 Fixado</span>}
                          </div>
                          <span className="text-[11px] text-[#c2b8d6]/60 font-mono">
                            @{post.author?.username || 'viajante'} · {new Date(post.created_at).toLocaleString('pt-BR')}
                          </span>
                        </div>
                      </Link>

                      <div className="flex items-center gap-2">
                        <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#08060f] border border-[#2b1f47] text-[#b57bff]">
                          {post.category}
                        </span>
                        {canMod && (
                          <button onClick={() => handleTogglePin(post)} className="p-1 text-[#c2b8d6]/60 hover:text-[#f2a54a]" title="Fixar/Desafixar">
                            <Pin className="w-4 h-4" />
                          </button>
                        )}
                        {(isOwner || canMod) && (
                          <button onClick={() => handleDeletePost(post.id)} className="p-1 text-[#c2b8d6]/60 hover:text-[#dc2626]" title="Excluir">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {post.title && <h3 className="text-lg font-bold text-[#efe6d2] mb-2" style={{ fontFamily: 'Cinzel, serif' }}>{post.title}</h3>}
                    <p className="text-sm sm:text-base text-[#efe6d2]/90 whitespace-pre-line leading-relaxed mb-4" style={{ fontFamily: 'Spectral, serif' }}>
                      {post.content}
                    </p>

                    {post.image_url && (
                      <div className="mb-4 rounded-xl overflow-hidden border border-[#2b1f47] bg-black max-h-96">
                        <img src={post.image_url} alt="Anexo" className="w-full h-full object-contain max-h-96" />
                      </div>
                    )}

                    {/* Reactions & Actions */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#2b1f47]/50 text-xs">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {REACTIONS.map(({ type, label, icon: Icon }) => {
                          const count = reactions.filter((r) => r.post_id === post.id && r.reaction_type === type).length;
                          const active = Boolean(user && reactions.some((r) => r.post_id === post.id && r.user_id === user.id && r.reaction_type === type));
                          return (
                            <button
                              key={type}
                              onClick={() => toggleReaction(post, type)}
                              className={`px-2.5 py-1 rounded-md border flex items-center gap-1 transition-colors ${
                                active
                                  ? 'bg-[#f2a54a]/20 border-[#f2a54a] text-[#f2a54a]'
                                  : 'bg-[#08060f] border-[#2b1f47] text-[#c2b8d6]/75 hover:border-[#c8a45d]'
                              }`}
                              title={label}
                            >
                              <Icon className="w-3.5 h-3.5" />
                              <span>{count}</span>
                            </button>
                          );
                        })}

                        <button
                          onClick={() => handleToggleComments(post.id)}
                          className="px-2.5 py-1 rounded-md bg-[#08060f] border border-[#2b1f47] text-[#c2b8d6]/80 hover:border-[#8b3df0] flex items-center gap-1"
                        >
                          <MessageSquare className="w-3.5 h-3.5" /> Comentar
                        </button>
                      </div>

                      <div className="flex items-center gap-2 text-[#c2b8d6]/60">
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(window.location.href);
                            setFeedback('Link copiado!');
                          }}
                          className="hover:text-[#efe6d2] flex items-center gap-1"
                          title="Compartilhar"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>
                        {user && (
                          <button
                            onClick={() => setReportTarget({ type: 'post', id: post.id })}
                            className="hover:text-[#ff8fa0] flex items-center gap-1"
                            title="Denunciar publicação"
                          >
                            <Flag className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Comments Thread */}
                    {expandedComments[post.id] && (
                      <div className="mt-4 pt-4 border-t border-[#2b1f47]/40 space-y-3">
                        {postComments.map((c) => (
                          <div key={c.id} className={`p-3 rounded-lg bg-[#08060f] border border-[#2b1f47]/60 text-xs ${c.parent_id ? 'ml-6 border-l-2 border-l-[#8b3df0]' : ''}`}>
                            <div className="flex justify-between items-center mb-1">
                              <Link to={`/perfil/${c.author?.username || ''}`} className="font-bold text-[#f2a54a]">
                                {c.author?.display_name || 'Viajante'}
                              </Link>
                              <div className="flex items-center gap-2">
                                {user && !post.comments_locked && (
                                  <button onClick={() => setReplyTo((prev) => ({ ...prev, [post.id]: c.id }))} className="text-[#b57bff] hover:underline">
                                    Responder
                                  </button>
                                )}
                                {user && (
                                  <button onClick={() => setReportTarget({ type: 'comment', id: c.id })} className="text-[#c2b8d6]/50 hover:text-[#ff8fa0]" title="Denunciar">
                                    <Flag className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            </div>
                            <p className="text-[#efe6d2]/85">{c.content}</p>
                          </div>
                        ))}

                        {user && !post.comments_locked && (
                          <div className="flex gap-2">
                            <input
                              value={commentDrafts[post.id] || ''}
                              onChange={(e) => setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))}
                              placeholder={replyTo[post.id] ? 'Respondendo comentário...' : 'Escrever comentário...'}
                              maxLength={1500}
                              className="flex-1 px-3 py-2 bg-[#08060f] border border-[#2b1f47] rounded-lg text-xs text-[#efe6d2]"
                            />
                            <button
                              onClick={() => handleSendComment(post)}
                              className="px-3.5 py-2 rounded-lg bg-[#f2a54a] text-[#08060f] font-bold text-xs"
                            >
                              <Send className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>

          {/* SIDEBAR: BUSCA DE USUÁRIOS E LINKS */}
          <aside className="space-y-6">
            <div className="p-5 rounded-2xl bg-[#130e22] border border-[#2b1f47]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#f2a54a] mb-3" style={{ fontFamily: 'Cinzel, serif' }}>
                Pesquisar Viajantes &amp; Crônicas
              </h3>
              <div className="relative">
                <Search className="w-4 h-4 text-[#c2b8d6]/50 absolute left-3 top-2.5" />
                <input
                  value={searchQuery}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSearchQuery(val);
                    if (!val.trim()) setUserResults([]);
                  }}
                  placeholder="Nome, @usuario ou texto..."
                  className="w-full pl-9 pr-3 py-2 bg-[#08060f] border border-[#2b1f47] rounded-lg text-xs text-[#efe6d2]"
                />
              </div>

              {userResults.length > 0 && (
                <div className="mt-3 space-y-2 border-t border-[#2b1f47]/50 pt-3">
                  {userResults.map((u) => (
                    <Link key={u.id} to={`/perfil/${u.username}`} className="flex items-center gap-2.5 p-2 rounded hover:bg-[#08060f] text-xs">
                      <span className="w-7 h-7 rounded-full bg-[#2b1f47] flex items-center justify-center font-bold text-[#f2a54a]">
                        {u.display_name.slice(0, 1).toUpperCase()}
                      </span>
                      <div>
                        <p className="font-semibold text-[#efe6d2]">{u.display_name}</p>
                        <p className="text-[10px] text-[#c2b8d6]/60">@{u.username}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>

        {/* REPORT MODAL */}
        {reportTarget && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
            <form onSubmit={handleSubmitReport} className="w-full max-w-md bg-[#130e22] border border-[#8c1d2b] rounded-xl p-6 space-y-4">
              <h3 className="text-lg font-bold text-[#efe6d2]" style={{ fontFamily: 'Cinzel, serif' }}>
                Denunciar Conteúdo
              </h3>
              <textarea
                required
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                rows={3}
                maxLength={240}
                placeholder="Descreva o motivo da denúncia para a moderação..."
                className="w-full px-3 py-2 bg-[#08060f] border border-[#2b1f47] rounded text-sm text-[#efe6d2]"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setReportTarget(null)} className="px-4 py-2 rounded border border-[#2b1f47] text-xs text-[#c2b8d6]">Cancelar</button>
                <button type="submit" className="px-4 py-2 rounded bg-[#8c1d2b] text-white text-xs font-bold uppercase">Enviar Denúncia</button>
              </div>
            </form>
          </div>
        )}
      </div>
    </motion.div>
  );
}
