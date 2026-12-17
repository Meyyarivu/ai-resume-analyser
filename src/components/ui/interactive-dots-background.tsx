"use client";

import { useEffect, useRef } from "react";

/**
 * InteractiveDotsBackground
 *
 * A canvas dot grid that sits absolutely behind its parent's content.
 * - Pointer (mouse, pen, touch) is tracked on the PARENT element; the canvas
 *   itself has `pointer-events: none`, so buttons and links stay clickable.
 * - Dots near the cursor are pulled softly toward a ring around it and pushed
 *   out of a small core (attraction + repulsion), then spring back home.
 * - Nearby dots inside the interaction radius are joined by faint lines.
 * - Spacing and particle count adapt to the container size; DPR is capped at 2.
 * - Pauses when off-screen or the tab is hidden; static under reduced motion.
 * - All animation state lives in refs/closures: React never re-renders per frame.
 */

export interface InteractiveDotsBackgroundProps {
  /** Interaction radius in CSS px (scaled down on small screens). Default 170. */
  radius?: number;
  /** Strength of cursor displacement, 0–1. Default 0.5. */
  strength?: number;
  /** Draw lines between nearby dots around the cursor. Default true. */
  connectLines?: boolean;
  /** CSS mask applied to the canvas to fade its edges. */
  maskImage?: string;
  className?: string;
}

interface Dot {
  hx: number; // home position
  hy: number;
  x: number; // current position
  y: number;
  vx: number;
  vy: number;
  phase: number; // twinkle offset
  near: number; // 0..1 proximity to the cursor (eased)
}

interface Palette {
  dot: [number, number, number];
  accent: [number, number, number];
  baseAlpha: number;
}

const LIGHT: Palette = { dot: [23, 23, 23], accent: [37, 99, 235], baseAlpha: 0.2 };
const DARK: Palette = { dot: [255, 255, 255], accent: [96, 165, 250], baseAlpha: 0.16 };

