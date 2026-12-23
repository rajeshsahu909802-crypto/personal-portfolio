import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ImagePlus, Loader2, Trash2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { assetUrl } from '../services/http';

export const CATEGORIES = ['MERN Stack', 'AI-Based', 'Cybersecurity', 'Web Development', 'Other'];
const STATUSES = [['planned', 'Planned'], ['in-progress', 'In progress'], ['completed', 'Completed']];
const MAX_MB = 5;
const MAX_IMAGES = 8;
const OK_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const toDateInput = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');
const urlOk = (v) => v === '' || /^https?:\/\/\S+$/i.test(v);

function checkFile(f) {
  if (!OK_TYPES.includes(f.type)) return 'Only JPG, PNG or WebP images';
  if (f.size > MAX_MB * 1024 * 1024) return `Max ${MAX_MB} MB per image`;
  return '';
}

// Previews for newly picked files (and frees the browser memory afterwards).
function usePreviews(files) {
  const urls = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => urls.forEach(URL.revokeObjectURL), [urls]);
  return urls;
}

export default function ProjectFormModal({ project, onClose, onSaved }) {
  const { request } = useAuth();
  const notify = useToast();
  const editing = Boolean(project);
  const firstField = useRef(null);

  const [v, setV] = useState({
    title: project?.title ?? '',
    description: project?.description ?? '',
    details: project?.details ?? '',
    category: project?.category ?? 'Web Development',
    status: project?.status ?? 'completed',
    completedAt: toDateInput(project?.completedAt),
    github: project?.github ?? '',
    live: project?.live ?? '',
    features: (project?.features ?? []).join('\n'),
    published: project?.published ?? false,
    featured: project?.featured ?? false,
  });
  const [stack, setStack] = useState(project?.stack ?? []);
  const [tag, setTag] = useState('');
  const [thumb, setThumb] = useState(null);
  const [removeThumb, setRemoveThumb] = useState(false);
  const [newImages, setNewImages] = useState([]);
  const [keptImages, setKeptImages] = useState(project?.images ?? []);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const thumbPreview = usePreviews(useMemo(() => (thumb ? [thumb] : []), [thumb]))[0];
  const imagePreviews = usePreviews(newImages);

  useEffect(() => { firstField.current?.focus(); }, []); // focus the title once, when the modal opens

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !busy && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [busy, onClose]);

  const set = (k) => (e) => {
    setV((x) => ({ ...x, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
    setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const addTag = (raw) => {
    const t = raw.trim().replace(/,$/, '').trim();
    if (t && !stack.some((s) => s.toLowerCase() === t.toLowerCase()) && stack.length < 20) setStack((s) => [...s, t]);
    setTag('');
  };

  const pickThumb = (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    const msg = checkFile(f);
    if (msg) return setErrors((x) => ({ ...x, thumbnail: msg }));
    setThumb(f); setRemoveThumb(false); setErrors((x) => ({ ...x, thumbnail: undefined }));
  };

  const pickImages = (e) => {
    const picked = [...e.target.files];
    e.target.value = '';
    const bad = picked.map(checkFile).find(Boolean);
    if (bad) return setErrors((x) => ({ ...x, images: bad }));
    if (keptImages.length + newImages.length + picked.length > MAX_IMAGES) return setErrors((x) => ({ ...x, images: `At most ${MAX_IMAGES} images` }));
    setNewImages((x) => [...x, ...picked]); setErrors((x) => ({ ...x, images: undefined }));
  };

  const validate = () => {
    const er = {};
    if (v.title.trim().length < 2) er.title = 'Title must be at least 2 characters';
    if (v.description.trim().length < 5) er.description = 'Short description must be at least 5 characters';
    if (v.description.length > 300) er.description = 'Keep it under 300 characters';
    if (!urlOk(v.github.trim())) er.github = 'Must start with http:// or https://';
    if (!urlOk(v.live.trim())) er.live = 'Must start with http:// or https://';
    return er;
  };

  const submit = async (e) => {
    e.preventDefault();
    const er = validate();
    setErrors(er);
    if (Object.keys(er).length) return notify({ type: 'error', title: 'Please check the form', message: 'Some fields need attention.' });

    const fd = new FormData();
    fd.append('title', v.title.trim());
    fd.append('description', v.description.trim());
    fd.append('details', v.details.trim());
    fd.append('category', v.category);
    fd.append('status', v.status);
    fd.append('completedAt', v.completedAt);
    fd.append('github', v.github.trim());
    fd.append('live', v.live.trim());
    fd.append('stack', JSON.stringify(stack));
    fd.append('features', JSON.stringify(v.features.split('\n').map((s) => s.trim()).filter(Boolean)));
    fd.append('published', String(v.published));
    fd.append('featured', String(v.featured));
    if (thumb) fd.append('thumbnail', thumb);
    newImages.forEach((f) => fd.append('images', f));
    if (editing) {
      fd.append('removeThumbnail', String(removeThumb && !thumb));
      fd.append('removeImages', JSON.stringify((project.images ?? []).filter((p) => !keptImages.includes(p))));
    }

    setBusy(true);
    try {
      const res = await request(editing ? `/api/projects/${project._id}` : '/api/projects', { method: editing ? 'PUT' : 'POST', form: fd });
      notify({ type: 'success', title: editing ? 'Project updated' : 'Project created', message: `“${res.data.title}” was saved to MongoDB.` });
      onSaved(res.data);
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      notify({ type: 'error', title: 'Could not save project', message: err.message });
    } finally {
      setBusy(false);
    }
  };

  const Err = ({ k }) => (errors[k] ? <p role="alert" className="mt-1.5 text-xs text-red-400">{errors[k]}</p> : null);
  const label = 'mb-1.5 block text-sm font-medium';
  const shownThumb = thumbPreview || (!removeThumb && project?.thumbnail ? assetUrl(project.thumbnail) : '');

  return (
    <motion.div className="fixed inset-0 z-[80] overflow-y-auto bg-black/70 p-3 backdrop-blur-sm sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && !busy && onClose()}>
      <motion.form role="dialog" aria-modal="true" aria-labelledby="pf-title" onSubmit={submit} noValidate
        initial={{ opacity: 0, y: 30, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20 }}
        className="relative mx-auto w-full max-w-3xl rounded-3xl border bg-bg p-5 shadow-2xl sm:p-8" style={{ borderColor: 'var(--glass-border)' }}>
        <button type="button" onClick={onClose} disabled={busy} aria-label="Close" className="absolute right-4 top-4 rounded-lg p-2 text-muted hover:text-fg"><X size={18} /></button>
        <h2 id="pf-title" className="font-display text-2xl font-bold">{editing ? 'Edit project' : 'New project'}</h2>
        <p className="mt-1 text-sm text-muted">Saved straight to your MongoDB database. Publish it to show it on the public site.</p>

        <div className="mt-6 grid gap-5">
          <div>
            <label htmlFor="pf-title-in" className={label}>Title *</label>
            <input id="pf-title-in" ref={firstField} className="field" value={v.title} onChange={set('title')} maxLength={120} aria-invalid={errors.title ? 'true' : 'false'} />
            <Err k="title" />
          </div>
          <div>
            <label htmlFor="pf-desc" className={label}>Short description * <span className="font-normal text-muted">({v.description.length}/300)</span></label>
            <textarea id="pf-desc" rows={2} className="field resize-y" value={v.description} onChange={set('description')} maxLength={300} aria-invalid={errors.description ? 'true' : 'false'} />
            <Err k="description" />
          </div>
          <div>
            <label htmlFor="pf-details" className={label}>Full details</label>
            <textarea id="pf-details" rows={4} className="field resize-y" value={v.details} onChange={set('details')} maxLength={4000} placeholder="What it does, your role, challenges, what you learned…" />
            <Err k="details" />
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <div><label htmlFor="pf-cat" className={label}>Category</label>
              <select id="pf-cat" className="field" value={v.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select><Err k="category" /></div>
            <div><label htmlFor="pf-status" className={label}>Status</label>
              <select id="pf-status" className="field" value={v.status} onChange={set('status')}>{STATUSES.map(([val, l]) => <option key={val} value={val}>{l}</option>)}</select><Err k="status" /></div>
            <div><label htmlFor="pf-date" className={label}>Completion date</label>
              <input id="pf-date" type="date" className="field [color-scheme:dark]" value={v.completedAt} onChange={set('completedAt')} /><Err k="completedAt" /></div>
          </div>

          <div>
            <label htmlFor="pf-tag" className={label}>Technology stack</label>
            <div className="field flex flex-wrap items-center gap-2 !py-2">
              {stack.map((t) => (
                <span key={t} className="chip !pr-1.5">{t}<button type="button" onClick={() => setStack((s) => s.filter((x) => x !== t))} aria-label={`Remove ${t}`} className="rounded-full p-0.5 hover:text-red-400"><X size={12} /></button></span>
              ))}
              <input id="pf-tag" value={tag} onChange={(e) => (e.target.value.endsWith(',') ? addTag(e.target.value) : setTag(e.target.value))}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(tag); } else if (e.key === 'Backspace' && !tag) setStack((s) => s.slice(0, -1)); }}
                onBlur={() => tag && addTag(tag)} placeholder={stack.length ? '' : 'Type a technology and press Enter'} className="min-w-0 flex-1 basis-40 bg-transparent text-sm outline-none" />
            </div>
            <Err k="stack" />
          </div>

          <div>
            <label htmlFor="pf-features" className={label}>Key features <span className="font-normal text-muted">(one per line)</span></label>
            <textarea id="pf-features" rows={3} className="field resize-y" value={v.features} onChange={set('features')} />
            <Err k="features" />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div><label htmlFor="pf-gh" className={label}>GitHub repository URL</label>
              <input id="pf-gh" type="url" className="field" placeholder="https://github.com/…" value={v.github} onChange={set('github')} aria-invalid={errors.github ? 'true' : 'false'} /><Err k="github" /></div>
            <div><label htmlFor="pf-live" className={label}>Live demo URL</label>
              <input id="pf-live" type="url" className="field" placeholder="https://…" value={v.live} onChange={set('live')} aria-invalid={errors.live ? 'true' : 'false'} /><Err k="live" /></div>
          </div>

          <div>
            <p className={label}>Thumbnail <span className="font-normal text-muted">(JPG, PNG or WebP, max {MAX_MB} MB)</span></p>
            <div className="flex flex-wrap items-center gap-4">
              <div className="grid h-24 w-40 place-items-center overflow-hidden rounded-xl border border-dashed" style={{ borderColor: 'var(--glass-border)' }}>
                {shownThumb ? <img src={shownThumb} alt="Thumbnail preview" className="h-full w-full object-cover" /> : <ImagePlus className="text-muted" />}
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="btn-ghost cursor-pointer !px-4 !py-2 text-xs">Choose image<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={pickThumb} /></label>
                {(thumb || (project?.thumbnail && !removeThumb)) && (
                  <button type="button" onClick={() => { setThumb(null); setRemoveThumb(true); }} className="btn-ghost !px-4 !py-2 text-xs text-red-300"><Trash2 size={13} /> Remove</button>
                )}
              </div>
            </div>
            <Err k="thumbnail" />
          </div>

          <div>
            <p className={label}>Project images <span className="font-normal text-muted">({keptImages.length + newImages.length}/{MAX_IMAGES})</span></p>
            <div className="flex flex-wrap gap-3">
              {keptImages.map((p) => (
                <div key={p} className="group relative h-20 w-28 overflow-hidden rounded-lg">
                  <img src={assetUrl(p)} alt="" className="h-full w-full object-cover" />
                  <button type="button" onClick={() => setKeptImages((k) => k.filter((x) => x !== p))} aria-label="Remove image" className="absolute inset-0 grid place-items-center bg-black/60 opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:left-auto [@media(hover:none)]:top-auto [@media(hover:none)]:h-8 [@media(hover:none)]:w-8 [@media(hover:none)]:rounded-tl-lg [@media(hover:none)]:opacity-100"><Trash2 size={16} /></button>
                </div>
              ))}
              {imagePreviews.map((u, i) => (
                <div key={u} className="group relative h-20 w-28 overflow-hidden rounded-lg ring-2 ring-violet/60">
                  <img src={u} alt="" className="h-full w-full object-cover" />
                  <button type="button" onClick={() => setNewImages((f) => f.filter((_, j) => j !== i))} aria-label="Remove image" className="absolute inset-0 grid place-items-center bg-black/60 opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:left-auto [@media(hover:none)]:top-auto [@media(hover:none)]:h-8 [@media(hover:none)]:w-8 [@media(hover:none)]:rounded-tl-lg [@media(hover:none)]:opacity-100"><Trash2 size={16} /></button>
                </div>
              ))}
              {keptImages.length + newImages.length < MAX_IMAGES && (
                <label className="grid h-20 w-28 cursor-pointer place-items-center rounded-lg border border-dashed text-muted hover:text-fg" style={{ borderColor: 'var(--glass-border)' }}>
                  <ImagePlus size={20} /><span className="sr-only">Add images</span>
                  <input type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={pickImages} />
                </label>
              )}
            </div>
            <Err k="images" />
          </div>

          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={v.published} onChange={set('published')} className="h-4 w-4 accent-violet" /> Published (visible on the public site)</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={v.featured} onChange={set('featured')} className="h-4 w-4 accent-violet" /> Featured</label>
          </div>
        </div>

        <div className="sticky bottom-0 -mx-5 -mb-5 mt-8 flex justify-end gap-3 rounded-b-3xl border-t border-fg/10 bg-bg px-5 py-4 sm:-mx-8 sm:-mb-8 sm:px-8">
          <button type="button" onClick={onClose} disabled={busy} className="btn-ghost">Cancel</button>
          <button type="submit" disabled={busy} className="btn-primary">{busy ? <><Loader2 size={16} className="animate-spin" /> Saving…</> : editing ? 'Save changes' : 'Create project'}</button>
        </div>
      </motion.form>
    </motion.div>
  );
}
