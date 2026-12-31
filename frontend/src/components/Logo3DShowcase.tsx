import { useRef, type MouseEvent } from 'react';

/**
 * Interactive True-3D Floating Showcase of the WorkTrack House + Handshake Emblem.
 * Features:
 * - Stacked multi-layer 3D extruded medallion with real CSS translateZ depth
 * - Floating elevated logo layer (+26px Z parallax) with specular sheen
 * - Dual tilted 3D orbital rings (Construction Blue & Orange) with orbiting spheres
 * - Breathing 3D floor shadow + responsive mouse-follow 3D tilt
 */
export function Logo3DShowcase({
  className = '',
  size = 'md',
}: {
  className?: string;
  size?: 'md' | 'lg';
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current || document.documentElement.classList.contains('wt-reduce-motion')) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    cardRef.current.style.setProperty('--tilt-x', `${(-ny * 26).toFixed(1)}deg`);
    cardRef.current.style.setProperty('--tilt-y', `${(nx * 28).toFixed(1)}deg`);
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.setProperty('--tilt-x', '0deg');
    cardRef.current.style.setProperty('--tilt-y', '0deg');
  };

  const isLg = size === 'lg';

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`wt-3d-stage relative flex select-none items-center justify-center ${
        isLg ? 'h-[260px] w-[260px]' : 'h-[220px] w-[230px]'
      } ${className}`}
    >
      {/* Soft dual-tone Ocean Blue + Warm Orange aura behind the 3D object */}
      <div
        aria-hidden="true"
        className="wt-liquid-blob pointer-events-none absolute inset-5 bg-gradient-to-tr from-[#0273A8]/35 via-[#38BDF8]/30 to-[#F58220]/35 blur-2xl"
      />

      {/* Interactive Tilt Wrapper */}
      <div
        ref={cardRef}
        className="wt-3d-preserve relative flex h-full w-full items-center justify-center transition-transform duration-300 ease-out"
        style={{
          transform: 'rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg))',
        }}
      >
        {/* 3D Tilted Orbital Ring 1 (Blue) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 flex items-center justify-center"
          style={{ transform: 'rotateX(68deg) rotateY(-18deg)', transformStyle: 'preserve-3d' }}
        >
          <div className="wt-ring-spin-cw relative h-full w-full rounded-full border-[2.5px] border-dashed border-[#0273A8]/65">
            <span className="absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full bg-gradient-to-br from-[#38BDF8] to-[#0273A8] shadow-[0_0_12px_rgba(2,115,168,0.8)]" />
          </div>
        </div>

        {/* 3D Tilted Orbital Ring 2 (Orange) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 flex items-center justify-center"
          style={{ transform: 'rotateX(72deg) rotateY(24deg)', transformStyle: 'preserve-3d' }}
        >
          <div className="wt-ring-spin-ccw relative h-full w-full rounded-full border-[2.5px] border-[#F58220]/60">
            <span className="absolute -bottom-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-gradient-to-br from-[#FDBA74] to-[#F58220] shadow-[0_0_12px_rgba(245,130,32,0.85)]" />
          </div>
        </div>

        {/* Floating Multi-Layer 3D Medallion */}
        <div
          className={`wt-showcase-3d relative ${
            isLg ? 'h-40 w-40' : 'h-36 w-36'
          }`}
        >
          {/* Extruded 3D Side/Back Depth Slices */}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-[34px] bg-gradient-to-br from-[#015883] via-[#1B3A63] to-[#C9620F] opacity-90"
            style={{ transform: 'translateZ(-12px)' }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-[34px] bg-gradient-to-br from-[#0273A8] via-[#0284C7] to-[#F58220]"
            style={{ transform: 'translateZ(-8px)' }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-[34px] bg-gradient-to-br from-[#38BDF8]/80 via-white/90 to-[#FDBA74]/85"
            style={{ transform: 'translateZ(-4px)' }}
          />

          {/* Main White Glossy 3D Medallion Face */}
          <div
            className="wt-logo-glint relative flex h-full w-full items-center justify-center overflow-hidden rounded-[34px] border-[3px] border-white bg-gradient-to-br from-white via-[#F9FAFF] to-[#EEF4FF] p-3 shadow-[0_20px_42px_-12px_rgba(2,115,168,0.4)]"
            style={{ transform: 'translateZ(0px)' }}
          >
            {/* Inner subtle shadow beneath elevated logo */}
            <img
              src="/worktrack-logo.png"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-4 h-[calc(100%-32px)] w-[calc(100%-32px)] scale-95 object-contain opacity-20 blur-[4px]"
              style={{ transform: 'translateY(8px)' }}
            />
          </div>

          {/* Elevated 3D Parallax Logo Floating IN FRONT of the Medallion */}
          <div
            className="pointer-events-none absolute inset-3 flex items-center justify-center"
            style={{ transform: 'translateZ(26px)' }}
          >
            <img
              src="/worktrack-logo.png"
              alt="WorkTrack 3D Emblem"
              className="h-full w-full object-contain drop-shadow-[0_10px_14px_rgba(20,20,23,0.22)]"
            />
          </div>
        </div>
      </div>

      {/* Breathing 3D Ground Shadow synced with float */}
      <div
        aria-hidden="true"
        className="wt-shadow-breathe pointer-events-none absolute bottom-1 h-4 w-28 rounded-full bg-[#0B192C]/22 blur-md"
      />
    </div>
  );
}