/** Grid spacing + particle budget per screen size. */
function layoutFor(width: number, height: number) {
  const isMobile = width < 600;
  const isTablet = width < 1024;
  const baseSpacing = isMobile ? 30 : isTablet ? 32 : 34;
  const maxDots = isMobile ? 320 : isTablet ? 650 : 1300;
  // Grow spacing if the base spacing would exceed the particle budget.
  const spacing = Math.max(baseSpacing, Math.sqrt((width * height) / maxDots));
  return { spacing, radiusScale: isMobile ? 0.7 : isTablet ? 0.85 : 1 };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function InteractiveDotsBackground({
  radius = 170,
  strength = 0.5,
  connectLines = true,
  maskImage = "linear-gradient(to bottom, #000 55%, transparent 100%)",
  className,
}: InteractiveDotsBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !host || !ctx) return;

    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = reduceQuery.matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let spacing = 34;
    let cols = 0;
    let rows = 0;
    let interactionR = radius;
    let dots: Dot[] = [];
    let palette = document.documentElement.classList.contains("dark") ? DARK : LIGHT;

    // Pointer state: `target` is the raw pointer, `cursor` eases toward it.
    const pointer = { tx: -9999, ty: -9999, x: -9999, y: -9999, active: false, influence: 0 };

    let frame = 0;
    let running = false;
    let visible = true;
    let lastTime = 0;

    // ---- Layout ---------------------------------------------------------
    const build = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const layout = layoutFor(width, height);
      spacing = layout.spacing;
      interactionR = radius * layout.radiusScale;
      cols = Math.ceil(width / spacing) + 1;
      rows = Math.ceil(height / spacing) + 1;
      // Centre the grid so margins are even on both sides.
      const offX = (width - (cols - 1) * spacing) / 2;
      const offY = (height - (rows - 1) * spacing) / 2;

      dots = new Array(cols * rows);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const hx = offX + c * spacing;
          const hy = offY + r * spacing;
          dots[r * cols + c] = { hx, hy, x: hx, y: hy, vx: 0, vy: 0, phase: Math.random() * Math.PI * 2, near: 0 };
        }
      }
    };

    // ---- Simulation + drawing ------------------------------------------
    const BUCKETS = 6; // batch far dots by alpha to minimise fillStyle changes
    const bucketPaths: Path2D[] = [];

    const step = (time: number) => {
      const dt = Math.min(2, lastTime ? (time - lastTime) / 16.667 : 1); // frame-rate independent
      lastTime = time;
      const t = time / 1000;

      // Ease pointer position and overall influence (fade in/out on enter/leave).
      pointer.x = lerp(pointer.x, pointer.tx, Math.min(1, 0.18 * dt));
      pointer.y = lerp(pointer.y, pointer.ty, Math.min(1, 0.18 * dt));
      pointer.influence = lerp(pointer.influence, pointer.active && !reduceMotion ? 1 : 0, Math.min(1, 0.08 * dt));

      const R = interactionR;
      const R2 = R * R;
      const pull = R * 0.22 * strength * pointer.influence;
      const k = 0.075; // spring stiffness
      const damping = Math.pow(0.8, dt);

      let settled = true;
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        let tx = d.hx;
        let ty = d.hy;
        let nearTarget = 0;

        if (pointer.influence > 0.001) {
          const dx = pointer.x - d.hx;
          const dy = pointer.y - d.hy;
          const dist2 = dx * dx + dy * dy;
          if (dist2 < R2) {
            const dist = Math.sqrt(dist2) || 1;
            const n = dist / R; // 0 at cursor, 1 at edge
            const falloff = (1 - n) * (1 - n);
            // Negative inside the core (repel), positive in the outer ring (attract).
            const shape = (n - 0.38) * 2.2;
            const m = pull * falloff * shape;
            tx += (dx / dist) * m;
            ty += (dy / dist) * m;
            nearTarget = (1 - n) * pointer.influence;
          }
        }

        d.vx = (d.vx + (tx - d.x) * k * dt) * damping;
        d.vy = (d.vy + (ty - d.y) * k * dt) * damping;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.near = lerp(d.near, nearTarget, Math.min(1, 0.15 * dt));

        if (Math.abs(d.vx) > 0.01 || Math.abs(d.vy) > 0.01 || d.near > 0.002) settled = false;
      }

      draw(t);
      return settled;
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      const [dr, dg, db] = palette.dot;
      const [ar, ag, ab] = palette.accent;
      const base = palette.baseAlpha;

      // Connecting lines between grid neighbours that are both near the cursor.
      if (connectLines && pointer.influence > 0.01) {
        ctx.lineWidth = 1;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const a = dots[r * cols + c];
            if (a.near < 0.05) continue;
            // Right, down and diagonal neighbours, so each pair is drawn once.
            const hasRight = c + 1 < cols;
            const hasDown = r + 1 < rows;
            const neighbours = [
              hasRight ? dots[r * cols + c + 1] : null,
              hasDown ? dots[(r + 1) * cols + c] : null,
              hasRight && hasDown ? dots[(r + 1) * cols + c + 1] : null,
            ];
            for (let n = 0; n < 3; n++) {
              const b = neighbours[n];
              if (!b) continue;
              const w = Math.min(a.near, b.near);
              if (w < 0.05) continue;
              // Diagonals are longer, so draw them fainter.
              ctx.strokeStyle = `rgba(${ar},${ag},${ab},${(w * (n === 2 ? 0.18 : 0.28)).toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        }
      }

      // Far dots: batched into alpha buckets (one fill per bucket).
      for (let b = 0; b < BUCKETS; b++) bucketPaths[b] = new Path2D();
      const twinkle = !reduceMotion;
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        if (d.near > 0.04) continue;
        const wave = twinkle ? 0.5 + 0.5 * Math.sin(t * 0.8 + d.phase) : 0.5;
        const bucket = Math.min(BUCKETS - 1, Math.floor(wave * BUCKETS));
        bucketPaths[bucket].moveTo(d.x + 1.1, d.y);
        bucketPaths[bucket].arc(d.x, d.y, 1.1, 0, Math.PI * 2);
      }
      for (let b = 0; b < BUCKETS; b++) {
        const alpha = base * (0.55 + 0.75 * ((b + 0.5) / BUCKETS));
        ctx.fillStyle = `rgba(${dr},${dg},${db},${alpha.toFixed(3)})`;
        ctx.fill(bucketPaths[b]);
      }

      // Near dots: individually scaled and tinted toward the accent colour.
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        if (d.near <= 0.04) continue;
        const e = d.near;
        const r = lerp(dr, ar, e);
        const g = lerp(dg, ag, e);
        const bl = lerp(db, ab, e);
        const alpha = Math.min(0.95, base + e * 0.7);
        ctx.fillStyle = `rgba(${r | 0},${g | 0},${bl | 0},${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, 1.1 + e * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    // ---- Loop control ---------------------------------------------------
    let idleSkip = false;
    const loop = (time: number) => {
      if (!running) return;
      // When settled with no pointer, only the twinkle changes: run at ~30fps.
      if (idleSkip && !pointer.active) {
        idleSkip = false;
        frame = requestAnimationFrame(loop);
        return;
      }
      const settled = step(time);
      idleSkip = settled;
      frame = requestAnimationFrame(loop);
    };

    const start = () => {
      if (running || reduceMotion || !visible || document.hidden) return;
      running = true;
      lastTime = 0;
      frame = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(frame);
    };
    const renderStatic = () => {
      // Reduced motion: one still frame, no movement or twinkle.
      dots.forEach((d) => {
        d.x = d.hx;
        d.y = d.hy;
        d.near = 0;
      });
      draw(0);
    };

    // ---- Pointer (tracked on the host, canvas stays pointer-events: none) --
    const toLocal = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      pointer.tx = e.clientX - rect.left;
      pointer.ty = e.clientY - rect.top;
    };
    const onMove = (e: PointerEvent) => {
      toLocal(e);
      if (!pointer.active) {
        // Jump the eased cursor on first contact so dots don't streak from far away.
        if (pointer.influence < 0.05) {
          pointer.x = pointer.tx;
          pointer.y = pointer.ty;
        }
        pointer.active = true;
      }
      start();
    };
    const onDown = (e: PointerEvent) => onMove(e);
    const onLeave = () => {
      pointer.active = false;
    };
    const onUp = (e: PointerEvent) => {
      // Touch has no hover: release the interaction when the finger lifts.
      if (e.pointerType !== "mouse") pointer.active = false;
    };

    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerdown", onDown, { passive: true });
    host.addEventListener("pointerleave", onLeave, { passive: true });
    host.addEventListener("pointerup", onUp, { passive: true });
    host.addEventListener("pointercancel", onLeave, { passive: true });

    // ---- Resize, visibility, theme, motion preference ---------------------
    let resizeTimer = 0;
    const resizeObserver = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        build();
        if (reduceMotion) renderStatic();
        else draw(performance.now() / 1000);
      }, 80);
    });
    resizeObserver.observe(host);

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    intersection.observe(host);

    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);

    // MUI toggles `.dark` on <html>; swap colours without re-rendering React.
    const themeObserver = new MutationObserver(() => {
      palette = document.documentElement.classList.contains("dark") ? DARK : LIGHT;
      if (!running) {
        if (reduceMotion) renderStatic();
        else draw(performance.now() / 1000);
      }
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    const onMotionChange = () => {
      reduceMotion = reduceQuery.matches;
      if (reduceMotion) {
        stop();
        renderStatic();
      } else start();
    };
    reduceQuery.addEventListener("change", onMotionChange);

    build();
    if (reduceMotion) renderStatic();
    else start();

    return () => {
      stop();
      window.clearTimeout(resizeTimer);
      resizeObserver.disconnect();
      intersection.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      reduceQuery.removeEventListener("change", onMotionChange);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerdown", onDown);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointerup", onUp);
      host.removeEventListener("pointercancel", onLeave);
    };
  }, [radius, strength, connectLines]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 0,
        maskImage,
        WebkitMaskImage: maskImage,
      }}
    />
  );
}
