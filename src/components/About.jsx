import { Brain, GraduationCap, Lightbulb, MapPin, Puzzle, Rocket, Shield, Zap } from 'lucide-react';
import { profile } from '../data/profile';
import Section from './Section';
import SectionHeading from './SectionHeading';
import Reveal from './Reveal';

const highlights = [
  { Icon: Rocket, title: 'Full-stack passion', text: 'I enjoy taking an idea from a blank editor to a working, responsive web application.' },
  { Icon: Shield, title: 'Security mindset', text: 'Cybersecurity shapes how I think about authentication, data protection and safe defaults.' },
  { Icon: Brain, title: 'AI curiosity', text: 'I explore generative AI and machine learning to see where they add real value to products.' },
  { Icon: Puzzle, title: 'Problem solving', text: 'I break complex problems into small, testable pieces and iterate until they work.' },
  { Icon: Zap, title: 'Quick learner', text: 'New frameworks and tools do not slow me down; I learn by building.' },
  { Icon: Lightbulb, title: 'Real-world focus', text: 'I care about technology that solves practical problems for real people.' },
];

export default function About() {
  return (
    <Section id="about" labelledBy="about-title">
      <SectionHeading id="about-title" eyebrow="about me" title="Who I Am" subtitle="A developer who loves building, securing and continuously learning." />
      <div className="grid items-start gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal>
          <div className="glass relative overflow-hidden rounded-3xl p-5">
            <div className="overflow-hidden rounded-2xl">
              <img src={profile.image} alt={`${profile.name}`} loading="lazy" width="400" height="480" className="aspect-[5/4] w-full object-cover object-[50%_18%]" />
            </div>
            <h3 className="mt-5 font-display text-xl font-semibold">{profile.name}</h3>
            <p className="text-sm text-accent">{profile.title}</p>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex gap-3"><MapPin size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" /><div><dt className="sr-only">Location</dt><dd className="text-muted">{profile.location}</dd></div></div>
              <div className="flex gap-3"><GraduationCap size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" /><div><dt className="sr-only">Education</dt><dd className="text-muted">{profile.education}</dd></div></div>
            </dl>
          </div>
        </Reveal>

        <div>
          <Reveal delay={0.1}>
            <p className="text-lg leading-relaxed text-fg/90">{profile.intro}</p>
            <p className="mt-4 leading-relaxed text-muted">
              Alongside my web development work I study IoT, cybersecurity and blockchain as part of my B.Tech, which gives me a broad view of how modern systems are built, connected and protected.
            </p>
          </Reveal>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {highlights.map(({ Icon, title, text }, i) => (
              <Reveal key={title} delay={0.05 * i}>
                <div className="glass glass-hover h-full rounded-2xl p-5">
                  <Icon size={22} className="mb-3 text-accent" aria-hidden="true" />
                  <h3 className="font-display font-semibold">{title}</h3>
                  <p className="mt-1 text-sm text-muted">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}
