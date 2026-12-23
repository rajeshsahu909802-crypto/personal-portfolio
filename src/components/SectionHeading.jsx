import Reveal from './Reveal';

export default function SectionHeading({ id, eyebrow, title, subtitle }) {
  return (
    <Reveal className="mx-auto mb-14 max-w-2xl text-center">
      <p className="mb-3 font-mono text-xs uppercase tracking-[0.25em] text-accent">{`// ${eyebrow}`}</p>
      <h2 id={id} className="font-display text-3xl font-bold sm:text-4xl md:text-5xl">
        <span className="text-gradient">{title}</span>
      </h2>
      {subtitle && <p className="mt-4 text-muted">{subtitle}</p>}
      <div className="mx-auto mt-6 h-1 w-16 rounded-full bg-gradient-to-r from-electric via-violet to-cyan" />
    </Reveal>
  );
}
