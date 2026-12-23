import { Code2, GraduationCap, Lightbulb, Medal, Rocket } from 'lucide-react';
import { journey } from '../data/journey';
import Section from './Section';
import SectionHeading from './SectionHeading';
import Timeline from './Timeline';

const icons = { Learning: GraduationCap, 'Hands-on': Code2, Projects: Lightbulb, Hackathon: Rocket, Skills: Medal };

export default function Journey() {
  return (
    <Section id="journey" labelledBy="journey-title">
      <SectionHeading id="journey-title" eyebrow="learning journey" title="Experience & Growth" subtitle="How I learn: by building, competing and continuously upskilling." />
      <Timeline items={journey} renderItem={(j) => {
        const Icon = icons[j.type] || Code2;
        return (
          <div className="glass glass-hover rounded-3xl p-6">
            <div className="mb-2 flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-violet/20 text-accent"><Icon size={20} /></span>
              <div>
                <span className="font-mono text-[11px] uppercase tracking-widest text-accent">{j.type}</span>
                <h3 className="font-display font-semibold leading-tight">{j.title}</h3>
              </div>
            </div>
            <p className={`text-sm leading-relaxed ${j.placeholder ? 'italic text-muted/80' : 'text-muted'}`}>{j.text}</p>
          </div>
        );
      }} />
    </Section>
  );
}
