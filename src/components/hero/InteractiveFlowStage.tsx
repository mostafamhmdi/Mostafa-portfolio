import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Pause, Play } from 'lucide-react';
import type { Direction } from '../../i18n/config';
import type { LangUi } from '../../i18n/ui';

interface InteractiveFlowStageProps {
  dir: Direction;
  labels: LangUi['hero']['stage'];
}

type RGB = [number, number, number];

interface StagePalette {
  bgPrimary: RGB;
  bgSurface: RGB;
  accent: RGB;
  metric: RGB;
  text: RGB;
  isDark: boolean;
}

const VIDEO_SRC = '/media/hero-flow.mp4';

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function parseColor(input: string, fallback: RGB): RGB {
  const value = input.trim();
  if (!value) return fallback;
  if (value.startsWith('#')) {
    let hex = value.slice(1);
    if (hex.length === 3) {
      hex = hex
        .split('')
        .map((char) => char + char)
        .join('');
    }
    if (hex.length >= 6) {
      const r = Number.parseInt(hex.slice(0, 2), 16);
      const g = Number.parseInt(hex.slice(2, 4), 16);
      const b = Number.parseInt(hex.slice(4, 6), 16);
      if ([r, g, b].every((channel) => Number.isFinite(channel))) return [r, g, b];
    }
    return fallback;
  }
  const match = value.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
  if (match) {
    return [Number(match[1]), Number(match[2]), Number(match[3])];
  }
  return fallback;
}

function rgba(color: RGB, alpha = 1): string {
  return `rgba(${color[0]},${color[1]},${color[2]},${alpha})`;
}

function readPalette(): StagePalette {
  const styles = getComputedStyle(document.documentElement);
  const token = (name: string, fallback: string) => styles.getPropertyValue(name).trim() || fallback;
  return {
    bgPrimary: parseColor(token('--bg-primary', '#07090F'), [7, 9, 15]),
    bgSurface: parseColor(token('--bg-surface', '#0E131F'), [14, 19, 31]),
    accent: parseColor(token('--accent-primary', '#22D3EE'), [34, 211, 238]),
    metric: parseColor(token('--accent-metric', '#F59E0B'), [245, 158, 11]),
    text: parseColor(token('--text-primary', '#F1F5F9'), [241, 245, 249]),
    isDark: !document.documentElement.classList.contains('light'),
  };
}

