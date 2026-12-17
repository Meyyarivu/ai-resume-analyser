"use client";

import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import { useColorScheme } from "@mui/material/styles";
import { AnimatePresence, motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  const { mode, systemMode, setMode } = useColorScheme();
  // `mode` is undefined during SSR / before hydration — render a stable placeholder.
  const resolved = mode === "system" ? systemMode : mode;
  const isDark = resolved === "dark";
  const label = !resolved ? "Toggle colour theme" : isDark ? "Switch to light theme" : "Switch to dark theme";

  return (
    <Tooltip title={label}>
      <IconButton aria-label={label} onClick={() => setMode(isDark ? "light" : "dark")} disabled={!resolved}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={isDark ? "moon" : "sun"}
            initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
            animate={{ rotate: 0, opacity: 1, scale: 1 }}
            exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
            transition={{ duration: 0.22 }}
            style={{ display: "inline-flex" }}
          >
            {isDark ? <Moon size={18} aria-hidden="true" /> : <Sun size={18} aria-hidden="true" />}
          </motion.span>
        </AnimatePresence>
      </IconButton>
    </Tooltip>
  );
}
