import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, ExternalLink, FolderKanban, Loader2, Pencil, Plus, Search, Star, Trash2 } from 'lucide-react';
import { FaGithub } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { assetUrl } from '../services/http';
import ProjectFormModal, { CATEGORIES } from './ProjectFormModal';
import ProjectThumb from '../components/ProjectThumb';
import { fmtDate } from './format';

const LIMIT = 8;

function Switch({ checked, onChange, label, disabled }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} onClick={onChange}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-50 ${checked ? 'bg-gradient-to-r from-electric to-violet' : 'bg-fg/20'}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[1.4rem]' : 'left-0.5'}`} />
    </button>
  );
}

export default function ProjectsManager() {
  const { request } = useAuth();
  const notify = useToast();
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [q, setQ] = useState(''); // debounced search
  const [category, setCategory] = useState('');
  const [published, setPublished] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editor, setEditor] = useState(null); // null | 'new' | project
  const [toDelete, setToDelete] = useState(null);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => { const t = setTimeout(() => { setQ(search); setPage(1); }, 350); return () => clearTimeout(t); }, [search]);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: LIMIT });
    if (q) params.set('search', q);
    if (category) params.set('category', category);
    if (published) params.set('published', published);
    try {
      const r = await request(`/api/projects/admin/list?${params}`);
      setItems(r.data); setMeta(r.meta); setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [request, page, q, category, published]);

  useEffect(() => { load(); }, [load]);

  const toggle = async (p, field, path) => {
    setBusyId(p._id);
    try {
      const r = await request(`/api/projects/${p._id}/${path}`, { method: 'PATCH', json: { value: !p[field] } });
      setItems((list) => list.map((x) => (x._id === p._id ? r.data : x)));
      notify({ type: 'success', title: field === 'published' ? (r.data.published ? 'Published' : 'Unpublished') : (r.data.featured ? 'Marked as featured' : 'Removed from featured'), message: `“${p.title}”` });
    } catch (e) {
      notify({ type: 'error', title: 'Could not update', message: e.message });
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    const p = toDelete;
    setBusyId(p._id);
    try {
      await request(`/api/projects/${p._id}`, { method: 'DELETE' });
      notify({ type: 'success', title: 'Project deleted', message: `“${p.title}” and its images were removed.` });
      setToDelete(null);
      if (items.length === 1 && page > 1) setPage((n) => n - 1); else load();
    } catch (e) {
      notify({ type: 'error', title: 'Could not delete', message: e.message });
    } finally {
      setBusyId(null);
    }
  };

  const closeEditor = useCallback(() => setEditor(null), []);
  const saved = useCallback(() => { setEditor(null); load(); }, [load]);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl"><span className="text-gradient">Manage Projects</span></h1>
          <p className="mt-1 text-sm text-muted">{meta.total} project{meta.total === 1 ? '' : 's'} in the database</p>
        </div>
        <button onClick={() => setEditor('new')} className="btn-primary"><Plus size={16} /> New project</button>
      </div>

      <div className="glass mb-5 grid gap-3 rounded-2xl p-4 sm:grid-cols-[1fr_12rem_10rem]">
        <div className="relative">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input aria-label="Search projects" className="field !pl-10" placeholder="Search title, description or tech…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select aria-label="Filter by category" className="field" value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}>
          <option value="">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select aria-label="Filter by publish state" className="field" value={published} onChange={(e) => { setPublished(e.target.value); setPage(1); }}>
          <option value="">All states</option><option value="true">Published</option><option value="false">Unpublished</option>
        </select>
      </div>

      {error && <div role="alert" className="glass mb-4 rounded-2xl p-4 text-sm text-red-300">{error}</div>}

      <div className="space-y-3" aria-busy={loading}>
        {loading && !items.length && <div className="grid min-h-[30vh] place-items-center text-muted"><Loader2 className="animate-spin" /></div>}
        {!loading && !items.length && !error && (
          <div className="glass grid place-items-center rounded-2xl p-12 text-center">
            <FolderKanban size={32} className="mb-3 text-muted" />
            <p className="font-medium">{q || category || published ? 'No projects match your filters.' : 'No projects yet.'}</p>
            {!(q || category || published) && <p className="mt-1 text-sm text-muted">Click “New project” to add your first one, or run <code className="font-mono text-accent">npm run seed:projects</code> in the server folder.</p>}
          </div>
        )}
        <AnimatePresence initial={false}>
          {items.map((p) => (
            <motion.article key={p._id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="glass flex min-w-0 flex-col gap-4 rounded-2xl p-4 md:flex-row md:items-center">
              <div className="h-24 w-full shrink-0 overflow-hidden rounded-xl max-md:h-40 md:w-40">
                <ProjectThumb title={p.title} image={p.thumbnail ? assetUrl(p.thumbnail) : ''} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate font-display text-lg font-semibold">{p.title}</h2>
                  {p.featured && <Star size={15} className="fill-amber-300 text-amber-300" aria-label="Featured" />}
                </div>
                <p className="mt-0.5 line-clamp-1 text-sm text-muted">{p.description}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                  <span className="chip">{p.category}</span>
                  <span className="chip capitalize">{p.status}</span>
                  {p.completedAt && <span className="text-muted">{fmtDate(p.completedAt)}</span>}
                  {p.github && <a href={p.github} target="_blank" rel="noopener noreferrer" aria-label={`${p.title} GitHub`} className="text-muted hover:text-accent"><FaGithub size={14} /></a>}
                  {p.live && <a href={p.live} target="_blank" rel="noopener noreferrer" aria-label={`${p.title} live demo`} className="text-muted hover:text-accent"><ExternalLink size={14} /></a>}
                </div>
              </div>
              <div className="flex items-center justify-between gap-4 sm:justify-end sm:gap-3 xl:gap-5">
                <label className="flex flex-col items-center gap-1 text-[11px] text-muted">Published<Switch checked={p.published} disabled={busyId === p._id} label={`Published: ${p.title}`} onChange={() => toggle(p, 'published', 'publish')} /></label>
                <button onClick={() => toggle(p, 'featured', 'feature')} disabled={busyId === p._id} aria-pressed={p.featured} aria-label={p.featured ? `Unfeature ${p.title}` : `Feature ${p.title}`} className="grid h-9 w-9 place-items-center rounded-xl hover:bg-fg/10"><Star size={18} className={p.featured ? 'fill-amber-300 text-amber-300' : 'text-muted'} /></button>
                <button onClick={() => setEditor(p)} aria-label={`Edit ${p.title}`} className="grid h-9 w-9 place-items-center rounded-xl text-muted hover:bg-fg/10 hover:text-fg"><Pencil size={17} /></button>
                <button onClick={() => setToDelete(p)} aria-label={`Delete ${p.title}`} className="grid h-9 w-9 place-items-center rounded-xl text-muted hover:bg-red-500/10 hover:text-red-400"><Trash2 size={17} /></button>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>

      {meta.pages > 1 && (
        <nav aria-label="Pagination" className="mt-6 flex items-center justify-center gap-4 text-sm">
          <button disabled={page <= 1} onClick={() => setPage((n) => n - 1)} className="btn-ghost !px-4 !py-2"><ChevronLeft size={16} /> Prev</button>
          <span className="text-muted">Page {meta.page} of {meta.pages}</span>
          <button disabled={page >= meta.pages} onClick={() => setPage((n) => n + 1)} className="btn-ghost !px-4 !py-2">Next <ChevronRight size={16} /></button>
        </nav>
      )}

      <AnimatePresence>
        {editor && <ProjectFormModal key={editor === 'new' ? 'new' : editor._id} project={editor === 'new' ? null : editor} onClose={closeEditor} onSaved={saved} />}
      </AnimatePresence>

      <AnimatePresence>
        {toDelete && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[90] grid place-items-center bg-black/70 p-4 backdrop-blur-sm" onClick={() => setToDelete(null)}>
            <motion.div role="alertdialog" aria-modal="true" aria-labelledby="del-title" onClick={(e) => e.stopPropagation()} initial={{ scale: 0.95 }} animate={{ scale: 1 }} className="w-full max-w-sm rounded-3xl border bg-bg p-6 shadow-2xl" style={{ borderColor: 'var(--glass-border)' }}>
              <h2 id="del-title" className="font-display text-xl font-bold">Delete this project?</h2>
              <p className="mt-2 text-sm text-muted">“{toDelete.title}” and its uploaded images will be permanently removed. This cannot be undone.</p>
              <div className="mt-6 flex justify-end gap-3">
                <button autoFocus onClick={() => setToDelete(null)} className="btn-ghost !py-2">Cancel</button>
                <button onClick={confirmDelete} disabled={busyId === toDelete._id} className="btn !py-2 bg-red-500 text-white hover:bg-red-600">{busyId === toDelete._id ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />} Delete</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
