import { useState } from 'react';
import { Code2, Layers, MonitorSmartphone } from 'lucide-react';
import { skillCategories } from '../data/skills';

const CARDS = [
  {
    bg: 'bg-cobalt text-white',
    iconBg: 'bg-white/15 text-white',
    sub: 'text-white/80',
    check: 'text-white',
    icon: MonitorSmartphone,
    title: 'MERN & Full-Stack Development.',
    desc: 'Responsive, scalable web applications end-to-end.',
    points: ['React.js & Tailwind CSS', 'Node.js & Express APIs', 'MongoDB & MySQL', 'JWT Auth & Admin CMS'],
    href: '#projects',
  },
  {
    bg: 'bg-periwinkle text-ink',
    iconBg: 'bg-cobalt/10 text-cobalt',
    sub: 'text-ink/70',
    check: 'text-cobalt font-bold',
    icon: Code2,
    title: 'AI & Smart Web Integrations.',
    desc: 'Exploring how AI powers real digital products.',
    points: ['Generative AI Assistants', 'Google AI Studio & APIs', 'Machine Learning Basics', 'Python, Java, C & C++'],
    href: '#projects',
  },
  {
    bg: 'bg-ice text-ink',
    iconBg: 'bg-cobalt/10 text-cobalt',
    sub: 'text-ink/65',
    check: 'text-cobalt font-bold',
    icon: Layers,
    title: 'Cybersecurity & Interface Design.',
    desc: 'Clean interfaces backed by secure engineering.',
    points: ['Responsive UI / UX Design', 'Web Application Security', 'Network Security Basics', 'Auth & Data Protection'],
    href: '#certifications',
  },
];

export default function Skills() {
  const [expanded, setExpanded] = useState(false);

  return (
    <section id="skills" className="blue-grain-bl scroll-mt-16 border-b border-hairline px-6 py-16 sm:px-10 md:px-14 md:py-20">
      <div className="mb-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <h2 className="h-section max-w-[430px]">
          All kind of coding solution.
        </h2>
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          aria-expanded={expanded}
          className="btn-blue self-start sm:self-end"
        >
          <span>{expanded ? 'Hide Full Matrix' : 'Explore All Skills'}</span>
          <span aria-hidden="true">↗</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <article
              key={card.title}
              className={`${card.bg} flex flex-col lg:min-h-[400px] justify-between rounded-[22px] p-7 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl sm:p-8`}
            >
              <div>
                <div className={`${card.iconBg} mb-7 flex h-12 w-12 items-center justify-center rounded-xl`}>
                  <Icon size={24} />
                </div>
                <h3 className="text-[24px] font-medium leading-[1.25] tracking-[-0.015em]">{card.title}</h3>
                <p className={`mt-3 text-[13px] ${card.sub}`}>{card.desc}</p>
                <ul className="mt-6 space-y-2.5 text-[13.5px]">
                  {card.points.map((pt) => (
                    <li key={pt} className="flex items-center gap-2.5">
                      <span className={card.check}>✓</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-8 flex justify-end">
                <a href={card.href} aria-label={card.title} className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-sm font-semibold text-cobalt transition-transform hover:scale-105">
                  ↗
                </a>
              </div>
            </article>
          );
        })}
      </div>

      {expanded && (
        <div className="mt-8 grid grid-cols-1 gap-5 border-t border-hairline pt-8 sm:grid-cols-2 lg:grid-cols-3">
          {skillCategories.map((cat) => (
            <div key={cat.id} className="rounded-2xl border border-hairline bg-white p-5">
              <h4 className="text-[15px] font-semibold text-ink">{cat.title}</h4>
              <div className="mt-3 flex flex-wrap gap-2">
                {cat.skills.map((sk) => (
                  <span key={sk.name} className="rounded-md bg-ice px-2.5 py-1 text-[12px] font-medium text-ink/85">
                    {sk.name}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
