"use client";

import { useEffect, useState } from "react";
import NextLink from "next/link";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import ListSubheader from "@mui/material/ListSubheader";
import Toolbar from "@mui/material/Toolbar";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { motion } from "framer-motion";
import { ArrowLeft, FilePlus2, Lock, Menu } from "lucide-react";
import { Brand } from "@/components/ui/brand";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { RESULT_SECTIONS } from "./sections";

export const SIDEBAR_WIDTH = 248;

export type WorkspaceView = "input" | "results";

interface AppShellProps {
  view: WorkspaceView;
  hasResults: boolean;
  title: string;
  subtitle?: string;
  modelUsed?: string;
  headerActions?: React.ReactNode;
  onNewAnalysis: () => void;
  onShowResults: () => void;
  children: React.ReactNode;
}

/**
 * Tracks which result section is in view so the sidebar can highlight it.
 * Reads positions on scroll (rAF-throttled) rather than observing elements,
 * so it works regardless of when the animated results view mounts.
 */
function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState<string>(RESULT_SECTIONS[0].id);
  useEffect(() => {
    if (!enabled) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = RESULT_SECTIONS[0].id;
      for (const s of RESULT_SECTIONS) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= 140) current = s.id;
      }
      // At the very bottom, the last section wins even if it is short.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        current = RESULT_SECTIONS[RESULT_SECTIONS.length - 1].id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [enabled]);
  return active;
}

