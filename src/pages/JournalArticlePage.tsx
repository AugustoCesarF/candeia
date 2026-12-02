import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { supabase } from '../lib/supabase';
import type { NewsRecord } from '../types/platform';
import { Breadcrumb } from '../components/ui/Breadcrumb';

export function JournalArticlePage() {
  const { slug } = useParams<{ slug: string }>();
  const [article, setArticle] = useState<NewsRecord | null>(null);
  const [loading, setLoading] = useState(() => Boolean(supabase && slug));

  useEffect(() => {
    const client = supabase;
    if (!client || !slug) return;
    let active = true;
    client
      .from('news')
      .select('*, author:profiles!news_author_id_fkey(*)')
      .eq('slug', slug)
      .maybeSingle()
      .then(({ data }) => {
        if (!active) return;
        setArticle((data as unknown as NewsRecord) || null);
        setLoading(false);
      });
    return () => { active = false; };
  }, [slug]);

  if (loading) {
    return <div className="min-h-screen pt-32 text-center text-[#c2b8d6]">Abrindo edição do jornal...</div>;
  }

  if (!article) {
    return (
      <div className="min-h-screen pt-32 text-center px-4">
        <h1 className="text-3xl stone-text mb-4" style={{ fontFamily: 'Cinzel Decorative, serif' }}>Matéria não encontrada</h1>
        <Link to="/jornal" className="px-5 py-2 rounded bg-[#c8a45d] text-black text-xs font-bold uppercase">Voltar ao Jornal</Link>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen pt-24 pb-20 px-4">
      <div className="max-w-3xl mx-auto">
        <Breadcrumb items={[
          { label: 'Início', path: '/' },
          { label: 'O Jornal de Candeia', path: '/jornal' },
          { label: article.title },
        ]} />

        <article className="bg-[#130e22] border border-[#c8a45d]/30 rounded-2xl overflow-hidden shadow-2xl">
          {article.cover_url && (
            <div className="w-full h-64 sm:h-80 bg-black overflow-hidden">
              <img src={article.cover_url} alt={article.title} className="w-full h-full object-cover" />
            </div>
          )}
          <div className="p-8 sm:p-10">
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono uppercase text-[#c8a45d] mb-3">
              <span>{article.category_slug}</span>
              {article.is_official && <span className="px-2 py-0.5 rounded bg-[#f2a54a]/15 text-[#f2a54a]">Comunicado Oficial</span>}
              <span className="text-[#c2b8d6]/50">
                {article.published_at ? new Date(article.published_at).toLocaleDateString('pt-BR') : ''}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold stone-text mb-3 leading-tight" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
              {article.title}
            </h1>

            {article.subtitle && (
              <p className="text-lg italic text-[#c2b8d6] mb-6 border-l-2 border-[#c8a45d] pl-4" style={{ fontFamily: 'Spectral, serif' }}>
                {article.subtitle}
              </p>
            )}

            <p className="text-xs text-[#c2b8d6]/60 mb-8 pb-4 border-b border-[#2b1f47]/50">
              Publicado por <strong className="text-[#efe6d2]">{article.author?.display_name || 'Redação de Candeia'}</strong>
            </p>

            <div className="text-base sm:text-lg text-[#efe6d2]/90 leading-relaxed whitespace-pre-line mb-8" style={{ fontFamily: 'Spectral, serif' }}>
              {article.content}
            </div>

            {(article.tags || []).length > 0 && (
              <div className="flex flex-wrap gap-2 pt-6 border-t border-[#2b1f47]/50">
                {article.tags.map((t, i) => (
                  <span key={i} className="px-2.5 py-1 rounded bg-[#08060f] border border-[#2b1f47] text-xs text-[#c2b8d6]">
                    #{t}
                  </span>
                ))}
              </div>
            )}
          </div>
        </article>
      </div>
    </motion.div>
  );
}
