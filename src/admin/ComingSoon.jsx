import { useLocation } from 'react-router-dom';
import { Hammer } from 'lucide-react';
import { adminNav } from './adminNav';

const PHASE_NAMES = {
  4: 'Phase 4: Certificate CRUD',
  5: 'Phase 5: Personal information and portfolio CMS',
  6: 'Phase 6: Feedback and contact message management',
  7: 'Phase 7: Visitor analytics',
  8: 'Phase 8: Resume and file management',
  9: 'Phase 9: Database health, backup and recovery',
  later: 'A later phase (after the core CMS)',
};

export default function ComingSoon() {
  const { pathname } = useLocation();
  const item = adminNav.find((n) => n.to === pathname);
  return (
    <div className="glass mx-auto mt-10 max-w-xl rounded-3xl p-10 text-center">
      <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-violet/20 text-accent"><Hammer size={26} /></span>
      <h1 className="font-display text-2xl font-bold">{item?.label ?? 'Page not found'}</h1>
      {item ? (
        <p className="mt-3 text-muted">This module is not built yet. It is planned for <strong className="text-fg">{PHASE_NAMES[item.phase] ?? 'a later phase'}</strong>.</p>
      ) : (
        <p className="mt-3 text-muted">There is nothing at this address.</p>
      )}
    </div>
  );
}
