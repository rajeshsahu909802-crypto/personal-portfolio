import { motion } from 'framer-motion';
import { profile } from '../data/profile';

export default function Loader() {
  return (
    <motion.div
      role="status"
      aria-label="Loading portfolio"
      className="fixed inset-0 z-[100] grid place-items-center bg-bg"
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex flex-col items-center gap-8">
        <div className="relative grid h-28 w-28 place-items-center">
          <div className="absolute inset-0 animate-spin-slow rounded-full" style={{ background: 'conic-gradient(from 0deg, transparent 0 55%, #3b82f6, #8b5cf6, #22d3ee)', mask: 'radial-gradient(circle, transparent 60%, #000 62%)', WebkitMask: 'radial-gradient(circle, transparent 60%, #000 62%)' }} />
          <motion.span initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.6 }} className="font-display text-3xl font-bold text-gradient">
            {profile.initials}
          </motion.span>
        </div>
        <div className="h-1 w-48 overflow-hidden rounded-full bg-fg/10">
          <motion.div className="h-full rounded-full bg-gradient-to-r from-electric via-violet to-cyan" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 1.3, ease: 'easeInOut' }} />
        </div>
        <p className="font-mono text-xs tracking-[0.3em] text-muted">LOADING<span className="animate-blink">_</span></p>
      </div>
    </motion.div>
  );
}
