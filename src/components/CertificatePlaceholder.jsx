import { Award } from 'lucide-react';

export default function CertificatePlaceholder({ title, issuer, image }) {
  if (image) return <img src={image} alt={`${title} certificate`} loading="lazy" className="h-full w-full object-cover" />;
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-gradient-to-br from-electric/25 via-violet/20 to-cyan/25" role="img" aria-label={`${title} certificate placeholder`}>
      <div className="absolute inset-3 rounded-lg border border-dashed border-fg/25" />
      <div className="text-center">
        <Award className="mx-auto text-accent" size={34} />
        <p className="mt-2 font-display text-xs font-semibold uppercase tracking-[0.25em] text-fg/80">Certificate of Completion</p>
        <p className="mt-1 text-[11px] text-muted">{issuer}</p>
      </div>
    </div>
  );
}
