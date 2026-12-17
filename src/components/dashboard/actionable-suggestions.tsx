"use client";

import { useState } from "react";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, Check, ChevronDown, Copy, Lightbulb } from "lucide-react";
import { ActionableSuggestion } from "@/types/analyzer";
import { InsightCard } from "./insight-card";

const impactColor = { high: "error", medium: "warning", low: "info" } as const;
const impactOrder = { high: 0, medium: 1, low: 2 } as const;

export function ActionableSuggestions({ suggestions }: { suggestions: ActionableSuggestion[] }) {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [expanded, setExpanded] = useState<number | false>(0);
  const [filter, setFilter] = useState<"all" | "high" | "medium" | "low">("all");

  const handleCopy = (text: string, idx: number) => {
    void navigator.clipboard.writeText(text).then(() => {
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1800);
    });
  };

  // Highest-impact first; the original index is kept as a stable id.
  const ordered = suggestions
    .map((s, idx) => ({ ...s, idx }))
    .sort((a, b) => impactOrder[a.impact] - impactOrder[b.impact])
    .filter((s) => filter === "all" || s.impact === filter);

  return (
    <InsightCard
      id="suggestions"
      icon={Lightbulb}
      tone="warning"
      title="Improvement suggestions"
      description="Prioritized, practical changes based on your resume and the target role."
      action={
        <ToggleButtonGroup value={filter} exclusive size="small" onChange={(_, v) => v && setFilter(v)} aria-label="Filter suggestions by impact">
          {(["all", "high", "medium", "low"] as const).map((lvl) => (
            <ToggleButton key={lvl} value={lvl} sx={{ textTransform: "capitalize" }}>
              {lvl}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      }
    >
      {suggestions.length === 0 && (
        <Typography variant="body2" color="text.secondary">
          No improvement suggestions were returned for this analysis.
        </Typography>
      )}
      {suggestions.length > 0 && ordered.length === 0 && (
        <Typography variant="body2" color="text.secondary" sx={{ py: 2, textAlign: "center" }}>
          No suggestions with this impact level.
        </Typography>
      )}
      <AnimatePresence initial={false}>
        {ordered.map((item, i) => (
          <motion.div key={item.idx} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22, delay: Math.min(i * 0.03, 0.2) }}>
            <Accordion expanded={expanded === item.idx} onChange={(_, open) => setExpanded(open ? item.idx : false)}>
              <AccordionSummary expandIcon={<ChevronDown size={18} aria-hidden="true" />} aria-controls={`sugg-${item.idx}-content`} id={`sugg-${item.idx}-header`}>
                <Box
                  className="tabular-nums"
                  sx={{ width: 28, height: 28, borderRadius: "9px", flexShrink: 0, display: "grid", placeItems: "center", fontSize: 12, fontWeight: 700, bgcolor: "background.subtle", border: 1, borderColor: "divider" }}
                >
                  {String(i + 1).padStart(2, "0")}
                </Box>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                    {item.category}
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, display: "-webkit-box", WebkitLineClamp: expanded === item.idx ? "unset" : 1, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                    {item.suggestion}
                  </Typography>
                </Box>
                <Chip size="small" variant="outlined" color={impactColor[item.impact]} label={`${item.impact} impact`} sx={{ textTransform: "capitalize", flexShrink: 0, display: { xs: "none", sm: "inline-flex" } }} />
              </AccordionSummary>
              <AccordionDetails id={`sugg-${item.idx}-content`}>
                <Chip size="small" variant="outlined" color={impactColor[item.impact]} label={`${item.impact} impact`} sx={{ textTransform: "capitalize", mb: 1.5, display: { xs: "inline-flex", sm: "none" } }} />
                {item.exampleBeforeAfter ? (
                  <Stack spacing={1}>
                    <Box sx={{ p: 2, borderRadius: 3, bgcolor: "background.subtle", border: 1, borderColor: "divider" }}>
                      <Typography variant="caption" sx={{ fontWeight: 700, color: "error.main" }}>
                        Original
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, textDecoration: "line-through", textDecorationColor: "var(--ats-palette-error-light)" }}>
                        {item.exampleBeforeAfter.before}
                      </Typography>
                    </Box>
                    <Box sx={{ display: "flex", justifyContent: "center", color: "text.secondary" }} aria-hidden="true">
                      <ArrowDown size={16} />
                    </Box>
                    <Box sx={{ p: 2, borderRadius: 3, border: 1, borderColor: "success.main", display: "flex", gap: 1.5, alignItems: "flex-start" }}>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="caption" sx={{ fontWeight: 700, color: "success.main" }}>
                          Optimized
                        </Typography>
                        <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 500 }}>
                          {item.exampleBeforeAfter.after}
                        </Typography>
                      </Box>
                      <Tooltip title={copiedIdx === item.idx ? "Copied" : "Copy optimized bullet"}>
                        <IconButton size="small" onClick={() => handleCopy(item.exampleBeforeAfter!.after, item.idx)} aria-label={copiedIdx === item.idx ? "Optimized bullet copied" : "Copy optimized bullet"}>
                          {copiedIdx === item.idx ? (
                            <Box component="span" sx={{ display: "inline-flex", color: "success.main" }}>
                              <Check size={16} />
                            </Box>
                          ) : (
                            <Copy size={16} />
                          )}
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Stack>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    No before/after example was provided for this suggestion.
                  </Typography>
                )}
              </AccordionDetails>
            </Accordion>
          </motion.div>
        ))}
      </AnimatePresence>
    </InsightCard>
  );
}
