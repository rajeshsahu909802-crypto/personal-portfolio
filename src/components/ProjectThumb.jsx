import { useId } from 'react';

// Generated gradient thumbnail so the repo ships no heavy images. Pass `image` to use a real screenshot.
export default function ProjectThumb({ hue = ['#3b82f6', '#8b5cf6'], title = '', image }) {
  const id = useId();
  if (image) return <img src={image} alt={`${title} screenshot`} loading="lazy" className="h-full w-full object-cover" />;
  return (
    <svg viewBox="0 0 400 220" className="h-full w-full" role="img" aria-label={`${title} thumbnail placeholder`} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={hue[0]} stopOpacity=".55" />
          <stop offset="1" stopColor={hue[1]} stopOpacity=".55" />
        </linearGradient>
      </defs>
      <rect width="400" height="220" fill="#0a0f24" />
      <rect width="400" height="220" fill={`url(#${id}-g)`} />
      <g opacity=".9">
        <rect x="40" y="34" width="320" height="152" rx="12" fill="#050814" fillOpacity=".7" stroke="#fff" strokeOpacity=".15" />
        <circle cx="58" cy="50" r="4" fill="#f87171" /><circle cx="72" cy="50" r="4" fill="#fbbf24" /><circle cx="86" cy="50" r="4" fill="#34d399" />
        <rect x="58" y="72" width="120" height="10" rx="5" fill="#fff" fillOpacity=".5" />
        <rect x="58" y="92" width="200" height="8" rx="4" fill="#fff" fillOpacity=".22" />
        <rect x="58" y="108" width="170" height="8" rx="4" fill="#fff" fillOpacity=".22" />
        <rect x="58" y="136" width="70" height="26" rx="13" fill={hue[1]} fillOpacity=".9" />
        <rect x="250" y="72" width="92" height="90" rx="10" fill="#fff" fillOpacity=".08" />
      </g>
    </svg>
  );
}
