import { motion } from 'framer-motion';
import { ExternalLink, Eye } from 'lucide-react';
import { FaGithub } from 'react-icons/fa';
import ProjectThumb from './ProjectThumb';

function LinkBtn({ href, children, label, Icon }) {
  const base = 'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition';
  if (!href) {
    return <span role="link" aria-disabled="true" title={`${label} not added yet`} className={`${base} cursor-not-allowed opacity-45`} style={{ borderColor: 'var(--glass-border)' }}><Icon size={13} />{children}</span>;
  }
  return <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className={`${base} hover:border-violet/60 hover:text-accent`} style={{ borderColor: 'var(--glass-border)' }}><Icon size={13} />{children}</a>;
}

export default function ProjectCard({ project, onOpen }) {
  const { title, description, stack, category, hue, github, live, sample, image } = project;
  return (
    <motion.article layout initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.94 }} transition={{ duration: 0.35 }}
      className="glass glass-hover group flex flex-col overflow-hidden rounded-3xl">
      <div className="relative aspect-[16/9] overflow-hidden">
        <div className="h-full w-full transition-transform duration-500 group-hover:scale-105"><ProjectThumb hue={hue} title={title} image={image} /></div>
        <span className="absolute left-3 top-3 rounded-full bg-black/60 px-3 py-1 text-[11px] font-medium text-white backdrop-blur">{category}</span>
        {sample && <span className="absolute right-3 top-3 rounded-full bg-amber-400/90 px-3 py-1 text-[11px] font-semibold text-black">Sample placeholder</span>}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-semibold">{title}</h3>
        <p className="mt-2 flex-1 text-sm text-muted">{description}</p>
        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technology stack">
          {stack.map((t) => <li key={t} className="chip !py-0.5 !text-[11px]">{t}</li>)}
        </ul>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {(github || sample) && <LinkBtn href={github} label={`${title} GitHub repository`} Icon={FaGithub}>Code</LinkBtn>}
          {(live || sample) && <LinkBtn href={live} label={`${title} live demo`} Icon={ExternalLink}>Live Demo</LinkBtn>}
          <button onClick={() => onOpen(project)} className="ml-auto inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white transition hover:brightness-110" style={{ backgroundImage: 'linear-gradient(110deg,#3b82f6,#8b5cf6)' }}>
            <Eye size={13} /> View Details<span className="sr-only"> for {title}</span>
          </button>
        </div>
      </div>
    </motion.article>
  );
}
