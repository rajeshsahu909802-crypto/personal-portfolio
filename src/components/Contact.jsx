import { useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { sendContactMessage } from '../services/api';
import { Seal } from './Decor';

const initial = { name: '', email: '', subject: '', message: '', website: '' };

export default function Contact({ notify, modalOpen, setModalOpen }) {
  const [values, setValues] = useState(initial);
  const [sending, setSending] = useState(false);

  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }));

  useEffect(() => {
    if (!modalOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setModalOpen(false);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = overflow; window.removeEventListener('keydown', onKey); };
  }, [modalOpen, setModalOpen]);

  const onSubmit = async (e) => {
    e.preventDefault();
    const problem =
      (values.name.trim().length < 2 && 'Enter your name (at least 2 characters).') ||
      (!/^\S+@\S+\.\S+$/.test(values.email.trim()) && 'Enter a valid email address.') ||
      (values.subject.trim().length < 3 && 'Subject needs at least 3 characters.') ||
      (values.message.trim().length < 10 && 'Message needs at least 10 characters.');
    if (problem) {
      notify?.({ type: 'error', title: 'Please check the form', message: problem });
      return;
    }
    if (values.website) return;
    setSending(true);
    try {
      const { website, ...payload } = values;
      const res = await sendContactMessage(payload);
      notify?.({
        type: 'success',
        title: res.mode === 'mailto' ? 'Opening email app' : 'Message sent!',
        message: "Thanks for reaching out. I'll get back to you soon.",
      });
      setValues(initial);
      setModalOpen?.(false);
    } catch (err) {
      notify?.({ type: 'error', title: 'Could not send message', message: err.message || 'Please try again.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <section id="contact" className="relative scroll-mt-20 overflow-hidden border-b border-hairline bg-white px-6 py-20 sm:px-10 md:px-14 md:py-28">
        <div className="relative z-10 mx-auto max-w-[780px] text-center">
          <h2 className="text-[38px] font-semibold leading-[1.1] tracking-[-0.02em] sm:text-[56px]">
            Anything in Mind?<br />Let’s Talk
          </h2>

          <div className="relative mt-10 flex items-center justify-center">
            <svg className="pointer-events-none mr-4 hidden h-36 w-56 text-cobalt md:block" viewBox="0 0 220 140" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
              <path d="M12 118 C 12 68, 72 48, 86 84 C 98 116, 54 134, 52 96 C 50 56, 122 30, 142 66 C 158 96, 114 118, 112 78 C 110 38, 178 16, 198 54 C 212 82, 178 104, 168 68 C 160 40, 192 16, 212 10" strokeLinecap="round" />
            </svg>
            <Seal onClick={() => setModalOpen(true)} color="text-ink" className="relative" />
            <svg className="pointer-events-none ml-4 hidden h-36 w-56 text-cobalt md:block" viewBox="0 0 220 140" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
              <path d="M10 34 C 58 18, 108 46, 94 78 C 82 104, 34 92, 46 64 C 58 36, 134 38, 148 76 C 160 108, 104 126, 96 92 C 88 60, 168 58, 190 96 C 206 122, 152 134, 146 108 C 142 90, 186 86, 212 102" strokeLinecap="round" />
            </svg>
          </div>

          <p className="mt-7 text-[14px] text-muted">
            Open for internships, freelance web apps, and hackathon collaborations.
          </p>
        </div>
      </section>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-3 backdrop-blur-sm sm:p-4" role="dialog" aria-modal="true" aria-label="Contact form">
          <div className="max-h-[calc(100dvh-24px)] w-full max-w-[540px] overflow-y-auto rounded-[20px] border border-hairline bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-hairline px-6 py-5 sm:px-8">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-cobalt">Get In Touch</p>
                <h3 className="text-[22px] font-semibold tracking-[-0.02em] text-ink">Let’s Build Something</h3>
              </div>
              <button type="button" aria-label="Close" onClick={() => setModalOpen?.(false)} className="flex h-9 shrink-0 w-9 items-center justify-center rounded-full border border-hairline text-ink hover:border-cobalt hover:text-cobalt">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={onSubmit} className="space-y-4 p-6 sm:p-8" noValidate>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <input type="text" required aria-label="Full name" placeholder="Full Name" value={values.name} onChange={set('name')} className="field" />
                <input type="email" required aria-label="Email address" placeholder="Email Address" value={values.email} onChange={set('email')} className="field" />
              </div>
              <input type="text" required aria-label="Subject" placeholder="Subject" value={values.subject} onChange={set('subject')} className="field" />
              <textarea rows={4} required aria-label="Message" placeholder="Tell me about your project or opportunity..." value={values.message} onChange={set('message')} className="field resize-y" />
              <div aria-hidden="true" className="hidden"><input tabIndex={-1} value={values.website} onChange={set('website')} /></div>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button type="button" onClick={() => setModalOpen?.(false)} className="px-4 py-2.5 text-[13px] font-medium text-muted hover:text-ink">Cancel</button>
                <button type="submit" disabled={sending} className="inline-flex items-center gap-2 bg-cobalt px-6 py-2.5 text-[13px] font-semibold text-white hover:bg-cobaltDark disabled:opacity-50">
                  {sending ? <><Loader2 size={14} className="animate-spin" /> Sending…</> : <><span>Send Message</span><span>↗</span></>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
