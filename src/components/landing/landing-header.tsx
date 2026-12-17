"use client";

import { useState } from "react";
import NextLink from "next/link";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import Toolbar from "@mui/material/Toolbar";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ArrowRight, Menu, X } from "lucide-react";
import { Brand } from "@/components/ui/brand";
import { ThemeToggle } from "@/components/ui/theme-toggle";

const links = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#benefits", label: "Benefits" },
  { href: "#faq", label: "FAQ" },
];

export function LandingHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (latest) => setScrolled(latest > 12));

  return (
    <AppBar position="fixed" sx={{ top: { xs: 8, md: 12 }, bgcolor: "transparent", px: { xs: 1.5, md: 3 } }} className="no-print">
      <motion.div
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        style={{ width: "100%", maxWidth: 1200, marginInline: "auto" }}
      >
        <Toolbar
          className={scrolled ? "glass" : undefined}
          sx={{
            minHeight: { xs: 60, md: 64 },
            px: { xs: 1.5, md: 2.5 },
            borderRadius: "18px",
            border: "1px solid transparent",
            transition: "background-color 240ms, box-shadow 240ms, border-color 240ms",
            gap: 1,
          }}
        >
          <Box component={NextLink} href="/" aria-label="ATS Pulse home" sx={{ textDecoration: "none", mr: 2, borderRadius: 2 }}>
            <Brand />
          </Box>
          <Box component="nav" aria-label="Page sections" sx={{ display: { xs: "none", md: "flex" }, gap: 0.5, flex: 1 }}>
            {links.map((link) => (
              <Button key={link.href} href={link.href} variant="text" size="small" sx={{ color: "text.secondary", "&:hover": { color: "text.primary" } }}>
                {link.label}
              </Button>
            ))}
          </Box>
          <Box sx={{ flex: { xs: 1, md: "none" } }} />
          <ThemeToggle />
          <Button
            component={NextLink}
            href="/analyze"
            variant="contained"
            size="small"
            endIcon={<ArrowRight size={15} aria-hidden="true" />}
            sx={{ display: { xs: "none", sm: "inline-flex" }, ml: 0.5 }}
          >
            Analyze my resume
          </Button>
          <IconButton aria-label="Open menu" onClick={() => setOpen(true)} sx={{ display: { xs: "inline-flex", md: "none" } }}>
            <Menu size={20} aria-hidden="true" />
          </IconButton>
        </Toolbar>
      </motion.div>

      <Drawer anchor="right" open={open} onClose={() => setOpen(false)} slotProps={{ paper: { sx: { width: 300, p: 2, borderRadius: "22px 0 0 22px" } } }}>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
          <Brand />
          <IconButton aria-label="Close menu" onClick={() => setOpen(false)}>
            <X size={18} aria-hidden="true" />
          </IconButton>
        </Box>
        <List component="nav" aria-label="Page sections">
          {links.map((link) => (
            <ListItemButton key={link.href} component="a" href={link.href} onClick={() => setOpen(false)}>
              <ListItemText primary={link.label} slotProps={{ primary: { sx: { fontWeight: 550 } } }} />
            </ListItemButton>
          ))}
        </List>
        <Button component={NextLink} href="/analyze" variant="contained" fullWidth sx={{ mt: 2 }} endIcon={<ArrowRight size={15} aria-hidden="true" />}>
          Analyze my resume
        </Button>
      </Drawer>
    </AppBar>
  );
}
