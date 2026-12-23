import { certifications } from '../data/certifications';
import { projects } from '../data/projects';
import { skillCategories } from '../data/skills';
import { profile } from '../data/profile';
import { Seal } from './Decor';

const pad = (n) => String(n).padStart(2, '0');
// Counted from your own data files, so the numbers are always true.
const STATS = [
  { value: pad(certifications.length), label: 'Certifications' },
  { value: pad(projects.filter((p) => !p.sample && p.live).length), label: 'Live Projects' },
  { value: `${skillCategories.reduce((n, c) => n + c.skills.length, 0)}+`, label: 'Skills' },
];

function Portrait() {
  return (
    <div className="relative mx-auto aspect-[10/12] w-full max-w-[400px]">
      <svg className="pointer-events-none absolute -left-[18%] bottom-[-4%] h-[48%] w-[136%] text-cobalt" viewBox="0 0 420 220" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <path d="M12 118 C 52 62, 130 58, 128 120 C 126 176, 56 188, 62 140 C 68 90, 198 76, 208 134 C 218 190, 152 198, 166 150 C 180 100, 326 68, 356 118 C 384 166, 304 205, 294 156 C 284 106, 368 62, 412 46" strokeLinecap="round" />
      </svg>
      <div className="absolute bottom-[3.5%] left-[4%] right-[3%] top-[22%] rotate-[5deg] rounded-[22px] bg-gradient-to-br from-[#3B74FF] to-[#1538B8] shadow-[0_28px_60px_-22px_rgba(21,56,184,0.6)]" />
      <img
        src={profile.cutout}
        alt={`Portrait of ${profile.name}`}
        width="800"
        height="1090"
        className="relative h-full w-full object-cover object-top [clip-path:polygon(0_0,100%_0,100%_34%,93%_98.5%,0_91.3%)]"
      />
    </div>
  );
}

export default function Hero({ onOpenContact }) {
  const socials = [
    { label: 'Gh', title: 'GitHub', href: profile.social.github },
    { label: 'In', title: 'LinkedIn', href: profile.social.linkedin },
    { label: 'Ig', title: 'Instagram', href: profile.social.instagram },
    { label: 'Cv', title: 'Resume', href: profile.resume },
  ].filter((s) => s.href);

  return (
    <section id="home">
      <div className="relative">
        {/* Headline band */}
        <div className="blue-grain-tr relative border-b border-hairline px-6 py-12 sm:px-10 sm:py-16 md:px-14 lg:min-h-[500px]">
          <p className="pointer-events-none absolute right-10 top-10 hidden h-[96px] w-[180px] -rotate-12 flex-col items-center justify-center rounded-[50%] border border-ink/70 text-[12px] font-semibold uppercase leading-snug tracking-[0.06em] md:flex">
            <span>Let&apos;s</span>
            <span className="border-b border-ink">build &amp; ship</span>
          </p>
          <h1 className="relative text-[clamp(50px,13vw,104px)] font-medium leading-[0.98] tracking-[-0.02em]">
            <span className="block">Full-Stack</span>
            <span className="block text-cobalt">Coder &amp;</span>
            <span className="flex items-center gap-4">
              more
              <svg className="h-[0.45em] w-[0.45em] text-cobalt" viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">
                <path d="M24 2C24.8 14.5 33.5 23.2 46 24C33.5 24.8 24.8 33.5 24 46C23.2 33.5 14.5 24.8 2 24C14.5 23.2 23.2 14.5 24 2Z" />
              </svg>
            </span>
          </h1>
          <div className="mt-9 flex flex-wrap gap-3">
            <button type="button" onClick={onOpenContact} className="btn-blue">Let&apos;s Talk <span aria-hidden="true">↗</span></button>
            <a href="#projects" className="inline-flex items-center border border-ink/30 bg-white/70 px-5 py-3 text-[14px] font-medium hover:border-cobalt hover:text-cobalt">View Projects</a>
          </div>
        </div>

        {/* Photo: between the two bands on small screens, overlapping the divider on large ones */}
        <div className="px-8 pt-10 lg:absolute lg:right-12 lg:top-[150px] lg:z-10 lg:w-[360px] lg:p-0 xl:right-16 xl:w-[400px]">
          <Portrait />
        </div>

        {/* Introduction band */}
        <div id="about" className="blue-grain-bottom relative scroll-mt-20 border-b border-hairline px-6 pb-12 pt-10 sm:px-10 md:px-14 lg:pb-16 lg:pt-14">
          <div className="lg:max-w-[calc(100%-390px)] xl:max-w-[600px]">
            <p className="text-[20px] font-medium uppercase text-[#7E8594] sm:text-[26px]">Hi, I&apos;m <span aria-hidden="true">👋</span></p>
            <h2 className="mt-1 text-[42px] font-medium leading-[1.05] tracking-[-0.02em] sm:text-[60px]">{profile.name}</h2>
            <p className="mt-6 text-[20px] leading-[1.55] sm:text-[24px]">
              I&apos;m a <span className="bio-accent">MERN stack</span> full-stack developer with a <span className="bio-accent">cybersecurity &amp; AI</span> focus, based in {profile.location}.
            </p>
            <p className="mt-4 text-[15px] leading-[1.75] text-muted">{profile.intro}</p>
          </div>
          <div className="mt-10 flex flex-wrap items-end justify-between gap-8">
            <div>
              <p className="mb-3 text-[12px] font-bold uppercase tracking-[0.06em]">Follow Me</p>
              <div className="flex gap-2.5">
                {socials.map((s, i) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className={`social-circle ${i === 0 ? 'filled' : ''}`} aria-label={s.title} title={s.title}>{s.label}</a>
                ))}
              </div>
            </div>
            <Seal onClick={onOpenContact} className="relative ml-auto" />
          </div>
        </div>
      </div>

      <dl className="grid grid-cols-3 border-b border-hairline">
        {STATS.map((s) => (
          <div key={s.label} className="flex flex-col-reverse items-center px-2 py-8 text-center sm:py-12">
            <dt className="mt-2 text-[12px] font-medium text-muted sm:text-[14px]">{s.label}</dt>
            <dd className="font-display text-[34px] leading-none sm:text-[54px]">{s.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
