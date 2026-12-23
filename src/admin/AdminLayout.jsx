import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { buildAdminNav } from './adminNav';

function NavItems({ onNavigate, navItems }) {
  const { logout } = useAuth();
  return (
    <nav aria-label="Admin" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
      {navItems.map(({ to, end, label, icon: Icon, phase }) => (
        <NavLink key={to} to={to} end={end} onClick={onNavigate}
          className={({ isActive }) => `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${isActive ? 'bg-violet/20 text-fg ring-1 ring-violet/40' : 'text-muted hover:bg-fg/5 hover:text-fg'}`}>
          <Icon size={18} className="shrink-0" aria-hidden="true" />
          <span className="flex-1 truncate">{label}</span>
          {phase && <span className="rounded-full bg-fg/10 px-2 py-0.5 text-[10px] font-mono text-muted">{phase === 'later' ? 'soon' : `P${phase}`}</span>}
        </NavLink>
      ))}
      <button onClick={logout} className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-300 transition-colors hover:bg-red-500/10">
        <LogOut size={18} aria-hidden="true" /> Logout
      </button>
    </nav>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-3 px-5 py-5">
      <span className="grid h-10 w-10 place-items-center rounded-xl font-display text-sm font-bold text-white" style={{ backgroundImage: 'linear-gradient(135deg,#3b82f6,#8b5cf6)' }}>RS</span>
      <div>
        <p className="font-display text-base font-bold leading-tight">Rajesh<span className="text-accent">.dev</span></p>
        <p className="font-mono text-[10px] uppercase tracking-widest text-muted">Admin panel</p>
      </div>
    </div>
  );
}

export default function AdminLayout({ basePath }) {
  const navItems = buildAdminNav(basePath);
  const { admin } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [location.pathname]);
  useEffect(() => { document.title = 'Admin | Rajesh.dev'; }, []);

  return (
    <div className="dark min-h-screen bg-bg text-fg">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-0">
        <div className="absolute -left-32 top-0 h-96 w-96 rounded-full bg-electric/10 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-violet/10 blur-[120px]" />
      </div>

      {/* Desktop sidebar */}
      <aside className="glass fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-y-0 border-l-0 lg:flex">
        <Brand />
        <NavItems navItems={navItems} />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden" />
            <motion.aside initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }} transition={{ type: 'spring', stiffness: 320, damping: 34 }} className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r bg-bg lg:hidden" style={{ borderColor: 'var(--glass-border)' }} aria-label="Admin navigation">
              <button onClick={() => setOpen(false)} aria-label="Close menu" className="absolute right-3 top-4 rounded-lg p-2 text-muted hover:text-fg"><X size={18} /></button>
              <Brand />
              <NavItems navItems={navItems} onNavigate={() => setOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="relative z-10 min-w-0 lg:pl-64">
        <header className="glass sticky top-0 z-20 flex items-center justify-between gap-3 border-x-0 border-t-0 px-4 py-3 sm:px-8">
          <button onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} className="grid h-10 w-10 place-items-center rounded-xl lg:hidden"><Menu size={20} /></button>
          <p className="hidden text-sm text-muted lg:block">Welcome back, <span className="font-medium text-fg">{admin?.name}</span></p>
          <div className="flex items-center gap-3">
            <a href="/" target="_blank" rel="noopener noreferrer" className="btn-ghost whitespace-nowrap !px-4 !py-2 text-xs"><ExternalLink size={14} /> View site</a>
            <span className="grid h-9 w-9 place-items-center rounded-full text-xs font-bold text-white" style={{ backgroundImage: 'linear-gradient(135deg,#3b82f6,#8b5cf6)' }} aria-hidden="true">{admin?.name?.[0]?.toUpperCase()}</span>
          </div>
        </header>
        <main id="admin-main" className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
