"use client";

import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, CircleHelp, ShieldCheck } from "lucide-react";
import { InsightCard } from "./insight-card";

function InsightList({ items, empty, tone, Icon }: { items: string[]; empty: string; tone: "success" | "warning"; Icon: typeof CheckCircle2 }) {
  if (items.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        {empty}
      </Typography>
    );
  }
  return (
    <Stack component="ul" spacing={1.75} sx={{ listStyle: "none", m: 0, p: 0 }}>
      {items.map((item, i) => (
        <motion.li
          key={i}
          initial={{ opacity: 0, x: -8 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ delay: Math.min(i * 0.05, 0.4), duration: 0.35 }}
          style={{ display: "flex", gap: 12 }}
        >
          <Box sx={{ color: `${tone}.main`, flexShrink: 0, mt: "2px" }}>
            <Icon size={17} aria-hidden="true" />
          </Box>
          <Typography variant="body2" sx={{ lineHeight: 1.65 }}>
            {item}
          </Typography>
        </motion.li>
      ))}
    </Stack>
  );
}

export function StrengthsWeaknesses({ strengths, weaknesses }: { strengths: string[]; weaknesses: string[] }) {
  return (
    <Box id="strengths" sx={{ display: "grid", gap: 3, gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, scrollMarginTop: 96 }}>
      <InsightCard icon={ShieldCheck} tone="success" title="Resume strengths" description="Where your profile resonates with the role.">
        <InsightList items={strengths} empty="No strengths were returned for this analysis." tone="success" Icon={CheckCircle2} />
      </InsightCard>
      <InsightCard icon={AlertTriangle} tone="warning" title="Areas to improve" description="Gaps, vague bullets or under-specified skills." delay={0.06}>
        <InsightList items={weaknesses} empty="No areas for improvement were returned for this analysis." tone="warning" Icon={CircleHelp} />
      </InsightCard>
    </Box>
  );
}
