import type { CSSProperties, MouseEvent, ReactNode } from 'react';
import { CheckCircle2 } from 'lucide-react';

/**
 * Interactive card with subtle 3D perspective tilt + cursor-tracking lavender spotlight.
 */
export function SpotlightCard({
  children,
  className = '',
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty('--mx', `${x}px`);
    el.style.setProperty('--my', `${y}px`);

    if (!document.documentElement.classList.contains('wt-reduce-motion')) {
      const rx = ((y / rect.height) - 0.5) * -6.5;
      const ry = ((x / rect.width) - 0.5) * 6.5;
      el.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-5px)`;
    }
  };

  const handleMouseLeave = (e: MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.transform = '';
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={style}
      className={`wt-spotlight-card ${className}`}
    >
      <div className="relative z-10 flex h-full flex-col justify-between gap-4">{children}</div>
    </div>
  );
}

/**
 * Living translucent floating orbs & organic morphing aura for the Hero card.
 */
export function HeroMotionBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="wt-liquid-blob absolute -right-10 -top-14 h-72 w-72 bg-gradient-to-br from-white/75 via-[#7DD3FC]/35 to-[#0273A8]/20 blur-xl" />
      <div className="wt-float-orb-1 absolute right-24 top-6 h-20 w-20 rounded-full bg-gradient-to-br from-white/85 to-[#7DD3FC]/55 shadow-lg blur-[1px]" />
      <div className="wt-float-orb-2 absolute bottom-4 right-56 h-12 w-12 rounded-full bg-gradient-to-br from-[#FFFFFF]/90 to-[#FDBA74]/60" />
      <div className="wt-float-orb-3 absolute -bottom-10 left-1/3 h-40 w-40 rounded-full bg-[#F58220]/15 blur-2xl" />
    </div>
  );
}

/**
 * Unique 4-bar miniature live equalizer wave indicator.
 */
export function LiveWaveBars({ colorClass = 'bg-emerald-300' }: { colorClass?: string }) {
  return (
    <span className="inline-flex h-3.5 items-end gap-[2.5px]" aria-hidden="true">
      <span
        className={`wt-wave-bar h-full w-[2.5px] rounded-full ${colorClass}`}
        style={{ animationDelay: '0ms' }}
      />
      <span
        className={`wt-wave-bar h-full w-[2.5px] rounded-full ${colorClass}`}
        style={{ animationDelay: '160ms' }}
      />
      <span
        className={`wt-wave-bar h-full w-[2.5px] rounded-full ${colorClass}`}
        style={{ animationDelay: '320ms' }}
      />
      <span
        className={`wt-wave-bar h-full w-[2.5px] rounded-full ${colorClass}`}
        style={{ animationDelay: '480ms' }}
      />
    </span>
  );
}

const SPARKLES: Array<{ x: string; y: string; color: string; size: number; delay: string }> = [
  { x: '-26px', y: '-22px', color: '#38BDF8', size: 7, delay: '0ms' },
  { x: '0px', y: '-30px', color: '#FFFFFF', size: 6, delay: '25ms' },
  { x: '26px', y: '-22px', color: '#A7F3D0', size: 7, delay: '45ms' },
  { x: '34px', y: '-2px', color: '#FB923C', size: 6, delay: '35ms' },
  { x: '24px', y: '24px', color: '#38BDF8', size: 7, delay: '65ms' },
  { x: '2px', y: '30px', color: '#A7F3D0', size: 6, delay: '55ms' },
  { x: '-24px', y: '24px', color: '#FFFFFF', size: 7, delay: '15ms' },
  { x: '-34px', y: '0px', color: '#FB923C', size: 6, delay: '40ms' },
  { x: '16px', y: '-28px', color: '#FDE68A', size: 5, delay: '80ms' },
  { x: '-16px', y: '28px', color: '#7DD3FC', size: 5, delay: '90ms' },
];

/**
 * Celebration checkmark icon with a crisp burst of radial sparkles on save.
 */
export function CelebrationCheck({ sizeClass = 'h-7 w-7' }: { sizeClass?: string }) {
  return (
    <span className="relative inline-flex shrink-0 items-center justify-center">
      <CheckCircle2 className={`wt-check-bounce ${sizeClass}`} strokeWidth={2.5} />
      {SPARKLES.map((sp, idx) => (
        <span
          key={idx}
          aria-hidden="true"
          className="wt-sparkle-dot pointer-events-none absolute rounded-full"
          style={
            {
              width: sp.size,
              height: sp.size,
              backgroundColor: sp.color,
              animationDelay: sp.delay,
              '--sx': sp.x,
              '--sy': sp.y,
            } as CSSProperties
          }
        />
      ))}
    </span>
  );
}
