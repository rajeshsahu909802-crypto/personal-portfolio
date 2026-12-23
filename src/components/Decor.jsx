// Small shared decorations for the public site.
const STARBURST_PATH = 'M70,4 L76.6,10.5 L85.5,6.8 L89.9,15.1 L99.5,14.1 L101.4,23.5 L110.9,25.3 L110.1,34.8 L118.8,39.2 L115.4,48.1 L122.4,54.8 L116.7,62.4 L121.6,70.7 L114.1,76.4 L116.5,85.7 L107.7,89.1 L107.5,98.7 L98,99.5 L95.3,108.7 L85.8,106.9 L80.8,115.1 L72.1,110.7 L65.1,117.2 L57.9,110.6 L49.3,115 L44.3,106.8 L34.8,108.6 L32.2,99.4 L22.7,98.6 L22.5,89 L13.8,85.6 L16.2,76.3 L8.7,70.6 L13.6,62.3 L7.9,54.7 L14.9,48 L11.5,39.1 L20.2,34.7 L19.4,25.2 L28.9,23.4 L30.8,14 L40.4,15 L44.8,6.7 L53.7,10.4 L60.3,3.9 L65.2,9.2 Z';

export function Seal({ onClick, color = 'text-cobalt', className = '' }) {
  return (
    <button type="button" onClick={onClick} className={`group flex h-[132px] w-[132px] shrink-0 items-center justify-center rounded-full sm:h-[150px] sm:w-[150px] ${className}`}>
      <svg className={`seal-spin absolute inset-0 h-full w-full transition-transform group-hover:scale-105 ${color}`} viewBox="7 3 116 116" fill="currentColor" aria-hidden="true">
        <path d={STARBURST_PATH} />
      </svg>
      <span className="relative text-center text-[11px] font-semibold uppercase leading-[1.6] tracking-[0.05em] text-white">
        I&apos;m<br />ready to talk<br /><span aria-hidden="true" className="text-base">↗</span>
      </span>
    </button>
  );
}

export function Curl({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 64 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 12 C 20 2, 42 12, 34 26 C 28 34, 18 28, 22 20 C 26 12, 44 18, 56 34" />
      <path d="M48 34 L57 35 L56 26" />
    </svg>
  );
}
