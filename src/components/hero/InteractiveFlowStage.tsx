import { useEffect, useRef } from 'react';
import {
  FLOW_STATE_EVENT,
  FLOW_TOGGLE_EVENT,
  type HeroFlowState,
} from './flowState';

type RGB = [number, number, number];

interface StagePalette {
  accent: RGB;
  metric: RGB;
  studio: RGB;
  studioMid: RGB;
  studioDeep: RGB;
}

const VIDEO_ENDPOINT = '/media/hero-flow.mp4';
const STUDIO_BG = '#090D16';
const FOCAL_Y = 0.35;
const CANVAS_OVERSCAN = 1.08;
const INNER_PARALLAX_PX = 20;
const MAX_TILT_X_DEG = 2.5;
const MAX_TILT_Y_DEG = 3;
const STAGE_SCALE = 1.04;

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
    accent: parseColor(token('--accent-primary', '#22D3EE'), [34, 211, 238]),
    metric: parseColor(token('--accent-metric', '#F59E0B'), [245, 158, 11]),
    studio: [9, 13, 22],
    studioMid: [13, 19, 33],
    studioDeep: [5, 8, 15],
  };
}

/**
 * Full-bleed cinematic hero canvas stage. Language-agnostic on purpose so the
 * island can be persisted across `/en/` <-> `/fa/` view transitions without
 * restarting the video or re-rendering localized copy.
 */
