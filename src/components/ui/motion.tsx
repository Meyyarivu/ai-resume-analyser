"use client";

import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type HTMLMotionProps,
} from "framer-motion";
import Box, { type BoxProps } from "@mui/material/Box";

export const EASE_EMPHASIZED = [0.16, 1, 0.3, 1] as const;

/** Section reveal: a short fade + rise when the element enters the viewport (once). */
export function Reveal({
  children,
  delay = 0,
  y = 14,
  ...rest
}: { children: React.ReactNode; delay?: number; y?: number } & Omit<HTMLMotionProps<"div">, "children">) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay, ease: EASE_EMPHASIZED }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/**
 * Magnetic wrapper: the child drifts slightly toward the pointer.
 * Disabled for coarse pointers (touch) and reduced motion.
 */
export function Magnetic({ children, strength = 0.28 }: { children: React.ReactNode; strength?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 18, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 18, mass: 0.4 });

  const onMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || event.pointerType !== "mouse" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    x.set((event.clientX - (rect.left + rect.width / 2)) * strength);
    y.set((event.clientY - (rect.top + rect.height / 2)) * strength);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div ref={ref} onPointerMove={onMove} onPointerLeave={reset} style={{ x: sx, y: sy, display: "inline-flex" }}>
      {children}
    </motion.div>
  );
}

/** Counts up to `value` once it is visible. Shows the final value immediately under reduced motion. */
export function CountUp({ value, duration = 1.1, suffix = "" }: { value: number; duration?: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      const id = requestAnimationFrame(() => setDisplay(value));
      return () => cancelAnimationFrame(id);
    }
    const controls = animate(0, value, {
      duration,
      ease: EASE_EMPHASIZED,
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [inView, reduce, value, duration]);

  return (
    <span ref={ref} className="tabular-nums" aria-label={`${value}${suffix}`}>
      <span aria-hidden="true">
        {display}
        {suffix}
      </span>
    </span>
  );
}

/**
 * Spotlight card (React Bits pattern): a soft radial highlight follows the
 * pointer. Uses CSS variables so moving the mouse never re-renders React.
 */
export function SpotlightCard({ children, sx, ...rest }: BoxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    el.style.setProperty("--my", `${event.clientY - rect.top}px`);
  };
  return (
    <Box
      ref={ref}
      onPointerMove={onMove}
      sx={[
        (theme) => ({
          position: "relative",
          overflow: "hidden",
          borderRadius: "22px",
          border: `1px solid ${(theme.vars ?? theme).palette.divider}`,
          bgcolor: "background.paper",
          transition: "transform 260ms var(--ease-emphasized), box-shadow 260ms var(--ease-standard), border-color 200ms",
          "&::before": {
            content: '""',
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            opacity: 0,
            transition: "opacity 240ms",
            background:
              "radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), var(--glow-a), transparent 45%)",
          },
          "&:hover": {
            transform: "translateY(-3px)",
            boxShadow: "0 18px 48px rgba(0,0,0,.08)",
            borderColor: (theme.vars ?? theme).palette.text.disabled,
          },
          "&:hover::before": { opacity: 1 },
          "@media (prefers-reduced-motion: reduce)": { "&:hover": { transform: "none" } },
        }),
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...rest}
    >
      {children}
    </Box>
  );
}
