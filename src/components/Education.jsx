import { Award, BookOpen, CalendarDays, GraduationCap, MapPin } from 'lucide-react';
import { education } from '../data/education';
import Section from './Section';
import SectionHeading from './SectionHeading';
import Timeline from './Timeline';

export default function Education() {
  return (
    <Section id="education" labelledBy="edu-title">
      <SectionHeading id="edu-title" eyebrow="academics" title="Education" subtitle="My academic path in computing, IoT, security and blockchain." />
      <Timeline items={education} renderItem={(e) => (
        <div className="glass glass-hover rounded-3xl p-6">
          <div className="flex items-start gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white" style={{ backgroundImage: 'linear-gradient(135deg,#3b82f6,#8b5cf6)' }}><GraduationCap size={24} /></span>
            <div>
              <h3 className="font-display text-lg font-semibold leading-snug">{e.degree}</h3>
              <p className="mt-1 text-accent">{e.institution}</p>
              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
                <span className="inline-flex items-center gap-1.5"><MapPin size={14} aria-hidden="true" />{e.place}</span>
                <span className="inline-flex items-center gap-1.5"><CalendarDays size={14} aria-hidden="true" />{e.period}</span>
                <span className="inline-flex items-center gap-1.5"><Award size={14} aria-hidden="true" />{e.grade}</span>
              </div>
            </div>
          </div>
          <h4 className="mb-2 mt-6 flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-wider"><BookOpen size={14} className="text-accent" aria-hidden="true" />Core coursework</h4>
          <ul className="flex flex-wrap gap-2">{e.coursework.map((c) => <li key={c} className="chip">{c}</li>)}</ul>
          <h4 className="mb-2 mt-6 font-display text-sm font-semibold uppercase tracking-wider">Achievements</h4>
          <ul className="list-inside list-disc space-y-1 text-sm text-muted">{e.achievements.map((a) => <li key={a}>{a}</li>)}</ul>
        </div>
      )} />
    </Section>
  );
}
