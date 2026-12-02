import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Feather, Send, Upload } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import { sanitizePlainText, validateImageFile } from '../lib/security';
import type { NewsRecord, NewsCategoryRecord } from '../types/platform';
import { Breadcrumb } from '../components/ui/Breadcrumb';

export function JournalPage() {
  const { user, hasPermission } = useAuth();
  const canPublishDirectly = hasPermission('publish_news');

  const [articles, setArticles] = useState<NewsRecord[]>([]);
  const [categories, setCategories] = useState<NewsCategoryRecord[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('todas');
  const [showSubmit, setShowSubmit] = useState(false);

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [categorySlug, setCategorySlug] = useState('acontecimentos');
  const [tagsInput, setTagsInput] = useState('');
  const [content, setContent] = useState('');
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [msg, setMsg] = useState('');

  const loadJournal = useCallback(async () => {
    if (!supabase) return;
    const [{ data: cats }, { data: newsRows }] = await Promise.all([
      supabase.from('news_categories').select('*').order('sort_order', { ascending: true }),
      supabase.from('news').select('*, author:profiles!news_author_id_fkey(*)').eq('status', 'publicado').order('published_at', { ascending: false }),
    ]);
    setCategories((cats as NewsCategoryRecord[]) || []);
    setArticles((newsRows as unknown as NewsRecord[]) || []);
  }, []);

  useEffect(() => {
    const client = supabase;
    if (!client) return;
    let active = true;
    Promise.all([
      client.from('news_categories').select('*').order('sort_order', { ascending: true }),
      client.from('news').select('*, author:profiles!news_author_id_fkey(*)').eq('status', 'publicado').order('published_at', { ascending: false }),
    ]).then(([{ data: cats }, { data: newsRows }]) => {
      if (!active) return;
      setCategories((cats as NewsCategoryRecord[]) || []);
      setArticles((newsRows as unknown as NewsRecord[]) || []);
    });
    return () => { active = false; };
  }, []);

  const handleCoverUpload = async (file: File) => {
    if (!supabase || !user) return;
    const err = await validateImageFile(file, 5 * 1024 * 1024);
    if (err) { setMsg(err); return; }
    const ext = file.name.split('.').pop() || 'png';
    const path = `${user.id}/news_${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from('news').upload(path, file);
    if (error) { setMsg(error.message); return; }
    const { data } = supabase.storage.from('news').getPublicUrl(path);
    setCoverUrl(data.publicUrl);
  };

  const handleSubmitArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !user) return;

    const cleanTitle = sanitizePlainText(title, 180);
    const slug = `${cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${Date.now().toString().slice(-4)}`;
    const tags = tagsInput.split(',').map((t) => sanitizePlainText(t, 30)).filter(Boolean);

    const { error } = await supabase.from('news').insert({
      slug,
      title: cleanTitle,
      subtitle: sanitizePlainText(subtitle, 260),
      author_id: user.id,
      cover_url: coverUrl,
      category_slug: categorySlug,
      content: sanitizePlainText(content, 20000),
      tags,
      status: canPublishDirectly ? 'publicado' : 'aguardando_aprovacao',
      is_official: canPublishDirectly,
      published_at: canPublishDirectly ? new Date().toISOString() : null,
    });

    if (error) { setMsg(error.message); return; }

    setTitle('');
    setSubtitle('');
    setContent('');
    setTagsInput('');
    setCoverUrl(null);
    setShowSubmit(false);
    setMsg(canPublishDirectly ? 'Matéria publicada no Jornal de Candeia!' : 'Relato enviado para aprovação editorial!');
    await loadJournal();
  };

  const filtered = articles.filter((a) => selectedCategory === 'todas' || a.category_slug === selectedCategory);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen pt-24 pb-20 px-4">
      <div className="max-w-6xl mx-auto">
        <Breadcrumb items={[
          { label: 'Início', path: '/' },
          { label: 'O Jornal de Candeia' },
        ]} />

        {/* Broadsheet Masthead */}
        <header className="text-center border-y-2 border-[#c8a45d]/40 py-8 mb-10 bg-[#100b19]/70 px-4">
          <span className="text-xs uppercase tracking-[0.4em] text-[#c8a45d] font-semibold block mb-2" style={{ fontFamily: 'Cinzel, serif' }}>
            Crônicas, Decretos e Acontecimentos do Continente
          </span>
          <h1 className="text-4xl sm:text-6xl font-bold stone-text mb-3" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
            O JORNAL DE CANDEIA
          </h1>
          <p className="text-sm sm:text-base italic text-[#c2b8d6]/85 max-w-2xl mx-auto" style={{ fontFamily: 'Spectral, serif' }}>
            Notícias oficiais dos reinos, descobertas além do Véu e relatos enviados por aventureiros.
          </p>

          {user && (
            <button
              onClick={() => setShowSubmit((v) => !v)}
              className="mt-5 px-6 py-2.5 rounded-lg bg-gradient-to-r from-[#c8a45d] to-[#9b7638] text-black font-bold text-xs uppercase tracking-wider inline-flex items-center gap-2 hover:scale-105 transition-transform"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              <Feather className="w-4 h-4" />
              <span>{canPublishDirectly ? 'Publicar Matéria Oficial' : 'Enviar Relato ao Jornal'}</span>
            </button>
          )}
        </header>

        {msg && <div className="mb-6 p-3 rounded-lg bg-[#130e22] border border-[#f2a54a]/50 text-xs text-[#f2a54a]">{msg}</div>}

        {/* Submission Form */}
        {showSubmit && user && (
          <form onSubmit={handleSubmitArticle} className="mb-10 p-7 rounded-2xl bg-[#130e22] border border-[#c8a45d]/50 space-y-4">
            <h2 className="text-xl font-bold stone-text" style={{ fontFamily: 'Cinzel, serif' }}>
              {canPublishDirectly ? 'Redigir Matéria Oficial' : 'Enviar Relato Comunitário (Aguardará Aprovação)'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título da matéria" className="px-3.5 py-2 bg-[#08060f] border border-[#2b1f47] rounded text-sm text-[#efe6d2]" />
              <select value={categorySlug} onChange={(e) => setCategorySlug(e.target.value)} className="px-3.5 py-2 bg-[#08060f] border border-[#2b1f47] rounded text-sm text-[#efe6d2]">
                {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
              </select>
            </div>
            <input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="Subtítulo / chamada" className="w-full px-3.5 py-2 bg-[#08060f] border border-[#2b1f47] rounded text-sm text-[#efe6d2]" />
            <input value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} placeholder="Tags separadas por vírgula (ex: planalto, veu, reino)" className="w-full px-3.5 py-2 bg-[#08060f] border border-[#2b1f47] rounded text-sm text-[#efe6d2]" />
            <textarea required rows={6} value={content} onChange={(e) => setContent(e.target.value)} placeholder="Corpo completo da matéria..." className="w-full px-3.5 py-2.5 bg-[#08060f] border border-[#2b1f47] rounded text-sm text-[#efe6d2]" />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="cursor-pointer px-3 py-1.5 rounded bg-[#08060f] border border-[#2b1f47] text-xs text-[#c2b8d6] inline-flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" /> {coverUrl ? 'Capa enviada ✓' : 'Imagem de Capa'}
                <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => e.target.files?.[0] && handleCoverUpload(e.target.files[0])} />
              </label>
              <button type="submit" className="px-6 py-2.5 rounded bg-[#f2a54a] text-[#08060f] text-xs font-bold uppercase inline-flex items-center gap-2">
                <Send className="w-3.5 h-3.5" /> {canPublishDirectly ? 'Publicar Agora' : 'Enviar para Aprovação'}
              </button>
            </div>
          </form>
        )}

        {/* Categories Bar */}
        <div className="flex flex-wrap gap-2 mb-8">
          <button
            onClick={() => setSelectedCategory('todas')}
            className={`px-3 py-1.5 rounded-md text-xs border ${selectedCategory === 'todas' ? 'bg-[#c8a45d] text-black border-[#c8a45d] font-bold' : 'bg-[#130e22] text-[#c2b8d6] border-[#2b1f47]'}`}
          >
            Todas as Edições
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              onClick={() => setSelectedCategory(cat.slug)}
              className={`px-3 py-1.5 rounded-md text-xs border ${selectedCategory === cat.slug ? 'bg-[#c8a45d] text-black border-[#c8a45d] font-bold' : 'bg-[#130e22] text-[#c2b8d6] border-[#2b1f47]'}`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Articles Grid */}
        {filtered.length === 0 ? (
          <div className="p-12 rounded-2xl bg-[#130e22] border border-[#2b1f47] text-center text-sm text-[#c2b8d6]/60 italic">
            Nenhuma edição publicada nesta categoria até o momento.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((art) => (
              <Link
                key={art.id}
                to={`/jornal/${art.slug}`}
                className="group bg-[#130e22] border border-[#2b1f47] hover:border-[#c8a45d] rounded-xl overflow-hidden flex flex-col justify-between transition-all shadow-lg"
              >
                <div>
                  {art.cover_url && (
                    <div className="h-44 overflow-hidden bg-black">
                      <img src={art.cover_url} alt={art.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                  )}
                  <div className="p-6">
                    <div className="flex items-center justify-between text-[11px] font-mono uppercase mb-2">
                      <span className="text-[#c8a45d]">{art.category_slug}</span>
                      {art.is_official && <span className="text-[#f2a54a]">★ Oficial</span>}
                    </div>
                    <h2 className="text-xl font-bold text-[#efe6d2] group-hover:text-[#f2a54a] mb-2 leading-snug" style={{ fontFamily: 'Cinzel, serif' }}>
                      {art.title}
                    </h2>
                    {art.subtitle && (
                      <p className="text-sm text-[#c2b8d6]/80 line-clamp-3" style={{ fontFamily: 'Spectral, serif' }}>
                        {art.subtitle}
                      </p>
                    )}
                  </div>
                </div>
                <div className="px-6 py-3 border-t border-[#2b1f47]/50 text-[11px] text-[#c2b8d6]/55 flex justify-between">
                  <span>Por {art.author?.display_name || 'Redação de Candeia'}</span>
                  <span>{art.published_at ? new Date(art.published_at).toLocaleDateString('pt-BR') : ''}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
