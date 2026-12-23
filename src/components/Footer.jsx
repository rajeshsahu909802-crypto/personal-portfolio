import { useState } from 'react';
import { profile } from '../data/profile';
import { sendContactMessage } from '../services/api';

export default function Footer({ notify, onOpenContact }) {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);

  const handleQuick = async (e) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(cleaned)) {
      notify?.({ type: 'error', title: 'Invalid email', message: 'Please enter a valid email address.' });
      return;
    }
    setBusy(true);
    try {
      await sendContactMessage({
        name: 'Quick Connect Visitor',
        email: cleaned,
        subject: 'Quick Connect Subscription',
        message: `Visitor ${cleaned} requested to stay connected from the portfolio footer.`,
      });
      setEmail('');
      notify?.({ type: 'success', title: 'Connected!', message: 'Thanks for connecting with Rajesh.' });
    } catch (err) {
      notify?.({ type: 'error', title: 'Could not connect', message: err.message || 'Please try again.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <footer className="blue-grain-bottom bg-white px-6 pb-12 pt-14 sm:px-10 md:px-14">
      <div className="grid grid-cols-1 items-start gap-10 md:grid-cols-12">
        <div className="md:col-span-7">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center bg-ink text-sm font-bold text-white">R</span>
            <span className="font-display text-[22px] font-semibold italic text-ink">Rajesh.</span>
          </div>
          <h3 className="mt-6 max-w-[380px] text-[28px] font-semibold leading-[1.2] tracking-[-0.025em] text-ink sm:text-[34px]">
            Today, improve your business with quality.
          </h3>
          <p className="mt-5 text-[13px] leading-relaxed text-muted">
            {profile.location}<br />
            Shri Ram Institute of Science &amp; Technology (B.Tech CSE)
          </p>
        </div>

        <div className="md:col-span-5 md:pt-8">
          <p className="mb-3 text-[13px] font-semibold text-ink">Quick Connect</p>
          <form onSubmit={handleQuick} className="flex max-w-[360px] items-stretch border border-ink/80 bg-white" noValidate>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-label="Your email"
              placeholder="your.email@domain.com"
              className="w-full min-w-0 bg-transparent px-4 py-3 text-base sm:text-[13px] text-ink placeholder:text-muted/70 focus:outline-none"
            />
            <button type="submit" disabled={busy} aria-label="Connect" className="flex w-12 shrink-0 items-center justify-center bg-ink text-white transition-colors hover:bg-cobalt disabled:opacity-50">
              →
            </button>
          </form>

          <div className="mt-6 flex items-center gap-2.5">
            {profile.social.github && <a href={profile.social.github} target="_blank" rel="noopener noreferrer" className="social-circle" aria-label="GitHub">Gh</a>}
            {profile.social.linkedin && <a href={profile.social.linkedin} target="_blank" rel="noopener noreferrer" className="social-circle" aria-label="LinkedIn">In</a>}
            {profile.social.instagram && <a href={profile.social.instagram} target="_blank" rel="noopener noreferrer" className="social-circle" aria-label="Instagram">Ig</a>}
            <a href="#certifications" className="social-circle" aria-label="Credentials">Cr</a>
            <button type="button" onClick={onOpenContact} className="social-circle" aria-label="Send message">✉</button>
          </div>
        </div>
      </div>

      <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-hairline pt-6 text-[12px] text-muted sm:flex-row">
        <p>© {new Date().getFullYear()} {profile.name}. All rights reserved.</p>
        <a href="#home" className="font-medium hover:text-cobalt transition-colors">Back to top ↑</a>
      </div>
    </footer>
  );
}