export default function InteractiveFlowStage() {
  const frameRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const frame = frameRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!frame || !stage || !canvas || !video) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = reduceQuery.matches;

    // Restore continuity snapshot if the island was remounted after a swap.
    const saved = window.__heroFlowVideo;
    let pendingSeek = saved && saved.currentTime > 0 ? saved.currentTime : 0;
    let seekApplied = false;
    let userPaused = reducedMotion || (saved?.userPaused ?? false);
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

    // Pointer state: normalized [-1, 1] relative to the entire hero section.
    let pointerActive = false;
    let nxCur = 0;
    let nyCur = 0;
    let nxTarget = 0;
    let nyTarget = 0;
    const spotlight = { x: 0.5, y: 0.42 };

    let lastCanvasX = Number.NaN;
    let lastCanvasY = Number.NaN;
    let lastPlayingAttr = '';
    let lastModeAttr = '';

    function applyRestPose() {
      stage!.style.transform = '';
      pointerActive = false;
      nxCur = 0;
      nyCur = 0;
      nxTarget = 0;
      nyTarget = 0;
    }

    function publishState() {
      const snapshot: HeroFlowState = { playing: running, renderMode: mode };
      window.__heroFlow = snapshot;
      window.dispatchEvent(new CustomEvent<HeroFlowState>(FLOW_STATE_EVENT, { detail: snapshot }));
      const playingAttr = running ? 'true' : 'false';
      if (playingAttr !== lastPlayingAttr) {
        lastPlayingAttr = playingAttr;
        frame!.dataset.playing = playingAttr;
      }
      if (mode !== lastModeAttr) {
        lastModeAttr = mode;
        frame!.dataset.renderMode = mode;
      }
    }

    // ------------------------------------------------------------------
    // Generative fallback: flowing signal ribbons + spectrum bars in the
    // dark studio frame (still looks intentional if the video cannot load).
    // ------------------------------------------------------------------
    function drawWaveField(w: number, h: number, d: number, t: number, palette: StagePalette) {
      const backdrop = ctx!.createLinearGradient(0, 0, w, h);
      backdrop.addColorStop(0, rgba(palette.studio));
      backdrop.addColorStop(0.55, rgba(palette.studioMid));
      backdrop.addColorStop(1, rgba(palette.studioDeep));
      ctx!.fillStyle = backdrop;
      ctx!.fillRect(0, 0, w, h);

      const sheen = ctx!.createRadialGradient(w * 0.5, h * 0.3, 0, w * 0.5, h * 0.3, Math.max(w, h) * 0.62);
      sheen.addColorStop(0, rgba(palette.accent, 0.18));
      sheen.addColorStop(0.5, rgba(palette.accent, 0.05));
      sheen.addColorStop(1, rgba(palette.accent, 0));
      ctx!.fillStyle = sheen;
      ctx!.fillRect(0, 0, w, h);

      const ribbons = 6;
      const sampleStep = Math.max(8 * d, w / 160);
      ctx!.lineCap = 'round';
      ctx!.lineJoin = 'round';

      for (let i = 0; i < ribbons; i++) {
        const baseY = h * (0.33 + i * 0.078);
        const amp = h * (0.03 + (i % 3) * 0.011);
        const wavelength = w * (0.52 + i * 0.07);
        const phase = t * (0.42 + i * 0.07) + i * 1.27;
        const drift = Math.sin(t * 0.24 + i * 0.9) * h * 0.01;
        const color = i === 3 ? palette.metric : palette.accent;
        const alpha = i === 3 ? 0.46 : 0.68 - i * 0.07;

        const stroke = ctx!.createLinearGradient(0, 0, w, 0);
        stroke.addColorStop(0, rgba(color, 0));
        stroke.addColorStop(0.3, rgba(color, alpha * 0.55));
        stroke.addColorStop(0.62, rgba(color, alpha));
        stroke.addColorStop(1, rgba(color, alpha * 0.22));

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

        ctx!.strokeStyle = rgba(color, 0.07);
        ctx!.lineWidth = 9 * d;
        ctx!.stroke(path);
        ctx!.strokeStyle = stroke;
        ctx!.lineWidth = (i === 3 ? 1.8 : 1.35) * d;
        ctx!.stroke(path);
      }

      const barCount = 24;
      const barsStart = w * 0.18;
      const barsEnd = w * 0.82;
      const barsBase = h * 0.79;
      const maxBar = h * 0.115;
      for (let i = 0; i < barCount; i++) {
        const ratio = i / (barCount - 1);
        const x = barsStart + ratio * (barsEnd - barsStart);
        const wave = Math.abs(Math.sin(t * 1.35 + i * 0.52) * Math.cos(t * 0.6 + i * 0.21));
        const barHeight =
          Math.max(2 * d, maxBar * (0.18 + 0.82 * wave) * (0.55 + 0.45 * Math.sin(ratio * Math.PI)));
        ctx!.strokeStyle = rgba(palette.accent, 0.28);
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
        if (pointerActive) {
          const tx = 0.5 + nxCur * 0.4;
          const ty = 0.42 + nyCur * 0.32;
          spotlight.x += (tx - spotlight.x) * (1 - Math.exp(-dt * 4.6));
          spotlight.y += (ty - spotlight.y) * (1 - Math.exp(-dt * 4.6));
        } else {
          const tx = 0.5 + Math.sin(elapsed * 0.21) * 0.06;
          const ty = 0.42 + Math.cos(elapsed * 0.17) * 0.045;
          spotlight.x += (tx - spotlight.x) * (1 - Math.exp(-dt * 3.2));
          spotlight.y += (ty - spotlight.y) * (1 - Math.exp(-dt * 3.2));
        }
      }

      ctx!.setTransform(1, 0, 0, 1, 0, 0);
      ctx!.globalAlpha = 1;
      ctx!.globalCompositeOperation = 'source-over';
      ctx!.fillStyle = STUDIO_BG;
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
        // object-cover * 1.08 overscan, focalY 0.35, with ±20px inner depth parallax.
        const scale = Math.max(w / vw, h / vh) * CANVAS_OVERSCAN;
        const drawW = vw * scale;
        const drawH = vh * scale;
        const baseX = (w - drawW) * 0.5;
        const baseY = (h - drawH) * FOCAL_Y;
        const desiredX = baseX - nxCur * INNER_PARALLAX_PX * dpr;
        const desiredY = baseY - nyCur * INNER_PARALLAX_PX * dpr;
        // Clamp to the overscan slack so the viewport never exposes the studio base.
        const drawX = clamp(desiredX, w - drawW, 0);
        const drawY = clamp(desiredY, h - drawH, 0);
        ctx!.drawImage(video!, drawX, drawY, drawW, drawH);

        const offsetX = Math.round((drawX - baseX) * 10) / 10;
        const offsetY = Math.round((drawY - baseY) * 10) / 10;
        if (offsetX !== lastCanvasX) {
          lastCanvasX = offsetX;
          frame!.dataset.canvasX = offsetX.toFixed(1);
        }
        if (offsetY !== lastCanvasY) {
          lastCanvasY = offsetY;
          frame!.dataset.canvasY = offsetY.toFixed(1);
        }
      } else {
        drawWaveField(w, h, dpr, elapsed, colors);
      }

      // Soft studio vignette — keeps the center portrait crisp while grounding the edges.
      const vignette = ctx!.createRadialGradient(
        w * 0.5,
        h * 0.4,
        Math.min(w, h) * 0.26,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.78,
      );
      vignette.addColorStop(0, 'rgba(0,0,0,0)');
      vignette.addColorStop(1, 'rgba(0,0,0,0.34)');
      ctx!.fillStyle = vignette;
      ctx!.fillRect(0, 0, w, h);

      // Cursor-following spotlight tinted with --accent-primary (additive on the studio).
      const spotX = spotlight.x * w;
      const spotY = spotlight.y * h;
      const radius = Math.max(w, h) * 0.58;
      const spotGradient = ctx!.createRadialGradient(spotX, spotY, 0, spotX, spotY, radius);
      spotGradient.addColorStop(0, rgba(colors.accent, 0.2));
      spotGradient.addColorStop(0.4, rgba(colors.accent, 0.07));
      spotGradient.addColorStop(1, rgba(colors.accent, 0));
      ctx!.save();
      ctx!.globalCompositeOperation = 'lighter';
      ctx!.fillStyle = spotGradient;
      ctx!.fillRect(0, 0, w, h);
      ctx!.restore();
    }

    function frameLoop(timestamp: number) {
      if (!running) return;
      const dt =
        lastTimestamp === 0
          ? 1 / 60
          : Math.min(0.05, Math.max(0.001, (timestamp - lastTimestamp) / 1000));
      lastTimestamp = timestamp;
      elapsed += dt;

      const pointerEase = 1 - Math.exp(-dt * 6.5);
      nxCur += (nxTarget - nxCur) * pointerEase;
      nyCur += (nyTarget - nyCur) * pointerEase;

      if (!reducedMotion) {
        // Subtle 3D perspective tilt + 1.04 overscale keeps edges covered.
        const rotateX = -nyCur * MAX_TILT_X_DEG;
        const rotateY = nxCur * MAX_TILT_Y_DEG;
        stage!.style.transform = `perspective(1200px) rotateX(${rotateX.toFixed(3)}deg) rotateY(${rotateY.toFixed(3)}deg) scale(${STAGE_SCALE})`;
      }

      draw(dt);
      rafId = window.requestAnimationFrame(frameLoop);
    }

    function evaluatePlayback() {
      const shouldRun = !userPaused && inView && docVisible;
      if (shouldRun) {
        if (!running) {
          running = true;
          lastTimestamp = 0;
          rafId = window.requestAnimationFrame(frameLoop);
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
        applyRestPose();
        draw(0, true);
      }
      publishState();
    }

    function resizeCanvas() {
      const rect = frame!.getBoundingClientRect();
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
    video.disablePictureInPicture = true;
    try {
      const controlsList = (video as HTMLVideoElement & { controlsList?: DOMTokenList }).controlsList;
      controlsList?.add('nodownload', 'noplaybackrate');
    } catch {
      // controlsList is unavailable on very old engines; the video has no controls anyway.
    }

    let disposed = false;

    function switchToFallback() {
      if (mode === 'fallback') return;
      mode = 'fallback';
      videoUsable = false;
      if (!video!.paused) video!.pause();
      if (!running) draw(0, true);
      publishState();
    }

    function handleVideoError() {
      window.clearTimeout(failTimer);
      switchToFallback();
    }

    function handleEnded() {
      if (!running) return;
      // Fallback only — `loop` normally handles wrap-around without reloading the media element.
      try {
        video!.currentTime = 0;
      } catch {
        // Ignore seek errors if the element is being torn down.
      }
      void video!.play().catch(() => {});
    }

    // Fetch the portrait video once per session into an in-memory Blob URL. Looping a
    // blob-backed element never issues fresh 206 range requests to the server, which
    // avoids download-manager hijacks (e.g. IDM) and micro-stutters at loop points.
    function attachBlobUrl(blobUrl: string) {
      if (disposed) return;
      if (video!.getAttribute('src') !== blobUrl) {
        video!.src = blobUrl;
      }
    }

    async function ensureVideoSource() {
      const cached = window.__heroFlowBlobUrl;
      if (cached) {
        attachBlobUrl(cached);
        return;
      }
      try {
        const response = await fetch(VIDEO_ENDPOINT);
        if (!response.ok) throw new Error(`Hero video request failed: ${response.status}`);
        const blob = await response.blob();
        if (!window.__heroFlowBlobUrl) {
          window.__heroFlowBlobUrl = URL.createObjectURL(blob);
        }
        attachBlobUrl(window.__heroFlowBlobUrl);
      } catch {
        if (!disposed) {
          window.clearTimeout(failTimer);
          switchToFallback();
        }
      }
    }

    function applyPendingSeek() {
      if (seekApplied || pendingSeek <= 0) return;
      if (video!.readyState >= 1) {
        try {
          video!.currentTime = pendingSeek;
          seekApplied = true;
          pendingSeek = 0;
        } catch {
          // Seeking before metadata is ready is harmless; retry on the next readiness event.
        }
      }
    }

    function handleVideoReady() {
      if (video!.videoWidth === 0 || video!.videoHeight === 0) return;
      window.clearTimeout(failTimer);
      videoUsable = true;
      applyPendingSeek();
      if (mode === 'fallback') return;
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
    video.addEventListener('loadedmetadata', applyPendingSeek);
    video.addEventListener('loadeddata', handleVideoReady);
    video.addEventListener('canplay', handleVideoReady);
    video.addEventListener('seeked', handleSeeked);
    video.addEventListener('ended', handleEnded);

    failTimer = window.setTimeout(() => {
      if (!videoUsable) switchToFallback();
    }, 9000);

    void ensureVideoSource();

    // ------------------------------------------------------------------
    // Window pointer tracking (active anywhere over the hero, clamped to its rect)
    // ------------------------------------------------------------------
    function resetPointerTargets() {
      pointerActive = false;
      nxTarget = 0;
      nyTarget = 0;
    }

    function updatePointer(event: PointerEvent) {
      if (reducedMotion || !inView) return;
      // Resolve the host section live: after a view-transition swap the persisted
      // island lives inside the new page's <section>, not the original node.
      const host = (frame!.closest('section') ?? frame!.parentElement) as HTMLElement | null;
      if (!host) return;
      const rect = host.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const inside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;
      if (!inside) {
        resetPointerTargets();
        return;
      }
      const fx = clamp((event.clientX - rect.left) / rect.width, 0, 1);
      const fy = clamp((event.clientY - rect.top) / rect.height, 0, 1);
      pointerActive = true;
      nxTarget = fx * 2 - 1;
      nyTarget = fy * 2 - 1;
    }

    function handlePointerUp(event: PointerEvent) {
      if (event.pointerType === 'touch') resetPointerTargets();
    }

    function handlePointerCancel() {
      resetPointerTargets();
    }

    function handleMouseOut(event: MouseEvent) {
      if (!event.relatedTarget) resetPointerTargets();
    }

    function handleBlur() {
      resetPointerTargets();
    }

    function handleToggleEvent() {
      userPaused = !userPaused;
      evaluatePlayback();
    }

    // Continuity safeguard: store playback position in case the island remounts.
    function handleBeforeSwap() {
      window.__heroFlowVideo = {
        currentTime: Number.isFinite(video!.currentTime) ? video!.currentTime : 0,
        paused: video!.paused,
        userPaused,
      };
    }

    window.addEventListener('pointermove', updatePointer, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('pointercancel', handlePointerCancel, { passive: true });
    window.addEventListener('mouseout', handleMouseOut, { passive: true });
    window.addEventListener('blur', handleBlur);
    window.addEventListener(FLOW_TOGGLE_EVENT, handleToggleEvent);
    window.addEventListener('astro:before-swap', handleBeforeSwap);

    // ------------------------------------------------------------------
    // Observers: size, viewport, reduced motion, theme
    // ------------------------------------------------------------------
    const resizeObserver = new ResizeObserver(() => resizeCanvas());
    resizeObserver.observe(frame);
    window.addEventListener('resize', resizeCanvas);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        inView = entry.isIntersecting && entry.intersectionRatio > 0.02;
        if (!inView) resetPointerTargets();
        evaluatePlayback();
      },
      { threshold: [0, 0.05, 0.25] },
    );
    intersectionObserver.observe(frame);

    function handleVisibility() {
      docVisible = !document.hidden;
      evaluatePlayback();
    }
    document.addEventListener('visibilitychange', handleVisibility);

    function handleReduceChange(event: MediaQueryListEvent) {
      reducedMotion = event.matches;
      if (reducedMotion) {
        userPaused = true;
        resetPointerTargets();
        applyRestPose();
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

    // Initial paint + playback decision (reduced motion starts paused on a still frame).
    if (video.error) switchToFallback();
    applyRestPose();
    resizeCanvas();
    evaluatePlayback();
    if (video.readyState >= 2) handleVideoReady();

    return () => {
      disposed = true;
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
      window.removeEventListener('pointercancel', handlePointerCancel);
      window.removeEventListener('mouseout', handleMouseOut);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener(FLOW_TOGGLE_EVENT, handleToggleEvent);
      window.removeEventListener('astro:before-swap', handleBeforeSwap);
      window.removeEventListener('resize', resizeCanvas);
      video.removeEventListener('error', handleVideoError);
      video.removeEventListener('loadedmetadata', applyPendingSeek);
      video.removeEventListener('loadeddata', handleVideoReady);
      video.removeEventListener('canplay', handleVideoReady);
      video.removeEventListener('seeked', handleSeeked);
      video.removeEventListener('ended', handleEnded);
      if (!video.paused) video.pause();
    };
  }, []);

  return (
    <div
      ref={frameRef}
      data-flow-frame
      data-render-mode="video"
      data-playing="true"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      <div ref={stageRef} data-flow-stage className="absolute inset-0 will-change-transform">
        <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />

        {/* Hidden decoder source drawn onto the canvas each frame. The `blob:` source is
            assigned once per session in the effect above to avoid repeat range requests. */}
        <video
          ref={videoRef}
          muted
          loop
          playsInline
          autoPlay
          preload="auto"
          controlsList="nodownload noplaybackrate"
          disablePictureInPicture
          tabIndex={-1}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 h-px w-px opacity-0"
        />
      </div>
    </div>
  );
}
