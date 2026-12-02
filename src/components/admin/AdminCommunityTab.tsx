import { useState, useEffect, useCallback } from 'react';
import { Check, X, Pin, Lock, Trash2, Newspaper } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import type { PostRecord, ReportRecord, NewsRecord } from '../../types/platform';

export function AdminCommunityTab() {
  const { user, hasPermission } = useAuth();
  const canModerate = hasPermission('moderate_content');
  const canReports = hasPermission('manage_reports');
  const canPublish = hasPermission('publish_news');

  const [posts, setPosts] = useState<PostRecord[]>([]);
  const [reports, setReports] = useState<ReportRecord[]>([]);
  const [newsList, setNewsList] = useState<NewsRecord[]>([]);
  const [feedback, setFeedback] = useState('');

  const loadAll = useCallback(async () => {
    if (!supabase) return;
    const [{ data: pData }, { data: rData }, { data: nData }] = await Promise.all([
      canModerate ? supabase.from('posts').select('*, author:profiles!posts_author_id_fkey(*)').order('created_at', { ascending: false }).limit(25) : Promise.resolve({ data: [] }),
      canReports ? supabase.from('reports').select('*').order('created_at', { ascending: false }).limit(25) : Promise.resolve({ data: [] }),
      canPublish ? supabase.from('news').select('*, author:profiles!news_author_id_fkey(*)').order('created_at', { ascending: false }).limit(25) : Promise.resolve({ data: [] }),
    ]);

    setPosts((pData as unknown as PostRecord[]) || []);
    setReports((rData as ReportRecord[]) || []);
    setNewsList((nData as unknown as NewsRecord[]) || []);
  }, [canModerate, canReports, canPublish]);

  useEffect(() => {
    const client = supabase;
    if (!client) return;
    let active = true;
    Promise.all([
      canModerate ? client.from('posts').select('*, author:profiles!posts_author_id_fkey(*)').order('created_at', { ascending: false }).limit(25) : Promise.resolve({ data: [] }),
      canReports ? client.from('reports').select('*').order('created_at', { ascending: false }).limit(25) : Promise.resolve({ data: [] }),
      canPublish ? client.from('news').select('*, author:profiles!news_author_id_fkey(*)').order('created_at', { ascending: false }).limit(25) : Promise.resolve({ data: [] }),
    ]).then(([{ data: pData }, { data: rData }, { data: nData }]) => {
      if (!active) return;
      setPosts((pData as unknown as PostRecord[]) || []);
      setReports((rData as ReportRecord[]) || []);
      setNewsList((nData as unknown as NewsRecord[]) || []);
    });
    return () => { active = false; };
  }, [canModerate, canReports, canPublish]);

  const handleNewsStatus = async (item: NewsRecord, status: 'publicado' | 'recusado' | 'arquivado') => {
    if (!supabase || !user) return;
    await supabase.from('news').update({
      status,
      published_at: status === 'publicado' ? new Date().toISOString() : item.published_at,
    }).eq('id', item.id);

    if (item.author_id && status === 'publicado') {
      await supabase.from('notifications').insert({
        user_id: item.author_id,
        actor_id: user.id,
        type: 'news_approved',
        title: 'Sua matéria foi publicada no Jornal de Candeia!',
        body: item.title,
        link: `/jornal/${item.slug}`,
      });
    }
    setFeedback(`Matéria marcada como ${status}.`);
    await loadAll();
  };

  const handleReportStatus = async (rep: ReportRecord, status: 'resolved' | 'dismissed') => {
    if (!supabase || !user) return;
    await supabase.from('reports').update({
      status,
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
    }).eq('id', rep.id);
    setFeedback(`Denúncia marcada como ${status}.`);
    await loadAll();
  };

  const togglePostProp = async (post: PostRecord, field: 'is_pinned' | 'comments_locked') => {
    if (!supabase) return;
    await supabase.from('posts').update({ [field]: !post[field] }).eq('id', post.id);
    await loadAll();
  };

  const deletePost = async (id: string) => {
    if (!supabase) return;
    await supabase.from('posts').delete().eq('id', id);
    await loadAll();
  };

  return (
    <div className="space-y-8">
      {feedback && <div className="p-3 rounded bg-[#85dc72]/15 border border-[#85dc72] text-xs text-[#85dc72]">{feedback}</div>}

      {/* DENÚNCIAS PENDENTES */}
      {canReports && (
        <section className="p-6 rounded-2xl bg-[#130e22] border border-[#2b1f47]">
          <h3 className="text-lg font-bold text-[#ff8fa0] mb-4" style={{ fontFamily: 'Cinzel, serif' }}>
            Denúncias ({reports.filter((r) => r.status === 'pending').length} pendentes)
          </h3>
          {reports.length === 0 ? (
            <p className="text-xs text-[#c2b8d6]/60 italic">Nenhuma denúncia registrada.</p>
          ) : (
            <div className="space-y-2 text-xs">
              {reports.map((rep) => (
                <div key={rep.id} className="p-3 rounded-lg bg-[#08060f] border border-[#2b1f47] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="font-mono text-[#f2a54a] mr-2">[{rep.target_type}]</span>
                    <span className="text-[#efe6d2]">{rep.reason}</span>
                    <span className="ml-2 text-[10px] font-mono text-[#c2b8d6]/60">({rep.status})</span>
                  </div>
                  {rep.status === 'pending' && (
                    <div className="flex gap-2">
                      <button onClick={() => handleReportStatus(rep, 'resolved')} className="px-2.5 py-1 rounded bg-[#85dc72]/20 text-[#85dc72] flex items-center gap-1">
                        <Check className="w-3 h-3" /> Resolver
                      </button>
                      <button onClick={() => handleReportStatus(rep, 'dismissed')} className="px-2.5 py-1 rounded bg-[#2b1f47] text-[#c2b8d6] flex items-center gap-1">
                        <X className="w-3 h-3" /> Dispensar
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* APROVAÇÃO EDITORIAL DO JORNAL */}
      {canPublish && (
        <section className="p-6 rounded-2xl bg-[#130e22] border border-[#2b1f47]">
          <h3 className="text-lg font-bold text-[#c8a45d] mb-4 flex items-center gap-2" style={{ fontFamily: 'Cinzel, serif' }}>
            <Newspaper className="w-5 h-5" /> Redação do Jornal de Candeia
          </h3>
          <div className="space-y-2 text-xs">
            {newsList.map((n) => (
              <div key={n.id} className="p-3 rounded-lg bg-[#08060f] border border-[#2b1f47] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="font-mono text-[#b57bff] mr-2">[{n.status}]</span>
                  <strong className="text-[#efe6d2]">{n.title}</strong>
                  <span className="text-[#c2b8d6]/60 ml-2">({n.category_slug})</span>
                </div>
                <div className="flex gap-2">
                  {n.status !== 'publicado' && (
                    <button onClick={() => handleNewsStatus(n, 'publicado')} className="px-2.5 py-1 rounded bg-[#f2a54a] text-[#08060f] font-bold">
                      Publicar
                    </button>
                  )}
                  {n.status !== 'recusado' && (
                    <button onClick={() => handleNewsStatus(n, 'recusado')} className="px-2.5 py-1 rounded bg-[#8c1d2b]/40 text-[#ff8fa0]">
                      Recusar
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* MODERAÇÃO DA COMUNIDADE */}
      {canModerate && (
        <section className="p-6 rounded-2xl bg-[#130e22] border border-[#2b1f47]">
          <h3 className="text-lg font-bold text-[#f2a54a] mb-4" style={{ fontFamily: 'Cinzel, serif' }}>
            Publicações da Comunidade
          </h3>
          <div className="space-y-2 text-xs">
            {posts.map((p) => (
              <div key={p.id} className="p-3 rounded-lg bg-[#08060f] border border-[#2b1f47] flex flex-wrap items-center justify-between gap-3">
                <div className="max-w-xl">
                  <span className="text-[#f2a54a] font-semibold mr-2">@{p.author?.username || 'viajante'}</span>
                  <span className="text-[#efe6d2]/85 line-clamp-1">{p.title || p.content}</span>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => togglePostProp(p, 'is_pinned')} className={`p-1.5 rounded border ${p.is_pinned ? 'border-[#f2a54a] text-[#f2a54a]' : 'border-[#2b1f47] text-[#c2b8d6]'}`} title="Fixar">
                    <Pin className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => togglePostProp(p, 'comments_locked')} className={`p-1.5 rounded border ${p.comments_locked ? 'border-[#dc2626] text-[#ff8fa0]' : 'border-[#2b1f47] text-[#c2b8d6]'}`} title="Travar comentários">
                    <Lock className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => deletePost(p.id)} className="p-1.5 rounded border border-[#2b1f47] text-[#dc2626]" title="Excluir">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
