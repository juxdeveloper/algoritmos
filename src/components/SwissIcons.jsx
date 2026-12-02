import React from 'react';

/**
 * Bespoke "Ordenador" Brand Logo:
 * Retro geometric CRT monitor framing a minimalist authoritarian silhouette
 * (peaked general's cap with vermilion insignia, geometric mustache, commanding podium
 * gesture pointing at strictly ordered ascending blocks). Crisp, clever, academic-safe.
 */
export function OrdenadorLogo({ className = 'w-10 h-10' }) {
  return (
    <svg
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Logotipo de Ordenador"
    >
      {/* CRT Outer Chassis */}
      <rect x="2" y="2" width="40" height="31" fill="#FAF8F5" stroke="#111111" strokeWidth="2.5" />
      {/* CRT Inner Screen */}
      <rect x="6" y="6" width="32" height="21" fill="#111111" />

      {/* Peaked General's Cap */}
      <polygon points="12,11 26,11 28,8 10,8" fill="#FAF8F5" />
      <rect x="11" y="11" width="16" height="1.8" fill="#D9381E" />
      <rect x="17.5" y="8.8" width="3" height="1.5" fill="#D99B26" />

      {/* Geometric Head & Mustache */}
      <rect x="14" y="13" width="10" height="6.5" fill="#FAF8F5" />
      {/* Eyes */}
      <rect x="16" y="14.6" width="1.8" height="1.4" fill="#111111" />
      <rect x="20.2" y="14.6" width="1.8" height="1.4" fill="#111111" />
      {/* Geometric Mustache */}
      <rect x="16.5" y="17.2" width="5" height="1.5" fill="#111111" />

      {/* Commanding Shoulders & Podium */}
      <rect x="10" y="20.5" width="18" height="6.5" fill="#FAF8F5" />
      <rect x="10" y="20.5" width="3.5" height="2" fill="#D99B26" />
      <rect x="24.5" y="20.5" width="3.5" height="2" fill="#D99B26" />
      {/* Podium Mic / Baton */}
      <rect x="18" y="22" width="2" height="5" fill="#111111" />

      {/* Ordered Ascending Blocks on Right Side of CRT */}
      <rect x="30" y="23" width="2.2" height="4" fill="#2A6F4E" />
      <rect x="33" y="19" width="2.2" height="8" fill="#D99B26" />
      <rect x="36" y="15" width="1.8" height="12" fill="#D9381E" />

      {/* CRT Bottom Status LED & Vent Slots */}
      <rect x="6" y="29" width="3" height="2" fill="#D9381E" />
      <rect x="11" y="29.5" width="5" height="1" fill="#111111" />
      <rect x="18" y="29.5" width="5" height="1" fill="#111111" />

      {/* Monitor Pedestal Stand */}
      <rect x="17" y="33" width="10" height="4" fill="#111111" />
      <rect x="10" y="37" width="24" height="4" fill="#FAF8F5" stroke="#111111" strokeWidth="2.5" />
    </svg>
  );
}

/** Mechanical Dial SVG for [ Ajustes ] popover trigger */
export function DialIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <rect x="2" y="2" width="16" height="16" stroke="currentColor" strokeWidth="1.75" />
      <circle cx="10" cy="10" r="4.5" stroke="currentColor" strokeWidth="1.75" />
      <line x1="10" y1="10" x2="13.2" y2="6.8" stroke="currentColor" strokeWidth="2" />
      <rect x="9.25" y="3.2" width="1.5" height="1.5" fill="currentColor" />
      <rect x="9.25" y="15.3" width="1.5" height="1.5" fill="currentColor" />
      <rect x="3.2" y="9.25" width="1.5" height="1.5" fill="currentColor" />
      <rect x="15.3" y="9.25" width="1.5" height="1.5" fill="currentColor" />
    </svg>
  );
}

/** Geometric Code Brackets SVG for [ </> Código Python ] */
export function CodeBracketIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <polyline points="6.5,5 2,10 6.5,15" stroke="currentColor" strokeWidth="2" />
      <polyline points="13.5,5 18,10 13.5,15" stroke="currentColor" strokeWidth="2" />
      <line x1="11.5" y1="3.5" x2="8.5" y2="16.5" stroke="currentColor" strokeWidth="1.75" />
    </svg>
  );
}

/** Sigma Theory Glyph SVG for [ ∑ Ficha Teórica ] */
export function SigmaIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <polyline points="15.5,4 4.5,4 10.5,10 4.5,16 15.5,16" stroke="currentColor" strokeWidth="2" />
      <line x1="15.5" y1="3" x2="15.5" y2="6" stroke="currentColor" strokeWidth="2" />
      <line x1="15.5" y1="14" x2="15.5" y2="17" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

/** Sharp Play Triangle SVG */
export function PlayIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden="true">
      <polygon points="3,2 14,8 3,14" />
    </svg>
  );
}

