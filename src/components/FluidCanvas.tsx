import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { FluidSimulation, type FluidPresetId } from '../fluid/fluidEngine';

export interface FluidCanvasHandle {
  triggerVortex: (nx?: number, ny?: number) => void;
  splatAt: (nx: number, ny: number, vx: number, vy: number) => void;
  clearFluid: () => void;
}

interface FluidCanvasProps {
  presetId: FluidPresetId;
  isPaused: boolean;
  interactive?: boolean;
  className?: string;
}

const SIM_COLS = 72;
const SIM_ROWS = 48;

export const FluidCanvas = forwardRef<FluidCanvasHandle, FluidCanvasProps>(
  function FluidCanvas({ presetId, isPaused, interactive = true, className = '' }, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const simRef = useRef<FluidSimulation | null>(null);
    const pausedRef = useRef(isPaused);
    const visibleRef = useRef(true);
    const lastPointerRef = useRef<{ x: number; y: number } | null>(null);
    const colorCycleRef = useRef(0);

    pausedRef.current = isPaused;

    useEffect(() => {
      if (simRef.current) {
        simRef.current.setPreset(presetId);
        simRef.current.triggerVortexBurst(0.32, 0.45, 6, 16);
        simRef.current.triggerVortexBurst(0.72, 0.56, 6, 15);
      }
    }, [presetId]);

    useImperativeHandle(ref, () => ({
      triggerVortex(nx = 0.5, ny = 0.5) {
        simRef.current?.triggerVortexBurst(nx, ny, 7, 20);
      },
      splatAt(nx: number, ny: number, vx: number, vy: number) {
        const sim = simRef.current;
        if (!sim) return;
        colorCycleRef.current = (colorCycleRef.current + 1) % 3;
        sim.addSplat(
          Math.max(0.02, Math.min(0.98, nx)),
          Math.max(0.02, Math.min(0.98, ny)),
          Math.max(-26, Math.min(26, vx)),
          Math.max(-26, Math.min(26, vy)),
          colorCycleRef.current,
          4.6,
          0.85
        );
        if (pausedRef.current) {
          sim.step(0.016);
        }
      },
      clearFluid() {
        simRef.current?.clear();
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const sim = new FluidSimulation({
        cols: SIM_COLS,
        rows: SIM_ROWS,
        velocityDissipation: 0.986,
        dyeDissipation: 0.987,
        vorticityStrength: 15,
        pressureIterations: 10,
      });
      sim.setPreset(presetId);
      simRef.current = sim;

      // Seed broad luminous ribbons across the full Hero backdrop
      sim.triggerVortexBurst(0.28, 0.42, 6, 16);
      sim.triggerVortexBurst(0.74, 0.56, 6, 15);
      sim.addSplat(0.52, 0.34, 14, -8, 1, 5.4, 1.0);
      for (let i = 0; i < 8; i++) {
        sim.injectAmbientFlow(0.02);
        sim.step(0.016);
      }

      const offscreen = document.createElement('canvas');
      offscreen.width = SIM_COLS;
      offscreen.height = SIM_ROWS;
      const offCtx = offscreen.getContext('2d');
      if (!offCtx) return;

      const imageData = offCtx.createImageData(SIM_COLS, SIM_ROWS);

      const syncCanvasSize = () => {
        const rect = canvas.getBoundingClientRect();
        // The 72x48 fluid grid is softly upscaled; capping internal width at 720px keeps
        // identical silky softness while dramatically cutting compositor fillrate cost.
        const scale = Math.min(1, 720 / Math.max(1, rect.width));
        const targetW = Math.max(1, Math.round(rect.width * scale));
        const targetH = Math.max(1, Math.round(rect.height * scale));
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }
      };

      syncCanvasSize();
      const resizeObserver = new ResizeObserver(syncCanvasSize);
      resizeObserver.observe(canvas);

      const intersectionObserver = new IntersectionObserver(
        (entries) => {
          visibleRef.current = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0.02 }
      );
      intersectionObserver.observe(canvas);

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const drawFrame = () => {
        sim.writeRgba(imageData.data);
        offCtx.putImageData(imageData, 0, 0);
        ctx.save();
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(offscreen, 0, 0, canvas.width, canvas.height);
        ctx.restore();
      };

      drawFrame();

      let rafId = 0;
      let lastTime = performance.now();
      let lastRenderTime = lastTime;

      const loop = (now: number) => {
        if (visibleRef.current && now - lastRenderTime >= 32) {
          const dt = Math.min(0.033, Math.max(0.012, (now - lastTime) / 1000));
          lastTime = now;
          lastRenderTime = now;

          if (!pausedRef.current && !prefersReducedMotion) {
            sim.injectAmbientFlow(dt);
            sim.step(dt);
            drawFrame();
          } else if (!pausedRef.current && prefersReducedMotion) {
            drawFrame();
          }
        }

        rafId = window.requestAnimationFrame(loop);
      };

      rafId = window.requestAnimationFrame(loop);

      return () => {
        window.cancelAnimationFrame(rafId);
        resizeObserver.disconnect();
        intersectionObserver.disconnect();
      };
      // Mount simulation once; preset & pause states are synchronized via refs/effects
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const getNormalizedCoords = (e: ReactPointerEvent<HTMLCanvasElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
      return {
        nx: Math.max(0.02, Math.min(0.98, nx)),
        ny: Math.max(0.02, Math.min(0.98, ny)),
      };
    };

    const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
      if (!interactive) return;
      const sim = simRef.current;
      if (!sim) return;
      const { nx, ny } = getNormalizedCoords(e);
      const prev = lastPointerRef.current;
      if (prev) {
        const dx = (nx - prev.x) * 320;
        const dy = (ny - prev.y) * 320;
        if (Math.hypot(dx, dy) > 0.4) {
          colorCycleRef.current = (colorCycleRef.current + 1) % 3;
          sim.addSplat(
            nx,
            ny,
            Math.max(-28, Math.min(28, dx)),
            Math.max(-28, Math.min(28, dy)),
            colorCycleRef.current,
            4.5,
            0.9
          );
          if (pausedRef.current) {
            sim.step(0.016);
          }
        }
      }
      lastPointerRef.current = { x: nx, y: ny };
    };

    const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
      if (!interactive) return;
      const sim = simRef.current;
      if (!sim) return;
      const { nx, ny } = getNormalizedCoords(e);
      lastPointerRef.current = { x: nx, y: ny };
      sim.triggerVortexBurst(nx, ny, 7, 21);
      if (pausedRef.current) {
        sim.step(0.016);
      }
    };

    const handlePointerLeave = () => {
      lastPointerRef.current = null;
    };

    return (
      <canvas
        ref={canvasRef}
        data-testid="fluid-canvas"
        data-fluid-preset={presetId}
        data-fluid-running={String(!isPaused)}
        aria-hidden={!interactive}
        onPointerMove={interactive ? handlePointerMove : undefined}
        onPointerDown={interactive ? handlePointerDown : undefined}
        onPointerLeave={interactive ? handlePointerLeave : undefined}
        className={`block h-full w-full ${interactive ? 'touch-none cursor-crosshair' : 'pointer-events-none'} ${className}`}
      />
    );
  }
);
