"use client";

import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { motion } from "framer-motion";
import { Check, CheckCircle2, Copy, PenLine } from "lucide-react";
import { ProfessionalSummaryReview } from "@/types/analyzer";
import { InsightCard } from "./insight-card";

export function SummaryOptimizer({ summaryReview }: { summaryReview: ProfessionalSummaryReview }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    void navigator.clipboard.writeText(summaryReview.improvedVersion).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <InsightCard
      id="summary"
      icon={PenLine}
      tone="secondary"
      title="Professional summary suggestion"
      description="A role-specific draft based on the information in your resume."
      action={
        <Button variant="outlined" size="small" onClick={handleCopy} startIcon={copied ? <Check size={15} /> : <Copy size={15} />} aria-live="polite">
          {copied ? "Copied" : "Copy summary"}
        </Button>
      }
    >
      <Box sx={{ display: "grid", gap: 2.5, gridTemplateColumns: { xs: "1fr", md: "0.85fr 1.15fr" } }}>
        <Box sx={{ p: 2.5, borderRadius: 4, bgcolor: "background.subtle" }}>
          <Typography variant="subtitle2" component="h4">
            Current summary assessment
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1, lineHeight: 1.7 }}>
            {summaryReview.currentAssessment}
          </Typography>
        </Box>
        <Box
          sx={(t) => ({
            position: "relative",
            p: 2.5,
            borderRadius: 4,
            border: 1,
            borderColor: "secondary.main",
            background: `linear-gradient(160deg, ${(t.vars ?? t).palette.action.selected}, transparent 70%)`,
          })}
        >
          <Typography variant="subtitle2" component="h4" color="secondary">
            Suggested rewrite
          </Typography>
          <Typography sx={{ mt: 1, lineHeight: 1.75, fontSize: "0.98rem" }}>&ldquo;{summaryReview.improvedVersion}&rdquo;</Typography>
        </Box>
      </Box>
      {summaryReview.keyChangesMade.length > 0 && (
        <Box sx={{ mt: 3 }}>
          <Typography variant="subtitle2" component="h4">
            Key changes
          </Typography>
          <Stack component="ul" spacing={1} sx={{ listStyle: "none", p: 0, m: 0, mt: 1.25 }}>
            {summaryReview.keyChangesMade.map((change, idx) => (
              <motion.li key={idx} initial={{ opacity: 0, x: -6 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: idx * 0.05 }} style={{ display: "flex", gap: 10 }}>
                <Box sx={{ color: "secondary.main", flexShrink: 0, mt: "2px" }}>
                  <CheckCircle2 size={16} aria-hidden="true" />
                </Box>
                <Typography variant="body2">{change}</Typography>
              </motion.li>
            ))}
          </Stack>
        </Box>
      )}
    </InsightCard>
  );
}
