"use client";

import { alpha, createTheme } from "@mui/material/styles";

/**
 * ATS Pulse design system — MUI theme.
 * Tokens mirror DESIGN.md (warm neutral canvas, single blue accent, soft radii)
 * and add a matching dark scheme. Colour schemes are emitted as CSS variables
 * and toggled with a class on <html>, so there is no flash on first paint.
 */

const fontFamily =
  'var(--font-geist-sans), "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

const ease = "cubic-bezier(0.2, 0.8, 0.2, 1)";

declare module "@mui/material/styles" {
  interface TypeBackground {
    subtle: string;
    elevated: string;
  }
}

/** Shared transparent "glass" treatment for every button type (tokens live in globals.css). */
const glassBase = {
  backdropFilter: "blur(14px) saturate(160%)",
  WebkitBackdropFilter: "blur(14px) saturate(160%)",
  backgroundColor: "var(--btn-glass-bg)",
  border: "1px solid var(--btn-glass-border)",
  boxShadow: "inset 0 1px 0 var(--btn-glass-highlight)",
} as const;

const glassAccent = {
  backgroundColor: "var(--btn-accent-bg)",
  borderColor: "var(--btn-accent-border)",
  color: "var(--btn-accent-text)",
  boxShadow: "inset 0 1px 0 var(--btn-glass-highlight), 0 8px 24px -12px var(--btn-accent-glow)",
} as const;

