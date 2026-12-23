import { motion } from 'framer-motion';

// Animated accent line draws in when scrolled into view. It is decorative, NOT a proficiency score.
// A real bar appears only if a category has an explicit numeric `level`.
export default function SkillCard({ category, index, Icon }) {
  const { title, blurb, skills, gradient, level } = category;
  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.55, delay: (index % 3) * 0.1 }}
      className="glass glass-hover group relative overflow-hidden rounded-3xl p-6"
    >
      <div className={`pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br ${gradient} opacity-20 blur-2xl transition-opacity duration-500 group-hover:opacity-50`} />
      <div className="mb-4 flex items-center gap-3">
        <span className={`grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br ${gradient} text-white shadow-lg`}><Icon size={22} /></span>
        <h3 className="font-display text-lg font-semibold leading-tight">{title}</h3>
      </div>
      <p className="mb-5 text-sm text-muted">{blurb}</p>

      <div className="mb-5 h-1 overflow-hidden rounded-full bg-fg/10" role={level != null ? 'progressbar' : 'presentation'} aria-valuenow={level ?? undefined} aria-valuemin={level != null ? 0 : undefined} aria-valuemax={level != null ? 100 : undefined} aria-label={level != null ? `${title} proficiency` : undefined}>
        <motion.div
          className={`h-full rounded-full bg-gradient-to-r ${gradient}`}
          initial={{ width: 0 }}
          whileInView={{ width: level != null ? `${level}%` : '100%' }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, delay: 0.2, ease: 'easeOut' }}
        />
      </div>

      <ul className="flex flex-wrap gap-2">
        {skills.map((s, i) => (
          <motion.li
            key={s.name}
            initial={{ opacity: 0, scale: 0.85 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.25 + i * 0.05 }}
            className="chip transition-colors hover:border-violet/60 hover:text-fg"
          >
            <s.icon size={14} className="text-accent" aria-hidden="true" />
            {s.name}
          </motion.li>
        ))}
      </ul>
    </motion.article>
  );
}
