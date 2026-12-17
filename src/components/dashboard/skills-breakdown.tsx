"use client";

import { useState } from "react";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Typography from "@mui/material/Typography";
import { BarChart } from "@mui/x-charts/BarChart";
import { motion } from "framer-motion";
import { BarChart3, Check } from "lucide-react";
import { SkillsIdentified } from "@/types/analyzer";
import { InsightCard } from "./insight-card";

const CATEGORIES = [
  { key: "technical", label: "Technical", color: "#3B82F6" },
  { key: "toolsAndFrameworks", label: "Tools & frameworks", color: "#8B5CF6" },
  { key: "soft", label: "Soft skills", color: "#14B8A6" },
] as const;

type CategoryKey = (typeof CATEGORIES)[number]["key"];

export function SkillsBreakdown({ skills, matchedKeywords }: { skills: SkillsIdentified; matchedKeywords: string[] }) {
  const [active, setActive] = useState<CategoryKey>("technical");
  const matched = new Set(matchedKeywords.map((k) => k.toLowerCase()));
  const isMatched = (skill: string) => matched.has(skill.toLowerCase());
  const counts = CATEGORIES.map((c) => skills[c.key].length);
  const total = counts.reduce((a, b) => a + b, 0);
  const list = skills[active];

  return (
    <InsightCard id="skills" icon={BarChart3} tone="secondary" title="Skills analysis" description="Skills extracted from your resume, grouped by category." delay={0.04}>
      <Box sx={{ display: "grid", gap: 3, gridTemplateColumns: { xs: "1fr", md: "280px 1fr" }, alignItems: "start" }}>
        <Box>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
            {total} skills identified
          </Typography>
          <Box role="img" aria-label={CATEGORIES.map((c, i) => `${c.label}: ${counts[i]}`).join(", ")}>
            <BarChart
              height={220}
              layout="horizontal"
              yAxis={[{ scaleType: "band", data: CATEGORIES.map((c) => c.label), width: 110, colorMap: { type: "ordinal", values: CATEGORIES.map((c) => c.label), colors: CATEGORIES.map((c) => c.color) } }]}
              xAxis={[{ tickMinStep: 1 }]}
              series={[{ data: counts, label: "Skills" }]}
              borderRadius={8}
              hideLegend
              margin={{ left: 0, right: 16, top: 10, bottom: 0 }}
              onItemClick={(_, item) => {
                const cat = CATEGORIES[item.dataIndex];
                if (cat) setActive(cat.key);
              }}
            />
          </Box>
        </Box>
        <Box>
          <Tabs value={active} onChange={(_, v: CategoryKey) => setActive(v)} variant="scrollable" allowScrollButtonsMobile aria-label="Skill categories" sx={{ borderBottom: 1, borderColor: "divider", mb: 2 }}>
            {CATEGORIES.map((c, i) => (
              <Tab key={c.key} value={c.key} label={`${c.label} (${counts[i]})`} id={`skills-tab-${c.key}`} aria-controls="skills-panel" />
            ))}
          </Tabs>
          <Box id="skills-panel" role="tabpanel" aria-labelledby={`skills-tab-${active}`}>
            {list.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No skills were returned for this category.
              </Typography>
            ) : (
              <motion.div key={active} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                  {list.map((skill, i) => (
                    <Chip
                      key={`${skill}-${i}`}
                      label={skill}
                      variant="outlined"
                      icon={isMatched(skill) ? <Check size={13} /> : undefined}
                      color={isMatched(skill) ? "success" : "default"}
                      sx={{ maxWidth: "100%" }}
                    />
                  ))}
                </Box>
                {list.some(isMatched) && (
                  <Stack direction="row" spacing={0.75} sx={{ mt: 2, alignItems: "center", color: "text.secondary" }}>
                    <Check size={13} aria-hidden="true" />
                    <Typography variant="caption">Marked skills also appear in the matched job-description keywords.</Typography>
                  </Stack>
                )}
              </motion.div>
            )}
          </Box>
        </Box>
      </Box>
    </InsightCard>
  );
}