export const theme = createTheme({
  cssVariables: { colorSchemeSelector: "class", cssVarPrefix: "ats" },
  colorSchemes: {
    light: {
      palette: {
        mode: "light",
        primary: { main: "#2563EB", dark: "#1D4ED8", light: "#60A5FA", contrastText: "#FFFFFF" },
        secondary: { main: "#7C3AED", contrastText: "#FFFFFF" },
        success: { main: "#15803D", light: "#22C55E", contrastText: "#FFFFFF" },
        warning: { main: "#A16207", light: "#EAB308", contrastText: "#FFFFFF" },
        error: { main: "#B91C1C", light: "#EF4444", contrastText: "#FFFFFF" },
        info: { main: "#0369A1", contrastText: "#FFFFFF" },
        background: { default: "#F7F7F5", paper: "#FFFFFF", subtle: "#F1F1EF", elevated: "#FFFFFF" },
        text: { primary: "#171717", secondary: "#525252", disabled: "#A3A3A3" },
        divider: "#E5E5E2",
        action: { hover: "rgba(23,23,23,0.04)", selected: "rgba(37,99,235,0.08)" },
      },
    },
    dark: {
      palette: {
        mode: "dark",
        primary: { main: "#4F8DFD", dark: "#2563EB", light: "#93C5FD", contrastText: "#FFFFFF" },
        secondary: { main: "#A78BFA", contrastText: "#0B0B0C" },
        success: { main: "#4ADE80", light: "#86EFAC", contrastText: "#052E16" },
        warning: { main: "#FACC15", light: "#FDE68A", contrastText: "#2A1F00" },
        error: { main: "#F87171", light: "#FCA5A5", contrastText: "#2B0707" },
        info: { main: "#38BDF8", contrastText: "#06202E" },
        background: { default: "#09090B", paper: "#111114", subtle: "#17171B", elevated: "#1A1A1F" },
        text: { primary: "#EDEDEF", secondary: "#A1A1AA", disabled: "#52525B" },
        divider: "rgba(255,255,255,0.08)",
        action: { hover: "rgba(255,255,255,0.05)", selected: "rgba(79,141,253,0.16)" },
      },
    },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily,
    h1: { fontWeight: 650, letterSpacing: "-0.045em", lineHeight: 1.04 },
    h2: { fontWeight: 650, letterSpacing: "-0.04em", lineHeight: 1.08 },
    h3: { fontWeight: 650, letterSpacing: "-0.035em", lineHeight: 1.12 },
    h4: { fontWeight: 620, letterSpacing: "-0.03em", lineHeight: 1.2 },
    h5: { fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.25 },
    h6: { fontWeight: 600, letterSpacing: "-0.015em", lineHeight: 1.3, fontSize: "1.0625rem" },
    subtitle1: { fontWeight: 550, letterSpacing: "-0.01em" },
    subtitle2: { fontWeight: 600, letterSpacing: "-0.005em" },
    body1: { lineHeight: 1.6, letterSpacing: "-0.006em" },
    body2: { lineHeight: 1.6, letterSpacing: "-0.003em" },
    button: { textTransform: "none", fontWeight: 600, letterSpacing: "-0.005em" },
    overline: { textTransform: "none", fontWeight: 600, letterSpacing: "0.01em", fontSize: "0.75rem", lineHeight: 1.5 },
    caption: { lineHeight: 1.5 },
  },
  transitions: {
    easing: { easeInOut: ease, easeOut: "cubic-bezier(0.16, 1, 0.3, 1)", easeIn: ease, sharp: ease },
    duration: { shortest: 140, shorter: 180, short: 220, standard: 260, complex: 360, enteringScreen: 260, leavingScreen: 200 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { fontFeatureSettings: '"rlig" 1, "calt" 1, "ss01" 1', WebkitFontSmoothing: "antialiased" },
      },
    },
    MuiButtonBase: { defaultProps: { disableRipple: false } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: ({ theme }) => ({
          ...glassBase,
          borderRadius: 12,
          minHeight: 44,
          paddingInline: 18,
          color: (theme.vars ?? theme).palette.text.primary,
          transition: theme.transitions.create(["background-color", "box-shadow", "border-color", "transform", "color"], {
            duration: 180,
          }),
          "&:hover": { backgroundColor: "var(--btn-glass-bg-hover)", borderColor: "var(--btn-glass-border-hover)" },
          "&:active": { transform: "scale(0.98)" },
          "&.Mui-disabled": { ...glassBase, opacity: 0.5, color: (theme.vars ?? theme).palette.text.secondary },
          variants: [
            {
              props: { variant: "contained" },
              style: {
                ...glassAccent,
                "&:hover": {
                  backgroundColor: "var(--btn-accent-bg-hover)",
                  borderColor: "var(--btn-accent-border)",
                  boxShadow: "inset 0 1px 0 var(--btn-glass-highlight), 0 12px 30px -12px var(--btn-accent-glow)",
                },
              },
            },
            {
              props: { variant: "text" },
              style: {
                backgroundColor: "transparent",
                borderColor: "transparent",
                boxShadow: "none",
                backdropFilter: "none",
                WebkitBackdropFilter: "none",
                color: (theme.vars ?? theme).palette.text.secondary,
                "&:hover": { ...glassBase, color: (theme.vars ?? theme).palette.text.primary },
              },
            },
          ],
        }),
        sizeSmall: { minHeight: 36, paddingInline: 12, borderRadius: 10 },
        sizeLarge: { minHeight: 52, paddingInline: 24, fontSize: "0.98rem", borderRadius: 14 },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: 12,
          width: 40,
          height: 40,
          border: "1px solid transparent",
          color: (theme.vars ?? theme).palette.text.secondary,
          transition: theme.transitions.create(["background-color", "color", "transform", "border-color"], { duration: 160 }),
          "&:hover": { ...glassBase, color: (theme.vars ?? theme).palette.text.primary },
          "&:active": { transform: "scale(0.94)" },
        }),
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { backgroundImage: "none" },
        outlined: ({ theme }) => ({ borderColor: (theme.vars ?? theme).palette.divider }),
      },
    },
    MuiCard: {
      defaultProps: { variant: "outlined" },
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: 22,
          borderColor: (theme.vars ?? theme).palette.divider,
          backgroundColor: (theme.vars ?? theme).palette.background.paper,
          boxShadow: "0 1px 2px rgba(0,0,0,.04)",
        }),
      },
    },
    MuiCardContent: {
      styleOverrides: {
        root: { padding: 24, "&:last-child": { paddingBottom: 24 }, "@media (max-width:600px)": { padding: 20, "&:last-child": { paddingBottom: 20 } } },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 999, fontWeight: 550, letterSpacing: "-0.003em" },
        sizeSmall: { height: 26, fontSize: "0.75rem" },
        outlined: ({ theme }) => ({ borderColor: (theme.vars ?? theme).palette.divider }),
      },
    },
    MuiTooltip: {
      defaultProps: { arrow: true, enterDelay: 250 },
      styleOverrides: {
        tooltip: {
          borderRadius: 10,
          padding: "6px 10px",
          fontSize: "0.75rem",
          fontWeight: 500,
          backgroundColor: "rgba(23,23,23,0.92)",
          backdropFilter: "blur(8px)",
        },
        arrow: { color: "rgba(23,23,23,0.92)" },
      },
    },
    MuiTabs: {
      styleOverrides: {
        root: { minHeight: 40 },
        indicator: { height: 2, borderRadius: 2 },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: ({ theme }) => ({
          minHeight: 40,
          paddingInline: 14,
          fontWeight: 600,
          fontSize: "0.875rem",
          color: (theme.vars ?? theme).palette.text.secondary,
          "&.Mui-selected": { color: (theme.vars ?? theme).palette.text.primary },
        }),
      },
    },
    MuiAccordion: {
      defaultProps: { disableGutters: true, elevation: 0 },
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: 16,
          border: `1px solid ${(theme.vars ?? theme).palette.divider}`,
          backgroundColor: (theme.vars ?? theme).palette.background.paper,
          "&::before": { display: "none" },
          "&:not(:last-of-type)": { marginBottom: 10 },
          "&:first-of-type": { borderTopLeftRadius: 16, borderTopRightRadius: 16 },
          "&:last-of-type": { borderBottomLeftRadius: 16, borderBottomRightRadius: 16 },
          transition: theme.transitions.create(["border-color", "box-shadow"], { duration: 200 }),
          "&.Mui-expanded": { borderColor: (theme.vars ?? theme).palette.text.disabled, boxShadow: "0 8px 24px rgba(0,0,0,.06)" },
        }),
      },
    },
    MuiAccordionSummary: {
      styleOverrides: { root: { minHeight: 60, paddingInline: 20 }, content: { margin: "14px 0", alignItems: "center", gap: 12 } },
    },
    MuiAccordionDetails: { styleOverrides: { root: { padding: "0 20px 20px" } } },
    MuiDialog: {
      styleOverrides: {
        paper: ({ theme }) => ({
          borderRadius: 22,
          border: `1px solid ${(theme.vars ?? theme).palette.divider}`,
          boxShadow: "0 24px 64px rgba(0,0,0,.18)",
          backgroundImage: "none",
        }),
      },
    },
    MuiBackdrop: {
      styleOverrides: {
        root: { "&:not(.MuiBackdrop-invisible)": { backgroundColor: "rgba(10,10,12,0.42)", backdropFilter: "blur(6px)" } },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: ({ theme }) => ({ height: 8, borderRadius: 999, backgroundColor: (theme.vars ?? theme).palette.background.subtle }),
        bar: { borderRadius: 999 },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: 14,
          backgroundColor: (theme.vars ?? theme).palette.background.paper,
          transition: theme.transitions.create(["box-shadow", "border-color"], { duration: 160 }),
          "&.Mui-focused": { boxShadow: `0 0 0 4px ${alpha("#2563EB", 0.14)}` },
        }),
        notchedOutline: ({ theme }) => ({ borderColor: (theme.vars ?? theme).palette.divider }),
      },
    },
    MuiToggleButtonGroup: {
      styleOverrides: {
        root: { ...glassBase, borderRadius: 12, padding: 3, gap: 2 },
        grouped: { border: "1px solid transparent !important", borderRadius: "9px !important", margin: 0 },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: ({ theme }) => ({
          textTransform: "none",
          fontWeight: 600,
          borderRadius: 9,
          paddingInline: 12,
          minHeight: 32,
          backgroundColor: "transparent",
          color: (theme.vars ?? theme).palette.text.secondary,
          "&:hover": { backgroundColor: "var(--btn-glass-bg-hover)" },
          "&.Mui-selected, &.Mui-selected:hover": { ...glassAccent, border: "1px solid var(--btn-accent-border) !important" },
        }),
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: 12,
          minHeight: 42,
          "&.Mui-selected": {
            backgroundColor: (theme.vars ?? theme).palette.action.selected,
            color: (theme.vars ?? theme).palette.primary.main,
          },
        }),
      },
    },
    MuiSkeleton: { defaultProps: { animation: "wave" }, styleOverrides: { root: { borderRadius: 12 } } },
    MuiAppBar: { defaultProps: { elevation: 0, color: "transparent" } },
  },
});
