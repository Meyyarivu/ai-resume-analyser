"use client";

import { useState } from "react";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import InputAdornment from "@mui/material/InputAdornment";
import Stack from "@mui/material/Stack";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import TextField from "@mui/material/TextField";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, CircleAlert, ScanSearch, Search } from "lucide-react";
import { MissingKeyword } from "@/types/analyzer";
import { InsightCard } from "./insight-card";

const importanceColor = { high: "error", medium: "warning", low: "default" } as const;

interface KeywordGapAnalysisProps {
  matchedKeywords: string[];
  missingKeywords: MissingKeyword[];
}

export function KeywordGapAnalysis({ matchedKeywords, missingKeywords }: KeywordGapAnalysisProps) {
  const [tab, setTab] = useState<"missing" | "matched">(missingKeywords.length ? "missing" : "matched");
  const [filter, setFilter] = useState<"all" | "high" | "medium" | "low">("all");
  const [search, setSearch] = useState("");

  const total = matchedKeywords.length + missingKeywords.length;
  const coverage = total ? Math.round((matchedKeywords.length / total) * 100) : 0;
  const filteredMissing = missingKeywords.map((item, id) => ({ ...item, id })).filter((item) => {
    const q = search.toLowerCase();
    return (filter === "all" || item.importance === filter) && (item.keyword.toLowerCase().includes(q) || item.context.toLowerCase().includes(q));
  });
  const counts = { high: 0, medium: 0, low: 0 };
  missingKeywords.forEach((k) => counts[k.importance]++);

  return (
    <InsightCard
      id="keywords"
      icon={ScanSearch}
      title="Keyword gap analysis"
      description="Keywords from the job description that your resume covers — and the ones it misses."
      action={
        <Stack direction="row" spacing={1}>
          <Chip size="small" color="success" variant="outlined" icon={<CheckCircle2 size={13} />} label={`${matchedKeywords.length} matched`} />
          <Chip size="small" color="warning" variant="outlined" icon={<CircleAlert size={13} />} label={`${missingKeywords.length} gaps`} />
        </Stack>
      }
    >
      {total > 0 && (
        <Box sx={{ mb: 3 }}>
          <Stack direction="row" sx={{ justifyContent: "space-between", mb: 1 }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              Keyword coverage
            </Typography>
            <Typography variant="body2" className="tabular-nums" sx={{ fontWeight: 650 }}>
              {coverage}%{" "}
              <Typography component="span" variant="caption" color="text.secondary">
                of {total} identified keywords
              </Typography>
            </Typography>
          </Stack>
          {/* Stacked bar: matched vs missing by priority */}
          <Box sx={{ display: "flex", height: 10, borderRadius: 99, overflow: "hidden", bgcolor: "background.subtle", gap: "2px" }} role="img" aria-label={`${matchedKeywords.length} matched, ${counts.high} high, ${counts.medium} medium and ${counts.low} low priority gaps`}>
            {[
              { n: matchedKeywords.length, c: "success.main", label: "Matched" },
              { n: counts.high, c: "error.main", label: "High-priority gaps" },
              { n: counts.medium, c: "warning.main", label: "Medium-priority gaps" },
              { n: counts.low, c: "text.disabled", label: "Low-priority gaps" },
            ]
              .filter((seg) => seg.n > 0)
              .map((seg, i) => (
                <Tooltip key={seg.label} title={`${seg.label}: ${seg.n}`}>
                  <Box
                    component={motion.div}
                    initial={{ flexGrow: 0 }}
                    whileInView={{ flexGrow: seg.n }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.9, delay: 0.1 * i, ease: [0.16, 1, 0.3, 1] }}
                    sx={{ bgcolor: seg.c, flexBasis: 0, minWidth: 4 }}
                  />
                </Tooltip>
              ))}
          </Box>
        </Box>
      )}

      <Tabs value={tab} onChange={(_, v: "missing" | "matched") => setTab(v)} aria-label="Keyword lists" sx={{ mb: 2.5, borderBottom: 1, borderColor: "divider" }}>
        <Tab value="missing" label={`Missing (${missingKeywords.length})`} id="kw-tab-missing" aria-controls="kw-panel" />
        <Tab value="matched" label={`Matched (${matchedKeywords.length})`} id="kw-tab-matched" aria-controls="kw-panel" />
      </Tabs>

      <Box id="kw-panel" role="tabpanel" aria-labelledby={`kw-tab-${tab}`}>
        {tab === "matched" ? (
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
            {matchedKeywords.length === 0 && (
              <Typography variant="body2" color="text.secondary">
                No direct keyword matches detected.
              </Typography>
            )}
            {matchedKeywords.map((kw, i) => (
              <motion.div key={`${kw}-${i}`} initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: Math.min(i * 0.025, 0.5) }}>
                <Chip color="success" variant="outlined" icon={<CheckCircle2 size={14} />} label={kw} sx={{ maxWidth: "100%" }} />
              </motion.div>
            ))}
          </Box>
        ) : (
          <>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mb: 2.5, justifyContent: "space-between" }}>
              <TextField
                size="small"
                placeholder="Search gap keywords…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                slotProps={{
                  htmlInput: { "aria-label": "Search missing keywords and their context" },
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search size={15} aria-hidden="true" />
                      </InputAdornment>
                    ),
                  },
                }}
                sx={{ width: { xs: "100%", sm: 260 } }}
              />
              <ToggleButtonGroup value={filter} exclusive size="small" onChange={(_, v) => v && setFilter(v)} aria-label="Filter keywords by priority">
                {(["all", "high", "medium", "low"] as const).map((lvl) => (
                  <ToggleButton key={lvl} value={lvl} sx={{ textTransform: "capitalize" }}>
                    {lvl}
                    {lvl !== "all" && (
                      <Box component="span" className="tabular-nums" sx={{ ml: 0.75, opacity: 0.6 }}>
                        {counts[lvl]}
                      </Box>
                    )}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            </Stack>
            <Box sx={{ display: "grid", gap: 1.5, gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" } }}>
              <AnimatePresence initial={false} mode="popLayout">
                {filteredMissing.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Box
                      sx={{
                        height: "100%",
                        p: 2,
                        borderRadius: 4,
                        border: 1,
                        borderColor: "divider",
                        bgcolor: "background.subtle",
                        transition: "border-color 200ms, transform 220ms var(--ease-emphasized)",
                        "&:hover": { borderColor: "text.disabled", transform: "translateY(-2px)" },
                      }}
                    >
                      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "flex-start", gap: 1 }}>
                        <Typography sx={{ fontWeight: 650, wordBreak: "break-word" }}>{item.keyword}</Typography>
                        <Chip size="small" variant="outlined" color={importanceColor[item.importance]} label={`${item.importance} priority`} sx={{ textTransform: "capitalize", flexShrink: 0 }} />
                      </Stack>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        {item.context}
                      </Typography>
                    </Box>
                  </motion.div>
                ))}
              </AnimatePresence>
            </Box>
            {filteredMissing.length === 0 && (
              <Typography variant="body2" color="text.secondary" sx={{ textAlign: "center", py: 3 }}>
                {missingKeywords.length === 0 ? "No missing keywords were returned for this analysis." : "No keywords match your current filter."}
              </Typography>
            )}
          </>
        )}
      </Box>
    </InsightCard>
  );
}
