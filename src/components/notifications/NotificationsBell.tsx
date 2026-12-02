import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import type { NotificationRecord } from '../../types/platform';

export function NotificationsBell() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationRecord[]>([]);

  useEffect(() => {
    const client = supabase;
    const uid = user?.id;
    if (!client || !uid) return;

    let active = true;
    client
      .from('notifications')
      .select('*')
      .eq('user_id', uid)
      .order('created_at', { ascending: false })
      .limit(20)
      .then(({ data }) => {
        if (active && data) setItems(data as NotificationRecord[]);
      });

    const channelName = `notif-${uid}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const channel = client.channel(channelName);

    try {
      channel
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${uid}` },
          (payload) => {
            const next = payload.new as NotificationRecord;
            if (active) setItems((prev) => [next, ...prev].slice(0, 20));
          }
        )
        .subscribe();
    } catch {
      // Realtime opcional — nunca deve derrubar a UI
    }

    return () => {
      active = false;
      void client.removeChannel(channel);
    };
  }, [user?.id]);

  if (!user) return null;

  const unreadCount = items.filter((n) => !n.is_read).length;

  const markAsRead = async (id: string) => {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    if (supabase) {
      await supabase.from('notifications').update({ is_read: true }).eq('id', id);
    }
  };

  const markAllRead = async () => {
    setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
    if (supabase && user) {
      await supabase.from('notifications').update({ is_read: true }).eq('user_id', user.id).eq('is_read', false);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative p-2 rounded-md bg-[#130e22] border border-[#2b1f47] hover:border-[#c8a45d]/60 text-[#c2b8d6] hover:text-[#f2a54a] transition-colors"
        aria-label="Notificações"
        title="Notificações"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#dc2626] text-white text-[10px] font-bold flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#130e22] border border-[#2b1f47] rounded-xl shadow-2xl z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#2b1f47]/70 bg-[#0d0918]">
            <span className="text-xs font-bold uppercase tracking-wider text-[#f2a54a]" style={{ fontFamily: 'Cinzel, serif' }}>
              Notificações ({unreadCount})
            </span>
            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                className="text-[11px] text-[#c2b8d6]/70 hover:text-[#efe6d2] flex items-center gap-1"
              >
                <CheckCheck className="w-3.5 h-3.5" /> Marcar lidas
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-[#2b1f47]/40">
            {items.length === 0 ? (
              <p className="p-6 text-center text-xs text-[#c2b8d6]/60 italic">
                Nenhuma notificação até o momento.
              </p>
            ) : (
              items.map((n) => (
                <Link
                  key={n.id}
                  to={n.link || '/comunidade'}
                  onClick={() => {
                    markAsRead(n.id);
                    setOpen(false);
                  }}
                  className={`block px-4 py-3 hover:bg-[#1a132c] transition-colors ${
                    n.is_read ? 'opacity-65' : 'bg-[#f2a54a]/5 border-l-2 border-[#f2a54a]'
                  }`}
                >
                  <p className="text-xs font-semibold text-[#efe6d2] mb-0.5">{n.title}</p>
                  {n.body && <p className="text-xs text-[#c2b8d6]/80 line-clamp-2">{n.body}</p>}
                  <span className="text-[10px] text-[#c2b8d6]/45 mt-1 block">
                    {new Date(n.created_at).toLocaleString('pt-BR')}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
