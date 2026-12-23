import { useCallback, useEffect, useState } from 'react';
import { CheckCheck, Loader2, Mail, MailOpen, RefreshCw, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { timeAgo } from './format';

const STATUSES = ['new', 'in-progress', 'replied', 'closed'];

export default function MessagesManager() {
  const { request } = useAuth();
  const notify = useToast();
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const q = filter === 'unread' ? '?unread=true' : '';
      const res = await request(`/api/contact/admin${q}`);
      setItems(res.data || []);
      setUnread(res.meta?.unread ?? 0);
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [filter, request]);

  useEffect(() => { load(); }, [load]);

  const fail = (title, e) => notify({ type: 'error', title, message: e.message });

  const update = async (id, patch) => {
    const before = items.find((m) => m._id === id);
    try {
      const res = await request(`/api/contact/admin/${id}`, { method: 'PATCH', json: patch });
      setItems((prev) => prev.map((m) => (m._id === id ? res.data : m)));
      // Only change the counter when the read state actually changed.
      if (before && before.isRead !== res.data.isRead) setUnread((u) => Math.max(0, u + (res.data.isRead ? -1 : 1)));
      notify({ type: 'success', title: 'Message updated', message: `“${res.data.subject}”` });
    } catch (e) {
      fail('Could not update', e);
    }
  };

  const remove = async (msg) => {
    if (!window.confirm(`Delete the message “${msg.subject}”? This cannot be undone.`)) return;
    try {
      await request(`/api/contact/admin/${msg._id}`, { method: 'DELETE' });
      setItems((prev) => prev.filter((m) => m._id !== msg._id));
      if (!msg.isRead) setUnread((u) => Math.max(0, u - 1));
      notify({ type: 'success', title: 'Message deleted', message: `“${msg.subject}”` });
    } catch (e) {
      fail('Could not delete', e);
    }
  };

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl"><span className="text-gradient">Contact Messages</span></h1>
          <p className="mt-1 text-sm text-muted">{unread} unread message{unread === 1 ? '' : 's'} in MongoDB.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={() => setFilter('all')} className={`btn !px-4 !py-2 text-xs ${filter === 'all' ? 'bg-cobalt text-white' : 'btn-ghost'}`}>All</button>
          <button onClick={() => setFilter('unread')} className={`btn !px-4 !py-2 text-xs ${filter === 'unread' ? 'bg-cobalt text-white' : 'btn-ghost'}`}>Unread ({unread})</button>
          <button onClick={load} disabled={loading} className="btn-ghost !px-4 !py-2 text-xs">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>
      </div>

      {error && <div role="alert" className="glass mb-6 rounded-2xl p-4 text-sm text-red-300">{error}</div>}

      {loading ? (
        <div className="grid min-h-[30vh] place-items-center text-muted"><Loader2 className="animate-spin" /></div>
      ) : items.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center text-sm text-muted">No messages found.</div>
      ) : (
        <div className="space-y-4">
          {items.map((m) => (
            <article key={m._id} className={`glass rounded-2xl p-5 transition-colors ${!m.isRead ? 'border-cobalt/50' : ''}`}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1 basis-full sm:basis-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {!m.isRead && <span className="h-2 w-2 rounded-full bg-cobalt" aria-label="Unread" />}
                    <h2 className="min-w-0 break-words font-display text-base font-semibold text-fg">{m.subject}</h2>
                    <span className="rounded-full bg-fg/10 px-2.5 py-0.5 text-[11px] font-medium text-muted">{m.status}</span>
                  </div>
                  <p className="mt-1 break-words text-xs text-muted">
                    From <span className="font-medium text-fg">{m.name}</span> ({m.email}) · {timeAgo(m.createdAt)}
                  </p>
                  <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-fg/90">{m.message}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Message status"
                    value={m.status}
                    onChange={(e) => update(m._id, { status: e.target.value, isRead: true })}
                    className="field !w-auto !py-1.5 !text-xs"
                  >
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <button
                    type="button"
                    onClick={() => update(m._id, { isRead: !m.isRead })}
                    className="btn-ghost !px-3 !py-1.5 text-xs"
                    title={m.isRead ? 'Mark unread' : 'Mark read'}
                  >
                    {m.isRead ? <Mail size={14} /> : <MailOpen size={14} />}
                    {m.isRead ? 'Unread' : 'Read'}
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(m)}
                    className="btn-ghost !border-red-500/30 !px-3 !py-1.5 text-xs text-red-300 hover:!bg-red-500/15"
                    title="Delete message"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
