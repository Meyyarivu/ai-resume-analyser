"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useReducedMotion } from "framer-motion";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import { EASE_EMPHASIZED } from "./motion";

export type ScoreTone = "success" | "primary" | "warning" | "error";

export function scoreTone(score: number): ScoreTone {
  if (score >= 85) return "success";
  if (score >= 70) return "primary";
  if (score >= 55) return "warning";
  return "error";
}

interface ScoreRingProps {
  value: number;
  size?: number;
  stroke?: number;
  label?: string;
  /** Suffix after the number, e.g. "%". */
  suffix?: string;
  tone?: ScoreTone;
  /** Accessible description, e.g. "Estimated ATS compatibility". */
  ariaLabel: string;
}

/**
 * Animated progress ring. Animates once, only after real data arrives
 * (the component is only mounted with a real value), and respects reduced motion.
 */
export function ScoreRing({ value, size = 168, stroke = 12, label, suffix = "", tone, ariaLabel }: ScoreRingProps) {
  const theme = useTheme();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(0);
  const clamped = Math.max(0, Math.min(100, value));
  const resolvedTone = tone ?? scoreTone(clamped);
  const color = (theme.vars ?? theme).palette[resolvedTone].main;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const gradientId = `ring-${resolvedTone}-${size}`;

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      const id = requestAnimationFrame(() => setDisplay(clamped));
      return () => cancelAnimationFrame(id);
    }
    const controls = animate(0, clamped, {
      duration: 1.3,
      ease: EASE_EMPHASIZED,
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [inView, reduce, clamped]);

  return (
    <Box
      ref={ref}
      role="meter"
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      sx={{ position: "relative", width: size, height: size, flexShrink: 0 }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" style={{ stopColor: color, stopOpacity: 0.7 }} />
            <stop offset="100%" style={{ stopColor: color }} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          style={{ stroke: (theme.vars ?? theme).palette.background.subtle }}
          strokeWidth={stroke}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={inView ? { strokeDashoffset: circumference * (1 - clamped / 100) } : undefined}
          transition={{ duration: reduce ? 0 : 1.3, ease: EASE_EMPHASIZED }}
          style={{ rotate: -90, transformOrigin: "50% 50%" }}
        />
      </svg>
      <Box
        aria-hidden="true"
        sx={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}
      >
        <Typography
          component="span"
          className="tabular-nums"
          sx={{ fontWeight: 680, letterSpacing: "-0.05em", lineHeight: 1, fontSize: size * 0.25 }}
        >
          {display}
          {suffix && (
            <Box component="span" sx={{ fontSize: "0.5em", color: "text.secondary", ml: 0.25, fontWeight: 600 }}>
              {suffix}
            </Box>
          )}
        </Typography>
        {label && (
          <Typography variant="caption" sx={{ color: "text.secondary", mt: 0.5, fontWeight: 550, fontSize: Math.max(10, size * 0.07) }}>
            {label}
          </Typography>
        )}
      </Box>
    </Box>
  );
}