export default function InteractiveFlowStage({ dir, labels }: InteractiveFlowStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const xRef = useRef<HTMLSpanElement>(null);
  const yRef = useRef<HTMLSpanElement>(null);
  const apiRef = useRef<{ toggle: () => void } | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [renderMode, setRenderMode] = useState<'video' | 'fallback'>('video');

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!stage || !canvas || !video) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = reduceQuery.matches;
    let userPaused = reducedMotion;
    let inView = true;
    let docVisible = !document.hidden;
    let running = false;
    let rafId = 0;
    let lastTimestamp = 0;
    let elapsed = 0;
    let mode: 'video' | 'fallback' = 'video';
    let videoUsable = false;
    let colors = readPalette();
    let failTimer = 0;
    let dpr = 1;

    let pointerActive = false;
    const pointer = { x: 0.62, y: 0.44 };
    const focusX = dir === 'rtl' ? 0.36 : 0.64;
    const openSideX = dir === 'rtl' ? 0.32 : 0.68;
    const spotlight = { x: focusX, y: 0.46 };
    const spotTarget = { x: focusX, y: 0.46 };
    const parallax = { x: 0, y: 0 };
    const parallaxTarget = { x: 0, y: 0 };

    // ------------------------------------------------------------------
    // Generative fallback: layered flowing signal ribbons + spectrum bars
    // ------------------------------------------------------------------
    function drawWaveField(w: number, h: number, d: number, t: number, palette: StagePalette) {
      const backdrop = ctx!.createLinearGradient(0, 0, w, h);
      backdrop.addColorStop(0, rgba(palette.bgPrimary));
      backdrop.addColorStop(0.55, rgba(palette.bgSurface));
      backdrop.addColorStop(1, rgba(palette.bgPrimary));
      ctx!.fillStyle = backdrop;
      ctx!.fillRect(0, 0, w, h);

      const sheenX = w * openSideX;
      const sheen = ctx!.createRadialGradient(sheenX, h * 0.42, 0, sheenX, h * 0.42, Math.max(w, h) * 0.55);
      sheen.addColorStop(0, rgba(palette.accent, palette.isDark ? 0.16 : 0.11));
      sheen.addColorStop(0.55, rgba(palette.accent, 0.04));
      sheen.addColorStop(1, rgba(palette.accent, 0));
      ctx!.fillStyle = sheen;
      ctx!.fillRect(0, 0, w, h);

      const ribbons = 6;
      const sampleStep = Math.max(8 * d, w / 160);
      ctx!.lineCap = 'round';
      ctx!.lineJoin = 'round';

      for (let i = 0; i < ribbons; i++) {
        const baseY = h * (0.27 + i * 0.088);
        const amp = h * (0.038 + (i % 3) * 0.013);
        const wavelength = w * (0.42 + i * 0.055);
        const phase = t * (0.42 + i * 0.07) + i * 1.27;
        const drift = Math.sin(t * 0.24 + i * 0.9) * h * 0.012;
        const color = i === 3 ? palette.metric : palette.accent;
        const alpha = i === 3 ? (palette.isDark ? 0.5 : 0.4) : palette.isDark ? 0.72 - i * 0.07 : 0.6 - i * 0.06;

        const stroke = ctx!.createLinearGradient(0, 0, w, 0);
        stroke.addColorStop(0, rgba(color, 0));
        stroke.addColorStop(0.32, rgba(color, alpha * 0.55));
        stroke.addColorStop(0.62, rgba(color, alpha));
        stroke.addColorStop(1, rgba(color, alpha * 0.25));

        const path = new Path2D();
        for (let x = -sampleStep; x <= w + sampleStep; x += sampleStep) {
          const y =
            baseY +
            drift +
            Math.sin((x / wavelength) * Math.PI * 2 + phase) * amp +
            Math.sin((x / (wavelength * 0.47)) * Math.PI * 2 - phase * 0.6 + i) * amp * 0.42;
          if (x === -sampleStep) path.moveTo(x, y);
          else path.lineTo(x, y);
        }

        // Wide low-alpha pass reads as a soft glow without expensive shadowBlur.
        ctx!.strokeStyle = rgba(color, palette.isDark ? 0.07 : 0.05);
        ctx!.lineWidth = 9 * d;
        ctx!.stroke(path);
        ctx!.strokeStyle = stroke;
        ctx!.lineWidth = (i === 3 ? 1.8 : 1.35) * d;
        ctx!.stroke(path);
      }

      const barCount = 26;
      const barsStart = w * (dir === 'rtl' ? 0.06 : 0.56);
      const barsEnd = w * (dir === 'rtl' ? 0.44 : 0.94);
      const barsBase = h * 0.72;
      const maxBar = h * 0.13;
      for (let i = 0; i < barCount; i++) {
        const ratio = i / (barCount - 1);
        const x = barsStart + ratio * (barsEnd - barsStart);
        const wave = Math.abs(Math.sin(t * 1.35 + i * 0.52) * Math.cos(t * 0.6 + i * 0.21));
        const barHeight =
          Math.max(2 * d, maxBar * (0.18 + 0.82 * wave) * (0.55 + 0.45 * Math.sin(ratio * Math.PI)));
        ctx!.strokeStyle = rgba(palette.accent, palette.isDark ? 0.28 : 0.22);
        ctx!.lineWidth = 2 * d;
        ctx!.beginPath();
        ctx!.moveTo(x, barsBase);
        ctx!.lineTo(x, barsBase - barHeight);
        ctx!.stroke();
      }
    }

    // ------------------------------------------------------------------
    // Frame renderer
    // ------------------------------------------------------------------
    function draw(dt: number, staticFrame = false) {
      const w = canvas!.width;
      const h = canvas!.height;
      if (w === 0 || h === 0) return;

      if (!staticFrame && dt > 0) {
        const parallaxEase = 1 - Math.exp(-dt * 6.5);
        parallax.x += (parallaxTarget.x - parallax.x) * parallaxEase;
        parallax.y += (parallaxTarget.y - parallax.y) * parallaxEase;

        if (pointerActive) {
          spotTarget.x = pointer.x;
          spotTarget.y = pointer.y;
        } else {
          spotTarget.x = focusX + Math.sin(elapsed * 0.21) * 0.11;
          spotTarget.y = 0.46 + Math.cos(elapsed * 0.17) * 0.09;
          parallaxTarget.x = Math.sin(elapsed * 0.3) * 4.5;
          parallaxTarget.y = Math.cos(elapsed * 0.24) * 3;
        }
        const spotEase = 1 - Math.exp(-dt * 4.2);
        spotlight.x += (spotTarget.x - spotlight.x) * spotEase;
        spotlight.y += (spotTarget.y - spotlight.y) * spotEase;
      }

      ctx!.setTransform(1, 0, 0, 1, 0, 0);
      ctx!.globalAlpha = 1;
      ctx!.globalCompositeOperation = 'source-over';
      ctx!.fillStyle = rgba(colors.bgPrimary);
      ctx!.fillRect(0, 0, w, h);

      const videoReady =
        mode === 'video' &&
        videoUsable &&
        video!.readyState >= 2 &&
        video!.videoWidth > 0 &&
        video!.videoHeight > 0;

      if (videoReady) {
        const vw = video!.videoWidth;
        const vh = video!.videoHeight;
        // object-cover crop with a small overscan so parallax never exposes edges.
        const scale = Math.max(w / vw, h / vh) * 1.06;
        const drawW = vw * scale;
        const drawH = vh * scale;
        const drawX = (w - drawW) / 2 + parallax.x * dpr;
        const drawY = (h - drawH) / 2 + parallax.y * dpr;
        ctx!.drawImage(video!, drawX, drawY, drawW, drawH);
      } else {
        drawWaveField(w, h, dpr, elapsed, colors);
      }

      // Cursor-following radial spotlight tinted with --accent-primary.
      const spotX = spotlight.x * w;
      const spotY = spotlight.y * h;
      const radius = Math.max(w, h) * (colors.isDark ? 0.62 : 0.55);
      const strength = colors.isDark ? 0.22 : 0.13;
      const spotGradient = ctx!.createRadialGradient(spotX, spotY, 0, spotX, spotY, radius);
      spotGradient.addColorStop(0, rgba(colors.accent, strength));
      spotGradient.addColorStop(0.42, rgba(colors.accent, strength * 0.36));
      spotGradient.addColorStop(1, rgba(colors.accent, 0));
      ctx!.save();
      ctx!.globalCompositeOperation = colors.isDark ? 'lighter' : 'source-over';
      ctx!.fillStyle = spotGradient;
      ctx!.fillRect(0, 0, w, h);
      ctx!.restore();
    }

    function frame(timestamp: number) {
      if (!running) return;
      const dt =
        lastTimestamp === 0
          ? 1 / 60
          : Math.min(0.05, Math.max(0.001, (timestamp - lastTimestamp) / 1000));
      lastTimestamp = timestamp;
      elapsed += dt;
      draw(dt);
      rafId = window.requestAnimationFrame(frame);
    }

    function evaluatePlayback() {
      const shouldRun = !userPaused && inView && docVisible;
      if (shouldRun) {
        if (!running) {
          running = true;
          lastTimestamp = 0;
          rafId = window.requestAnimationFrame(frame);
        }
        if (mode === 'video' && videoUsable) {
          void video!.play().catch(() => {
            // Autoplay can be rejected on exotic settings; the toggle lets the visitor start it.
          });
        }
      } else {
        running = false;
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        if (!video!.paused) video!.pause();
        draw(0, true);
      }
      setIsPlaying(shouldRun);
    }

    function resizeCanvas() {
      const rect = stage!.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssWidth = Math.max(1, rect.width);
      const cssHeight = Math.max(1, rect.height);
      const nextW = Math.max(1, Math.round(cssWidth * dpr));
      const nextH = Math.max(1, Math.round(cssHeight * dpr));
      if (canvas!.width !== nextW || canvas!.height !== nextH) {
        canvas!.width = nextW;
        canvas!.height = nextH;
      }
      if (!running) draw(0, true);
    }

    // ------------------------------------------------------------------
    // Video source + graceful fallback
    // ------------------------------------------------------------------
    video.muted = true;
    video.loop = true;
    video.playsInline = true;

    function switchToFallback() {
      if (mode === 'fallback') return;
      mode = 'fallback';
      videoUsable = false;
      setRenderMode('fallback');
      if (!video!.paused) video!.pause();
      if (!running) draw(0, true);
    }

    function handleVideoError() {
      window.clearTimeout(failTimer);
      switchToFallback();
    }

    function handleVideoReady() {
      if (video!.videoWidth === 0 || video!.videoHeight === 0) return;
      window.clearTimeout(failTimer);
      videoUsable = true;
      if (mode === 'fallback') return;
      setRenderMode('video');
      if (reducedMotion && !running) {
        try {
          if (video!.currentTime === 0) video!.currentTime = 0.01;
        } catch {
          // Seeking before metadata is ready is harmless.
        }
      }
      evaluatePlayback();
      if (!running) draw(0, true);
    }

    function handleSeeked() {
      if (!running) draw(0, true);
    }

    video.addEventListener('error', handleVideoError);
    video.addEventListener('loadeddata', handleVideoReady);
    video.addEventListener('canplay', handleVideoReady);
    video.addEventListener('seeked', handleSeeked);

    failTimer = window.setTimeout(() => {
      if (!videoUsable) switchToFallback();
    }, 4500);

    // ------------------------------------------------------------------
    // Pointer parallax + live cursor readout
    // ------------------------------------------------------------------
    function updatePointer(event: PointerEvent) {
      const rect = stage!.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = clamp((event.clientX - rect.left) / rect.width, 0, 1);
      const ny = clamp((event.clientY - rect.top) / rect.height, 0, 1);
      pointerActive = true;
      pointer.x = nx;
      pointer.y = ny;
      parallaxTarget.x = -clamp((nx - 0.5) * 2, -1, 1) * 12;
      parallaxTarget.y = -clamp((ny - 0.5) * 2, -1, 1) * 12;
      if (xRef.current) xRef.current.textContent = nx.toFixed(2);
      if (yRef.current) yRef.current.textContent = ny.toFixed(2);
    }

    function resetPointer() {
      pointerActive = false;
      parallaxTarget.x = 0;
      parallaxTarget.y = 0;
      if (xRef.current) xRef.current.textContent = '0.00';
      if (yRef.current) yRef.current.textContent = '0.00';
    }

    function handlePointerUp(event: PointerEvent) {
      if (event.pointerType === 'touch') resetPointer();
    }

    function handleWindowMouseOut(event: MouseEvent) {
      if (!event.relatedTarget) resetPointer();
    }

    window.addEventListener('pointermove', updatePointer, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('mouseout', handleWindowMouseOut, { passive: true });
    window.addEventListener('blur', resetPointer);

    // ------------------------------------------------------------------
    // Observers: size, viewport, reduced motion, theme
    // ------------------------------------------------------------------
    const resizeObserver = new ResizeObserver(() => resizeCanvas());
    resizeObserver.observe(stage);
    window.addEventListener('resize', resizeCanvas);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        inView = entry.isIntersecting && entry.intersectionRatio > 0.02;
        evaluatePlayback();
      },
      { threshold: [0, 0.05, 0.25] },
    );
    intersectionObserver.observe(stage);

    function handleVisibility() {
      docVisible = !document.hidden;
      evaluatePlayback();
    }
    document.addEventListener('visibilitychange', handleVisibility);

    function handleReduceChange(event: MediaQueryListEvent) {
      reducedMotion = event.matches;
      if (reducedMotion) {
        userPaused = true;
        evaluatePlayback();
        draw(0, true);
      }
    }
    reduceQuery.addEventListener('change', handleReduceChange);

    const themeObserver = new MutationObserver(() => {
      colors = readPalette();
      if (!running) draw(0, true);
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    apiRef.current = {
      toggle: () => {
        userPaused = !userPaused;
        evaluatePlayback();
      },
    };

    // Initial paint + playback decision (reduced motion starts paused on a still frame).
    if (video.error) switchToFallback();
    resizeCanvas();
    evaluatePlayback();
    if (video.readyState >= 2) handleVideoReady();

    return () => {
      running = false;
      if (rafId) window.cancelAnimationFrame(rafId);
      window.clearTimeout(failTimer);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      themeObserver.disconnect();
      reduceQuery.removeEventListener('change', handleReduceChange);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pointermove', updatePointer);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('mouseout', handleWindowMouseOut);
      window.removeEventListener('blur', resetPointer);
      window.removeEventListener('resize', resizeCanvas);
      video.removeEventListener('error', handleVideoError);
      video.removeEventListener('loadeddata', handleVideoReady);
      video.removeEventListener('canplay', handleVideoReady);
      video.removeEventListener('seeked', handleSeeked);
      if (!video.paused) video.pause();
      apiRef.current = null;
    };
  }, [dir]);

  const gridStyle: CSSProperties = {
    backgroundImage:
      'linear-gradient(to right, color-mix(in srgb, var(--text-primary) 7%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, var(--text-primary) 7%, transparent) 1px, transparent 1px)',
    backgroundSize: '56px 56px',
    maskImage: `radial-gradient(ellipse 92% 78% at ${dir === 'rtl' ? '32%' : '68%'} 42%, black 22%, transparent 82%)`,
    WebkitMaskImage: `radial-gradient(ellipse 92% 78% at ${dir === 'rtl' ? '32%' : '68%'} 42%, black 22%, transparent 82%)`,
  };

  return (
    <div
      ref={stageRef}
      data-flow-stage
      data-render-mode={renderMode}
      data-playing={isPlaying ? 'true' : 'false'}
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-bg-primary"
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={labels.canvasLabel}
        className="absolute inset-0 block h-full w-full"
      />

      {/* Hidden decoder source drawn onto the canvas each frame. */}
      <video
        ref={videoRef}
        src={VIDEO_SRC}
        muted
        loop
        playsInline
        autoPlay
        preload="auto"
        tabIndex={-1}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 h-px w-px opacity-0"
      />

      {/* Theme-aware base tint keeps bright video frames cohesive in dark mode. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-bg-primary/20 dark:bg-bg-primary/30" />

      {/* Hairline signal grid overlay */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={gridStyle} />

      {/* Theme-adaptive directional scrim: opaque on the copy side, open on the visual side. */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${
          dir === 'rtl' ? 'bg-gradient-to-l' : 'bg-gradient-to-r'
        } from-bg-primary from-0% via-bg-primary/92 via-46% to-transparent to-88% sm:via-48% sm:to-80%`}
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-bg-primary/55 sm:hidden" />

      {/* Bottom fade into the page background behind the KPI strip. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-bg-primary from-0% via-bg-primary/85 via-38% to-transparent sm:h-52"
      />

      {/* Corner HUD + ambient motion toggle */}
      <div className="pointer-events-none absolute end-4 top-20 z-20 flex flex-col items-end gap-1.5 sm:end-8 sm:top-24">
        <div className="flex items-center gap-2 rounded-lg border border-border-subtle bg-bg-primary/55 px-2.5 py-1.5 font-mono text-[10px] font-medium tracking-[0.12em] text-text-primary backdrop-blur-sm sm:text-[11px]">
          <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
            <span
              className={`absolute inline-flex h-full w-full rounded-full bg-accent-primary ${
                isPlaying ? 'animate-ping opacity-60' : 'opacity-0'
              }`}
            />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent-primary" />
          </span>
          <span dir="ltr">{labels.flowLabel}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <div
            dir="ltr"
            className="flex items-center gap-2.5 rounded-lg border border-border-subtle bg-bg-primary/55 px-2.5 py-2 font-mono text-[10px] leading-none text-text-secondary backdrop-blur-sm sm:text-[11px]"
          >
            <span>
              X:<span ref={xRef} className="inline-block w-[3ch] text-text-primary">0.00</span>
            </span>{' '}
            <span>
              Y:<span ref={yRef} className="inline-block w-[3ch] text-text-primary">0.00</span>
            </span>
          </div>
          <button
            type="button"
            onClick={() => apiRef.current?.toggle()}
            aria-label={isPlaying ? labels.pause : labels.play}
            title={isPlaying ? labels.pause : labels.play}
            className="pointer-events-auto grid h-8 w-8 place-items-center rounded-lg border border-border-subtle bg-bg-primary/55 text-text-secondary backdrop-blur-sm transition-colors hover:border-border-strong hover:bg-bg-primary/75 hover:text-text-primary"
          >
            {isPlaying ? (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