export function AppShell({ view, hasResults, title, subtitle, modelUsed, headerActions, onNewAnalysis, onShowResults, children }: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const activeSection = useActiveSection(view === "results" && hasResults);

  const goToSection = (id: string) => {
    setMobileOpen(false);
    const go = () => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    if (view !== "results") {
      onShowResults();
      window.setTimeout(go, 120);
    } else go();
  };

  const nav = (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%", p: 2 }}>
      <Box component={NextLink} href="/" aria-label="ATS Pulse home" sx={{ textDecoration: "none", px: 1, py: 1, mb: 2, borderRadius: 2 }}>
        <Brand subtitle="AI resume analyzer" />
      </Box>

      <List component="nav" aria-label="Workspace" disablePadding sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
        <NavItem
          icon={<FilePlus2 size={18} />}
          label="New analysis"
          selected={view === "input"}
          onClick={() => {
            setMobileOpen(false);
            onNewAnalysis();
          }}
        />
        <ListSubheader disableSticky sx={{ bgcolor: "transparent", lineHeight: 1, px: 1.5, pt: 2.5, pb: 1, fontSize: 12, fontWeight: 600, color: "text.secondary" }}>
          Results
        </ListSubheader>
        {RESULT_SECTIONS.map((s) => (
          <Tooltip key={s.id} title={hasResults ? "" : "Run an analysis to unlock results"} placement="right" disableHoverListener={hasResults}>
            <span>
              <NavItem
                icon={<s.icon size={18} />}
                label={s.label}
                disabled={!hasResults}
                selected={view === "results" && activeSection === s.id}
                onClick={() => goToSection(s.id)}
              />
            </span>
          </Tooltip>
        ))}
      </List>

      <Box sx={{ flex: 1 }} />
      <Box sx={{ p: 2, borderRadius: 4, bgcolor: "background.subtle", border: 1, borderColor: "divider" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, color: "text.primary" }}>
          <Lock size={14} aria-hidden="true" />
          <Typography variant="caption" sx={{ fontWeight: 650 }}>
            Private session
          </Typography>
        </Box>
        <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 0.5, lineHeight: 1.5 }}>
          Nothing is saved to an account or history.
        </Typography>
        {modelUsed && <Chip size="small" label={modelUsed} variant="outlined" sx={{ mt: 1.25, maxWidth: "100%", fontSize: 11 }} />}
      </Box>
      <ListItemButton component={NextLink} href="/" sx={{ mt: 1.5, color: "text.secondary" }}>
        <ListItemIcon sx={{ minWidth: 32, color: "inherit" }}>
          <ArrowLeft size={16} aria-hidden="true" />
        </ListItemIcon>
        <ListItemText primary="Back to home" slotProps={{ primary: { sx: { fontSize: 14, fontWeight: 550 } } }} />
      </ListItemButton>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      {/* Sidebar: permanent glass panel on desktop, temporary drawer below lg */}
      <Box component="aside" className="no-print" sx={{ width: { lg: SIDEBAR_WIDTH }, flexShrink: { lg: 0 } }}>
        <Box
          className="glass"
          sx={{ display: { xs: "none", lg: "block" }, position: "fixed", top: 12, bottom: 12, left: 12, width: SIDEBAR_WIDTH - 12, borderRadius: "22px", overflowY: "auto", zIndex: 1200 }}
        >
          {nav}
        </Box>
        <Drawer
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          sx={{ display: { xs: "block", lg: "none" } }}
          slotProps={{ paper: { sx: { width: SIDEBAR_WIDTH + 24, borderRadius: "0 22px 22px 0" } } }}
        >
          {nav}
        </Drawer>
      </Box>

      <Box sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <AppBar position="sticky" className="no-print" sx={{ top: 0, px: { xs: 1, sm: 2, lg: 3 }, pt: { xs: 1, lg: 1.5 } }}>
          <Toolbar className="glass" sx={{ minHeight: { xs: 60, md: 64 }, borderRadius: "18px", px: { xs: 1, sm: 2 }, gap: 1 }}>
            <IconButton aria-label="Open navigation" onClick={() => setMobileOpen(true)} sx={{ display: { lg: "none" } }}>
              <Menu size={20} aria-hidden="true" />
            </IconButton>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography component="h1" sx={{ fontWeight: 650, letterSpacing: "-0.02em", fontSize: { xs: "0.95rem", sm: "1.05rem" } }} noWrap>
                {title}
              </Typography>
              {subtitle && (
                <Typography variant="caption" color="text.secondary" noWrap sx={{ display: { xs: "none", sm: "block" } }}>
                  {subtitle}
                </Typography>
              )}
            </Box>
            {headerActions}
            <ThemeToggle />
          </Toolbar>
        </AppBar>
        <Box component="main" id="main-content" sx={{ flex: 1, px: { xs: 2, sm: 3.5, lg: 5 }, py: { xs: 3, md: 4 }, position: "relative" }}>
          <Box sx={{ maxWidth: 1200, mx: "auto" }}>{children}</Box>
        </Box>
      </Box>
    </Box>
  );
}

function NavItem({ icon, label, selected, disabled, onClick }: { icon: React.ReactNode; label: string; selected?: boolean; disabled?: boolean; onClick: () => void }) {
  return (
    <ListItemButton
      selected={selected}
      disabled={disabled}
      onClick={onClick}
      aria-current={selected ? "true" : undefined}
      sx={{ position: "relative", overflow: "hidden", "&.Mui-selected": { bgcolor: "transparent" }, "&.Mui-selected:hover": { bgcolor: "action.hover" } }}
    >
      {selected && (
        <motion.span
          layoutId="sidebar-active"
          transition={{ type: "spring", stiffness: 420, damping: 34 }}
          style={{ position: "absolute", inset: 0, borderRadius: 12 }}
          className="sidebar-active-pill"
        />
      )}
      <ListItemIcon sx={{ minWidth: 32, color: selected ? "primary.main" : "text.secondary", position: "relative" }}>{icon}</ListItemIcon>
      <ListItemText
        primary={label}
        sx={{ position: "relative" }}
        slotProps={{ primary: { sx: { fontSize: 14, fontWeight: selected ? 650 : 550, color: selected ? "primary.main" : "text.primary" } } }}
      />
    </ListItemButton>
  );
}
