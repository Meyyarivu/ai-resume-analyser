"use client";

import { useRef, useState } from "react";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import LinearProgress from "@mui/material/LinearProgress";
import Stack from "@mui/material/Stack";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Typography from "@mui/material/Typography";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { CheckCircle2, CircleAlert, Lightbulb } from "lucide-react";
import { ScoreRing } from "@/components/ui/score-ring";

/**
 * Interactive product preview for the landing page.
 * Uses the real dashboard building blocks with clearly labelled, illustrative
 * sample values — it is not a user's analysis.
 */
const SAMPLE = {
  ats: 78,
  metrics: [
    { label: "Skill match", value: 72 },
    { label: "Experience relevance", value: 81 },
    { label: "Keyword optimization", value: 64 },
  ],
  matched: ["TypeScript", "React", "Next.js", "PostgreSQL", "CI/CD"],
  missing: [
    { keyword: "Kafka", importance: "high" },
    { keyword: "Terraform", importance: "medium" },
    { keyword: "WebSockets", importance: "low" },
  ],
  suggestions: [
    { category: "Metrics & impact", text: "Quantify the dashboard redesign with load-time and conversion numbers." },
    { category: "Role tailoring", text: "Mirror the posting's 'distributed systems' language in your summary." },
  ],
};

const tabs = ["Overview", "Keywords", "Suggestions"] as const;

export function DashboardPreview() {
  const [tab, setTab] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(py, [0, 1], [5, -5]), { stiffness: 120, damping: 16 });
  const rotateY = useSpring(useTransform(px, [0, 1], [-6, 6]), { stiffness: 120, damping: 16 });

  const onMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || event.pointerType !== "mouse" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    px.set((event.clientX - rect.left) / rect.width);
    py.set((event.clientY - rect.top) / rect.height);
  };

  return (
    <Box sx={{ perspective: 1400, width: "100%" }}>
      <motion.div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={() => {
          px.set(0.5);
          py.set(0.5);
        }}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      >
        <Box
          sx={(theme) => ({
            position: "relative",
            borderRadius: "26px",
            p: { xs: 1, sm: 1.25 },
            background: `linear-gradient(160deg, ${(theme.vars ?? theme).palette.divider}, transparent 60%)`,
            boxShadow: "0 40px 100px -30px rgba(37,99,235,.35), 0 18px 48px rgba(0,0,0,.08)",
          })}
        >
          <Box
            role="region"
            aria-label="Illustrative product preview with sample data"
            sx={{ borderRadius: "20px", bgcolor: "background.paper", border: 1, borderColor: "divider", overflow: "hidden" }}
          >
            {/* Window chrome */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, px: 2, py: 1.25, borderBottom: 1, borderColor: "divider", bgcolor: "background.subtle" }}>
              {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
                <Box key={c} sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: c, opacity: 0.85 }} />
              ))}
              <Typography variant="caption" sx={{ ml: 1, color: "text.secondary", fontWeight: 550 }}>
                Analysis results
              </Typography>
              <Chip label="Sample data" size="small" color="warning" variant="outlined" sx={{ ml: "auto", height: 22, fontSize: 11 }} />
            </Box>

            <Box sx={{ px: { xs: 1.5, sm: 2.5 }, pt: 1 }}>
              <Tabs value={tab} onChange={(_, v: number) => setTab(v)} aria-label="Preview sections" variant="scrollable" allowScrollButtonsMobile>
                {tabs.map((t) => (
                  <Tab key={t} label={t} />
                ))}
              </Tabs>
            </Box>

            <Box sx={{ p: { xs: 2, sm: 3 }, minHeight: { xs: 300, sm: 270 } }}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={tab}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                >
                  {tab === 0 && (
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={3} sx={{ alignItems: "center" }}>
                      <Stack sx={{ alignItems: "center" }} spacing={1}>
                        <ScoreRing value={SAMPLE.ats} size={148} stroke={12} label="Estimate" ariaLabel="Sample estimated ATS compatibility" />
                        <Typography variant="caption" color="text.secondary">
                          Estimated ATS compatibility
                        </Typography>
                      </Stack>
                      <Stack spacing={2} sx={{ flex: 1, width: "100%" }}>
                        {SAMPLE.metrics.map((m, i) => (
                          <Box key={m.label}>
                            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.75 }}>
                              <Typography variant="body2" sx={{ fontWeight: 550 }}>
                                {m.label}
                              </Typography>
                              <Typography variant="body2" className="tabular-nums" sx={{ fontWeight: 650 }}>
                                {m.value}%
                              </Typography>
                            </Box>
                            <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.8, delay: 0.15 * i, ease: [0.16, 1, 0.3, 1] }} style={{ transformOrigin: "left" }}>
                              <LinearProgress variant="determinate" value={m.value} aria-label={`${m.label} sample`} />
                            </motion.div>
                          </Box>
                        ))}
                      </Stack>
                    </Stack>
                  )}
                  {tab === 1 && (
                    <Stack spacing={2.5}>
                      <Box>
                        <Typography variant="overline" color="text.secondary">
                          Matched
                        </Typography>
                        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 1 }}>
                          {SAMPLE.matched.map((k, i) => (
                            <motion.div key={k} initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.04 }}>
                              <Chip size="small" color="success" variant="outlined" icon={<CheckCircle2 size={14} />} label={k} />
                            </motion.div>
                          ))}
                        </Box>
                      </Box>
                      <Box>
                        <Typography variant="overline" color="text.secondary">
                          Missing
                        </Typography>
                        <Stack spacing={1} sx={{ mt: 1 }}>
                          {SAMPLE.missing.map((k) => (
                            <Box key={k.keyword} sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", px: 1.5, py: 1, borderRadius: 3, bgcolor: "background.subtle" }}>
                              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                <CircleAlert size={15} aria-hidden="true" />
                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                  {k.keyword}
                                </Typography>
                              </Box>
                              <Chip size="small" label={`${k.importance} priority`} color={k.importance === "high" ? "error" : k.importance === "medium" ? "warning" : "default"} variant="outlined" />
                            </Box>
                          ))}
                        </Stack>
                      </Box>
                    </Stack>
                  )}
                  {tab === 2 && (
                    <Stack spacing={1.5}>
                      {SAMPLE.suggestions.map((s, i) => (
                        <motion.div key={s.category} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}>
                          <Box sx={{ display: "flex", gap: 1.5, p: 2, borderRadius: 4, border: 1, borderColor: "divider" }}>
                            <Box sx={{ color: "warning.main", mt: 0.25 }}>
                              <Lightbulb size={18} aria-hidden="true" />
                            </Box>
                            <Box>
                              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                                {s.category}
                              </Typography>
                              <Typography variant="body2">{s.text}</Typography>
                            </Box>
                          </Box>
                        </motion.div>
                      ))}
                    </Stack>
                  )}
                </motion.div>
              </AnimatePresence>
            </Box>
          </Box>
        </Box>
      </motion.div>
      <Typography variant="caption" color="text.secondary" sx={{ display: "block", textAlign: "center", mt: 2 }}>
        Illustrative preview with sample values — your results come from your own resume.
      </Typography>
    </Box>
  );
}
