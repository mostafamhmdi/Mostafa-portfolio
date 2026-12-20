import { useEffect, useRef, type CSSProperties } from 'react';
import type { Direction } from '../../i18n/config';

interface HeroSpotlightBackdropProps {
  dir: Direction;
}

const GRID_SIZE = '40px 40px';

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export default function HeroSpotlightBackdrop({ dir }: HeroSpotlightBackdropProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const hero = root.closest('section') ?? root.parentElement;
    if (!hero) return;

    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = reduceQuery.matches;

    const rest = dir === 'rtl' ? { x: 0.34, y: 0.34 } : { x: 0.68, y: 0.34 };

    let curX = rest.x;
    let curY = rest.y;
    let tgtX = rest.x;
    let tgtY = rest.y;
    let curNx = 0;
    let curNy = 0;
    let tgtNx = 0;
    let tgtNy = 0;

    let rafId = 0;
    let lastTimestamp = 0;

    function applyVars() {
      if (!hero) return;
      hero.style.setProperty('--mx', `${(curX * 100).toFixed(2)}%`);
      hero.style.setProperty('--my', `${(curY * 100).toFixed(2)}%`);
      hero.style.setProperty('--nx', curNx.toFixed(3));
      hero.style.setProperty('--ny', curNy.toFixed(3));
    }

    function tick(timestamp: number) {
      rafId = 0;
      const dt = lastTimestamp === 0 ? 1 / 60 : Math.min(0.05, Math.max(0.001, (timestamp - lastTimestamp) / 1000));
      lastTimestamp = timestamp;
      const ease = 1 - Math.exp(-dt * 7.5);

      curX += (tgtX - curX) * ease;
      curY += (tgtY - curY) * ease;
      curNx += (tgtNx - curNx) * ease;
      curNy += (tgtNy - curNy) * ease;

      const settled =
        Math.abs(tgtX - curX) < 0.0004 &&
        Math.abs(tgtY - curY) < 0.0004 &&
        Math.abs(tgtNx - curNx) < 0.0015 &&
        Math.abs(tgtNy - curNy) < 0.0015;

      if (settled) {
        curX = tgtX;
        curY = tgtY;
        curNx = tgtNx;
        curNy = tgtNy;
      }

      applyVars();
      if (!settled) rafId = window.requestAnimationFrame(tick);
    }

    function schedule() {
      if (reduced) {
        curX = tgtX;
        curY = tgtY;
        curNx = tgtNx;
        curNy = tgtNy;
        applyVars();
        return;
      }
      if (!rafId) {
        lastTimestamp = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    }

    function resetTargets() {
      tgtX = rest.x;
      tgtY = rest.y;
      tgtNx = 0;
      tgtNy = 0;
      schedule();
    }

    function updatePointer(event: PointerEvent) {
      if (reduced) return;
      const rect = hero!.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const inside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;
      if (!inside) {
        resetTargets();
        return;
      }
      const fx = clamp((event.clientX - rect.left) / rect.width, 0, 1);
      const fy = clamp((event.clientY - rect.top) / rect.height, 0, 1);
      tgtX = fx;
      tgtY = fy;
      tgtNx = fx * 2 - 1;
      tgtNy = fy * 2 - 1;
      schedule();
    }

    function handlePointerUp(event: PointerEvent) {
      if (event.pointerType === 'touch') resetTargets();
    }

    function handlePointerCancel() {
      resetTargets();
    }

    function handleMouseOut(event: MouseEvent) {
      if (!event.relatedTarget) resetTargets();
    }

    function handleBlur() {
      resetTargets();
    }

    function handleReduceChange(event: MediaQueryListEvent) {
      reduced = event.matches;
      if (reduced) {
        tgtX = rest.x;
        tgtY = rest.y;
        tgtNx = 0;
        tgtNy = 0;
        schedule();
      }
    }

    applyVars();
    window.addEventListener('pointermove', updatePointer, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('pointercancel', handlePointerCancel, { passive: true });
    window.addEventListener('mouseout', handleMouseOut, { passive: true });
    window.addEventListener('blur', handleBlur);
    reduceQuery.addEventListener('change', handleReduceChange);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', updatePointer);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerCancel);
      window.removeEventListener('mouseout', handleMouseOut);
      window.removeEventListener('blur', handleBlur);
      reduceQuery.removeEventListener('change', handleReduceChange);
    };
  }, [dir]);

  const baseGridStyle: CSSProperties = {
    backgroundImage:
      'linear-gradient(to right, color-mix(in srgb, var(--text-primary) 6%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, var(--text-primary) 6%, transparent) 1px, transparent 1px)',
    backgroundSize: GRID_SIZE,
  };

  const litGridStyle: CSSProperties = {
    backgroundImage:
      'linear-gradient(to right, color-mix(in srgb, var(--accent-primary) 68%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, var(--accent-primary) 68%, transparent) 1px, transparent 1px)',
    backgroundSize: GRID_SIZE,
    maskImage: 'radial-gradient(400px circle at var(--mx, 68%) var(--my, 34%), black 0%, transparent 75%)',
    WebkitMaskImage: 'radial-gradient(400px circle at var(--mx, 68%) var(--my, 34%), black 0%, transparent 75%)',
  };

  const darkGlowStyle: CSSProperties = {
    background:
      'radial-gradient(520px circle at var(--mx, 68%) var(--my, 34%), rgba(34,211,238,0.14) 0%, rgba(34,211,238,0.05) 42%, transparent 72%)',
  };

  const lightGlowStyle: CSSProperties = {
    background:
      'radial-gradient(520px circle at var(--mx, 68%) var(--my, 34%), rgba(2,132,199,0.10) 0%, rgba(2,132,199,0.04) 42%, transparent 72%)',
  };

  const orbLayerStyle: CSSProperties = {
    transform: 'translate3d(calc(var(--nx, 0) * -18px), calc(var(--ny, 0) * -18px), 0)',
    willChange: 'transform',
  };

  const cyanOrbStyle: CSSProperties = {
    background:
      'radial-gradient(circle, color-mix(in srgb, var(--accent-primary) 22%, transparent) 0%, color-mix(in srgb, var(--accent-primary) 8%, transparent) 38%, transparent 68%)',
  };

  const amberOrbStyle: CSSProperties = {
    background:
      'radial-gradient(circle, color-mix(in srgb, var(--accent-metric) 13%, transparent) 0%, color-mix(in srgb, var(--accent-metric) 5%, transparent) 40%, transparent 70%)',
  };

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-hero-backdrop
      className="pointer-events-none absolute inset-0 z-[1] overflow-hidden"
    >
      {/* Layer D — ambient glow orbs drifting opposite to the cursor (±18px). */}
      <div className="absolute inset-0" style={orbLayerStyle} data-orb-layer>
        <div
          className="absolute end-[-8rem] top-[-10rem] h-[34rem] w-[34rem] rounded-full opacity-80 dark:opacity-90 lg:end-[-4rem]"
          style={cyanOrbStyle}
        />
        <div
          className="absolute bottom-[-14rem] start-[-10rem] h-[30rem] w-[30rem] rounded-full opacity-70 dark:opacity-80"
          style={amberOrbStyle}
        />
      </div>

      {/* Layer A — subtle base engineering grid across the whole hero (40px). */}
      <div className="absolute inset-0" style={baseGridStyle} data-backdrop-base-grid />

      {/* Layer B — higher-contrast grid illuminated by the cursor mask (380px). */}
      <div className="absolute inset-0" style={litGridStyle} data-backdrop-lit-grid />

      {/* Layer C — soft ambient cursor spotlight (520px), theme-specific strength. */}
      <div className="absolute inset-0 hidden dark:block" style={darkGlowStyle} data-backdrop-glow="dark" />
      <div className="absolute inset-0 block dark:hidden" style={lightGlowStyle} data-backdrop-glow="light" />
    </div>
  );
}
