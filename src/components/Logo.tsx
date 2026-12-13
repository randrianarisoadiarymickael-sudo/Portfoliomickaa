import { useId } from "react";

// Initiales DM tracées en lettres arrondies, avec un point bleu clair.
// Même dessin que public/favicon.svg.
const Logo = ({ className, size = 40 }: { className?: string; size?: number }) => {
  const id = `logo${useId().replace(/:/g, "")}`;
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4a86ff" />
          <stop offset="1" stopColor="#1b3cc0" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="15" fill={`url(#${id})`} />
      <rect x="0.75" y="0.75" width="62.5" height="62.5" rx="14.25" fill="none" stroke="#fff" strokeOpacity="0.18" strokeWidth="1.5" />
      <g fill="none" stroke="#fff" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 20V44H16C23 44 27.5 39 27.5 32S23 20 16 20Z" />
        <path d="M33 44V20L40.5 33L48 20V44" />
      </g>
      <rect x="51.5" y="40" width="4.6" height="4.6" rx="1" fill="#9cc0ff" />
    </svg>
  );
};

export default Logo;
