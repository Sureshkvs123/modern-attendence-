interface WorkTrackLogoProps {
  variant?: 'light' | 'dark' | 'compact';
  className?: string;
}

/**
 * WorkTrack House + Handshake emblem inside a true CSS 3D floating glass badge
 * with continuous 3D perspective sway, layered depth rim, glossy sweep, and 3D hover flip.
 */
export function WorkTrackLogo({ variant = 'light', className = '' }: WorkTrackLogoProps) {
  const isDark = variant === 'dark';

  return (
    <div className={`group inline-flex select-none items-center gap-3 ${className}`}>
      {/* True 3D Perspective Stage */}
      <div className="wt-3d-stage relative h-11 w-11 shrink-0">
        {/* Ocean Blue + Warm Orange ambient glow */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1 rounded-[16px] bg-gradient-to-tr from-[#0273A8]/45 via-[#38BDF8]/30 to-[#F58220]/50 opacity-75 blur-md transition-opacity duration-300 group-hover:opacity-100"
        />

        {/* 3D Animated Floating Badge */}
        <div className="wt-logo-3d-sway relative h-11 w-11 transition-transform duration-700 group-hover:[transform:rotateY(360deg)_scale(1.08)]">
          {/* Back 3D Extruded Thickness Layer */}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-[14px] bg-gradient-to-br from-[#0273A8] via-[#0284C7] to-[#F58220]"
            style={{ transform: 'translateZ(-5px)' }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-[14px] bg-gradient-to-br from-[#0273A8]/85 to-[#F58220]/85"
            style={{ transform: 'translateZ(-2.5px)' }}
          />

          {/* Front Glossy White Emblem Face */}
          <div
            className="wt-logo-glint relative flex h-full w-full items-center justify-center overflow-hidden rounded-[14px] border-2 border-white/95 bg-white p-1 shadow-[0_8px_20px_-6px_rgba(2,115,168,0.45)]"
            style={{ transform: 'translateZ(2px)' }}
          >
            <img
              src="/worktrack-logo.png"
              alt="WorkTrack Logo"
              className="h-full w-full object-contain drop-shadow-[0_2px_3px_rgba(11,25,44,0.16)]"
              style={{ transform: 'translateZ(6px)' }}
            />
          </div>
        </div>
      </div>

      {/* Matching Sharp Wordmark */}
      {variant !== 'compact' && (
        <div className="flex items-baseline leading-none">
          <span
            className={`text-[19px] font-extrabold tracking-[-0.04em] ${
              isDark ? 'text-white' : 'text-[#0B192C]'
            }`}
          >
            Work
          </span>
          <span
            className={`wt-brand-gradient bg-clip-text text-[19px] font-extrabold tracking-[-0.04em] text-transparent ${
              isDark
                ? 'bg-gradient-to-r from-[#38BDF8] via-[#7DD3FC] to-[#FB923C]'
                : 'bg-gradient-to-r from-[#0273A8] via-[#0284C7] to-[#F58220]'
            }`}
          >
            Track
          </span>
        </div>
      )}
    </div>
  );
}
