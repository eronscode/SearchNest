import { useId } from 'react';

export type LogoMarkProps = { className?: string };

export const LogoMark = ({ className }: LogoMarkProps) => {
  const id = useId();
  const shield = `${id}-shield`;
  const upper = `${id}-upper`;
  const lower = `${id}-lower`;

  return (
    <svg viewBox="0 0 120 120" fill="none" aria-hidden className={className}>
      <defs>
        <linearGradient id={shield} x1="60" y1="4" x2="60" y2="90" gradientUnits="userSpaceOnUse">
          <stop stopColor="#14a382" />
          <stop offset="1" stopColor="#0a4f42" />
        </linearGradient>
        <linearGradient id={upper} x1="4" y1="70" x2="116" y2="80" gradientUnits="userSpaceOnUse">
          <stop stopColor="#a3ead6" />
          <stop offset="1" stopColor="#3cbf9e" />
        </linearGradient>
        <linearGradient id={lower} x1="14" y1="100" x2="116" y2="80" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2aa887" />
          <stop offset="1" stopColor="#0b6b58" />
        </linearGradient>
      </defs>
      <path
        d="M53 6.6c4.2-2.8 9.8-2.8 14 0l33 22c3 2 4.8 5.4 4.8 9V66C96 80 80 90 62 90 46 90 30 84 15.2 70V37.6c0-3.6 1.8-7 4.8-9l33-22Z"
        fill={`url(#${shield})`}
      />
      <circle cx="57" cy="42" r="16" stroke="#fff" strokeWidth="9" />
      <path d="M69 54 79.5 64.5" stroke="#fff" strokeWidth="9" strokeLinecap="round" />
      <path
        d="M4 62c16 24 36 35 58 35s42-11 54-37c-16 32-34 44-56 44-20 0-38-8-50-22-3-6-5-12-6-20Z"
        fill={`url(#${upper})`}
      />
      <path
        d="M14 92c12 10 28 15 46 15 24 0 44-13 56-47-6 32-28 54-56 54-20 0-36-10-46-22Z"
        fill={`url(#${lower})`}
      />
    </svg>
  );
};