/** Sharp Pause Bars SVG */
export function PauseIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden="true">
      <rect x="3" y="2" width="3.5" height="12" />
      <rect x="9.5" y="2" width="3.5" height="12" />
    </svg>
  );
}

/** Step Back SVG */
export function StepBackIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden="true">
      <rect x="2.5" y="2.5" width="2.2" height="11" />
      <polygon points="13.5,2.5 5.5,8 13.5,13.5" />
    </svg>
  );
}

/** Step Forward SVG */
export function StepForwardIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden="true">
      <polygon points="2.5,2.5 10.5,8 2.5,13.5" />
      <rect x="11.3" y="2.5" width="2.2" height="11" />
    </svg>
  );
}

/** Reset / Rewind Square Arrow SVG */
export function ResetIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
      <polyline points="3,6 3,2.5 6.5,2.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M3.5 3.5H12.5V12.5H3.5V9.5" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

/** Shuffle / Permute Geometric SVG */
export function ShuffleIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
      <polyline points="2,4.5 6,4.5 10,11.5 14,11.5" stroke="currentColor" strokeWidth="1.75" />
      <polyline points="2,11.5 6,11.5 10,4.5 14,4.5" stroke="currentColor" strokeWidth="1.75" />
      <polyline points="12,2.5 14,4.5 12,6.5" stroke="currentColor" strokeWidth="1.75" />
      <polyline points="12,9.5 14,11.5 12,13.5" stroke="currentColor" strokeWidth="1.75" />
    </svg>
  );
}

/** Close X SVG */
export function CloseIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
      <line x1="3" y1="3" x2="13" y2="13" stroke="currentColor" strokeWidth="2" />
      <line x1="13" y1="3" x2="3" y2="13" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

/** Lock / GIL Geometric SVG */
export function LockGilIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path d="M6 9V5.5H14V9" stroke="currentColor" strokeWidth="2" />
      <rect x="3.5" y="9" width="13" height="8.5" stroke="currentColor" strokeWidth="2" />
      <rect x="9" y="12" width="2" height="3" fill="currentColor" />
    </svg>
  );
}

/** Monochrome Python Logo SVG for [ Código Python ] */
export function PythonLogoIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M11.914 2C6.83 2 7.15 4.205 7.15 4.205l.006 2.284h4.85v.686H5.23S2 6.809 2 11.9c0 5.091 2.82 4.91 2.82 4.91h1.682v-2.362s-.091-2.82 2.775-2.82h4.782s2.685.043 2.685-2.596V4.64S17.15 2 11.914 2zm-2.66 1.54a.87.87 0 1 1 0 1.74.87.87 0 0 1 0-1.74z" />
      <path d="M12.086 22c5.084 0 4.764-2.205 4.764-2.205l-.006-2.284h-4.85v-.686h6.776S22 17.191 22 12.1c0-5.091-2.82-4.91-2.82-4.91h-1.682v2.362s.091 2.82-2.775 2.82H9.941s-2.685-.043-2.685 2.596v4.392S6.85 22 12.086 22zm2.66-1.54a.87.87 0 1 1 0-1.74.87.87 0 0 1 0 1.74z" />
    </svg>
  );
}

/** Monochrome GitHub Octocat SVG */
export function GitHubLogoIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 1.5C6.2 1.5 1.5 6.2 1.5 12c0 4.64 3.01 8.58 7.18 9.97.53.1.72-.23.72-.51 0-.25-.01-.92-.01-1.8-2.92.63-3.54-1.41-3.54-1.41-.48-1.21-1.17-1.53-1.17-1.53-.95-.65.07-.64.07-.64 1.05.07 1.61 1.08 1.61 1.08.94 1.61 2.46 1.14 3.06.87.09-.68.37-1.14.67-1.41-2.33-.27-4.78-1.17-4.78-5.19 0-1.15.41-2.08 1.08-2.82-.11-.27-.47-1.33.1-2.78 0 0 .88-.28 2.89 1.08a10.02 10.02 0 0 1 5.26 0c2.01-1.36 2.89-1.08 2.89-1.08.57 1.45.21 2.51.1 2.78.67.74 1.08 1.67 1.08 2.82 0 4.03-2.46 4.92-4.8 5.18.38.33.71.97.71 1.95 0 1.41-.01 2.55-.01 2.89 0 .28.19.62.73.51A10.502 10.502 0 0 0 22.5 12c0-5.8-4.7-10.5-10.5-10.5z" />
    </svg>
  );
}

/** Copy Geometric SVG */
export function CopyIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
      <rect x="5" y="5" width="8.5" height="8.5" stroke="currentColor" strokeWidth="1.6" />
      <polyline points="3,11 2.5,11 2.5,2.5 11,2.5 11,3" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}
