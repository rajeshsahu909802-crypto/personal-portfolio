import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import useActiveSection from '../hooks/useActiveSection';

// Listed in the order the sections appear on the page.
const LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Work' },
  { id: 'certifications', label: 'Credentials' },
  { id: 'contact', label: 'Contact' },
];
const IDS = LINKS.map((l) => l.id); // stable reference, so the observer is created once

export default function Navbar({ onOpenContact }) {
  const [open, setOpen] = useState(false);
  const active = useActiveSection(IDS);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-[1200px] items-center justify-between px-5 sm:px-8 md:px-14">
        <a href="#home" className="font-display text-[26px] font-semibold italic tracking-tight hover:text-cobalt">Rajesh.</a>

        <nav aria-label="Primary" className="hidden items-center gap-1 text-[14px] font-medium md:flex lg:gap-4">
          {LINKS.map((l) => (
            <a key={l.id} href={`#${l.id}`} aria-current={active === l.id ? 'true' : undefined}
              className={`rounded-[50%] border px-3 py-1.5 transition-colors lg:px-5 ${active === l.id ? 'border-cobalt text-cobalt' : 'border-transparent hover:text-cobalt'}`}>
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <button type="button" onClick={onOpenContact} className="hidden items-center gap-2 border border-ink px-4 py-2 text-[13px] font-medium transition-colors hover:bg-ink hover:text-white sm:inline-flex md:hidden lg:inline-flex">
            Let&apos;s Talk <span aria-hidden="true">↗</span>
          </button>
          <button type="button" onClick={() => setOpen((o) => !o)} aria-label="Toggle navigation menu" aria-expanded={open}
            className="inline-flex h-11 w-11 items-center justify-center border border-hairline md:hidden">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <nav aria-label="Mobile" className="flex max-h-[calc(100dvh-72px)] flex-col overflow-y-auto border-t border-hairline bg-white px-6 py-4 md:hidden">
          {LINKS.map((l) => (
            <a key={l.id} href={`#${l.id}`} onClick={() => setOpen(false)} className={`py-3 text-[16px] font-medium ${active === l.id ? 'text-cobalt' : ''}`}>{l.label}</a>
          ))}
          <button type="button" onClick={() => { setOpen(false); onOpenContact(); }} className="btn-blue mt-3 justify-center">
            Let&apos;s Talk <span aria-hidden="true">↗</span>
          </button>
        </nav>
      )}
    </header>
  );
}
