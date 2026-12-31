/**
 * Crisp matte sculpted lavender abstract geometric art rendered purely in SVG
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
        <radialGradient id="lav-ring-a" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#C8B9FA" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#856CE8" stopOpacity="0.78" />
        </radialGradient>
        <radialGradient id="lav-ring-b" cx="30%" cy="25%" r="75%">
          <stop offset="0%" stopColor="#F5F2FF" stopOpacity="0.96" />
          <stop offset="50%" stopColor="#B8A4F7" stopOpacity="0.86" />
          <stop offset="100%" stopColor="#6D54D4" stopOpacity="0.82" />
        </radialGradient>
        <linearGradient id="lav-rib" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="45%" stopColor="#D7CEFC" stopOpacity="0.94" />
          <stop offset="100%" stopColor="#947EEF" stopOpacity="0.74" />
        </linearGradient>
        <filter id="lav-soft-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#5B41C7" floodOpacity="0.26" />
        </filter>
      </defs>

      {/* Slowly orbiting geometric halo ring */}
      <g className="wt-orbit-spin" opacity="0.65">
        <circle
          cx="196"
          cy="114"
          r="98"
          stroke="#654CD6"
          strokeWidth="1.6"
          strokeDasharray="8 10"
          strokeLinecap="round"
        />
        <circle cx="294" cy="114" r="5" fill="#654CD6" />
        <circle cx="98" cy="114" r="4" fill="#FFFFFF" />
      </g>

      <g className="wt-float-slow" filter="url(#lav-soft-shadow)">
        <ellipse
          cx="195"
          cy="118"
          rx="92"
          ry="58"
          transform="rotate(-14 195 118)"
          fill="url(#lav-ring-a)"
        />
        <ellipse
          cx="196"
          cy="112"
          rx="64"
          ry="40"
          transform="rotate(-14 196 112)"
          fill="#E7E0FE"
        />
        <path
          d="M128 116C128 85 157 60 196 60C235 60 264 85 264 116C264 147 235 172 196 172C161 172 135 151 130 126"
          stroke="url(#lav-rib)"
          strokeWidth="21"
          strokeLinecap="round"
        />
        <ellipse
          cx="204"
          cy="108"
          rx="36"
          ry="24"
          transform="rotate(-18 204 108)"
          fill="url(#lav-ring-b)"
        />
        <ellipse
          cx="208"
          cy="106"
          rx="17"
          ry="10"
          transform="rotate(-18 208 106)"
          fill="#F3EFFF"
          fillOpacity="0.92"
        />
      </g>
      <circle className="wt-orb-a" cx="92" cy="52" r="22" fill="url(#lav-ring-b)" opacity="0.7" />
      <circle className="wt-orb-b" cx="290" cy="178" r="17" fill="url(#lav-ring-a)" opacity="0.78" />
    </svg>
  );
}
