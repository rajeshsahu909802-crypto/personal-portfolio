import { motion } from 'framer-motion';

export default function FilterTabs({ options, value, onChange, label, idPrefix }) {
  return (
    <div role="group" aria-label={label} className="mb-10 flex flex-wrap justify-center gap-2">
      {options.map((o) => {
        const on = value === o;
        return (
          <button key={o} onClick={() => onChange(o)} aria-pressed={on} id={`${idPrefix}-${o}`}
            className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors ${on ? 'text-white' : 'glass text-muted hover:text-fg'}`}>
            {on && <motion.span layoutId={`${idPrefix}-pill`} className="absolute inset-0 -z-0 rounded-full" style={{ backgroundImage: 'linear-gradient(110deg,#3b82f6,#8b5cf6)' }} transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
            <span className="relative z-10">{o}</span>
          </button>
        );
      })}
    </div>
  );
}
