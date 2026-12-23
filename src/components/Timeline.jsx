import Reveal from './Reveal';

// Shared vertical timeline shell. Children render inside each item.
export default function Timeline({ items, renderItem }) {
  return (
    <ol className="relative mx-auto max-w-3xl border-l-2 border-dashed pl-8 sm:pl-10" style={{ borderColor: 'var(--glass-border)' }}>
      {items.map((it, i) => (
        <li key={it.id} className="relative pb-10 last:pb-0">
          <span aria-hidden="true" className="absolute -left-[2.62rem] top-5 grid h-5 w-5 place-items-center rounded-full bg-bg ring-2 ring-violet sm:-left-[3.12rem]">
            <span className="h-2 w-2 rounded-full bg-gradient-to-br from-electric to-cyan" />
          </span>
          <Reveal delay={i * 0.05}>{renderItem(it)}</Reveal>
        </li>
      ))}
    </ol>
  );
}
