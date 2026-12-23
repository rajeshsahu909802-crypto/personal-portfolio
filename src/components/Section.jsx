export default function Section({ id, labelledBy, children, className = '' }) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={`relative px-5 py-24 sm:px-8 ${className}`}>
      <div className="mx-auto max-w-6xl">{children}</div>
    </section>
  );
}
