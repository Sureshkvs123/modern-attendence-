/**
 * Crisp matte sculpted Ocean Blue & Warm Orange abstract geometric art rendered purely in SVG
 * with smooth levitation, orbiting halo ring, and floating accent spheres.
 */
export function LavenderSculpture({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="ocean-ring-a" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#7DD3FC" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#0273A8" stopOpacity="0.82" />
        </radialGradient>
        <radialGradient id="ocean-ring-b" cx="30%" cy="25%" r="75%">
          <stop offset="0%" stopColor="#FFF7ED" stopOpacity="0.96" />
          <stop offset="50%" stopColor="#FDBA74" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#F58220" stopOpacity="0.84" />
        </radialGradient>
        <linearGradient id="ocean-rib" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
          <stop offset="45%" stopColor="#BAE6FD" stopOpacity="0.94" />
          <stop offset="100%" stopColor="#0284C7" stopOpacity="0.78" />
        </linearGradient>
        <filter id="ocean-soft-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#025B87" floodOpacity="0.24" />
        </filter>
      </defs>

      {/* Slowly orbiting geometric halo ring */}
      <g className="wt-orbit-spin" opacity="0.65">
        <circle
          cx="196"
          cy="114"
          r="98"
          stroke="#0273A8"
          strokeWidth="1.6"
          strokeDasharray="8 10"
          strokeLinecap="round"
        />
        <circle cx="294" cy="114" r="5" fill="#F58220" />
        <circle cx="98" cy="114" r="4" fill="#38BDF8" />
      </g>

      <g className="wt-float-slow" filter="url(#ocean-soft-shadow)">
        <ellipse
          cx="195"
          cy="118"
          rx="92"
          ry="58"
          transform="rotate(-14 195 118)"
          fill="url(#ocean-ring-a)"
        />
        <ellipse
          cx="196"
          cy="112"
          rx="64"
          ry="40"
          transform="rotate(-14 196 112)"
          fill="#E0F2FE"
        />
        <path
          d="M128 116C128 85 157 60 196 60C235 60 264 85 264 116C264 147 235 172 196 172C161 172 135 151 130 126"
          stroke="url(#ocean-rib)"
          strokeWidth="21"
          strokeLinecap="round"
        />
        <ellipse
          cx="204"
          cy="108"
          rx="36"
          ry="24"
          transform="rotate(-18 204 108)"
          fill="url(#ocean-ring-b)"
        />
        <ellipse
          cx="208"
          cy="106"
          rx="17"
          ry="10"
          transform="rotate(-18 208 106)"
          fill="#FFF7ED"
          fillOpacity="0.92"
        />
      </g>
      <circle className="wt-orb-a" cx="92" cy="52" r="22" fill="url(#ocean-ring-b)" opacity="0.72" />
      <circle className="wt-orb-b" cx="290" cy="178" r="17" fill="url(#ocean-ring-a)" opacity="0.80" />
    </svg>
  );
}
