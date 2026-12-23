import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, ExternalLink, X } from 'lucide-react';
import { FaGithub } from 'react-icons/fa';
import ProjectThumb from './ProjectThumb';

export default function ProjectModal({ project, onClose }) {
  const closeRef = useRef(null);

  useEffect(() => {
    const prev = document.activeElement;
    closeRef.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') return onClose();
      if (e.key !== 'Tab') return;
      const nodes = document.querySelectorAll('#project-dialog button, #project-dialog a[href]');
      if (!nodes.length) return;
      const first = nodes[0], last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = overflow; prev?.focus?.(); };
  }, [onClose]);

  const { title, details, features, stack, hue, github, live, sample, category, image, gallery = [] } = project;
  return (
    <motion.div className="fixed inset-0 z-[80] grid place-items-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div id="project-dialog" role="dialog" aria-modal="true" aria-labelledby="project-dialog-title" onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, y: 40, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 30, scale: 0.96 }}
        className="relative w-full max-w-2xl overflow-hidden rounded-3xl border bg-bg shadow-2xl" style={{ borderColor: 'var(--glass-border)' }}>
        <button ref={closeRef} onClick={onClose} aria-label="Close project details" className="absolute right-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-full bg-black/60 text-white backdrop-blur hover:bg-black/80"><X size={18} /></button>
        <div className="aspect-[16/7] overflow-hidden"><ProjectThumb hue={hue} title={title} image={image} /></div>
        <div className="p-6 sm:p-8">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="chip">{category}</span>
            {sample && <span className="rounded-full bg-amber-400/90 px-3 py-1 text-[11px] font-semibold text-black">Sample placeholder, not a real project</span>}
          </div>
          <h3 id="project-dialog-title" className="font-display text-2xl font-bold">{title}</h3>
          <p className="mt-3 text-muted">{details}</p>
          {gallery.length > 0 && (
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {gallery.map((src) => <img key={src} src={src} alt={`${title} screenshot`} loading="lazy" className="aspect-video w-full rounded-xl object-cover" />)}
            </div>
          )}
          <h4 className="mb-2 mt-6 font-display text-sm font-semibold uppercase tracking-wider text-accent">Key features</h4>
          <ul className="space-y-2 text-sm">
            {(features || []).map((f) => <li key={f} className="flex gap-2"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />{f}</li>)}
          </ul>
          <h4 className="mb-2 mt-6 font-display text-sm font-semibold uppercase tracking-wider text-accent">Tech stack</h4>
          <ul className="flex flex-wrap gap-2">{stack.map((t) => <li key={t} className="chip">{t}</li>)}</ul>
          <div className="mt-8 flex flex-wrap gap-3">
            {github ? <a href={github} target="_blank" rel="noopener noreferrer" className="btn-ghost"><FaGithub size={16} /> Source code</a> : sample && <span aria-disabled="true" className="btn-ghost cursor-not-allowed opacity-50"><FaGithub size={16} /> Repo link not added</span>}
            {live ? <a href={live} target="_blank" rel="noopener noreferrer" className="btn-primary"><ExternalLink size={16} /> Live demo</a> : sample && <span aria-disabled="true" className="btn-primary cursor-not-allowed opacity-50"><ExternalLink size={16} /> Demo link not added</span>}
          </div>
          {sample && <p className="mt-5 text-xs text-muted">Edit <code className="font-mono text-accent">src/data/projects.js</code> to replace this with your real project.</p>}
        </div>
      </motion.div>
    </motion.div>
  );
}
