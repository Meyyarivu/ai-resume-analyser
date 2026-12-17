"use client";

import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import LinearProgress from "@mui/material/LinearProgress";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { RadarChart } from "@mui/x-charts/RadarChart";
import { motion } from "framer-motion";
import { AlertTriangle, Briefcase, CheckCircle2, Info, Quote, TrendingUp } from "lucide-react";
import { AnalysisResult } from "@/types/analyzer";
import { Reveal } from "@/components/ui/motion";
import { ScoreRing, scoreTone } from "@/components/ui/score-ring";
import { InsightCard } from "./insight-card";

function grade(score: number) {
  if (score >= 85) return { label: "Strong alignment", description: "The resume aligns well with the provided role details.", icon: CheckCircle2 };
  if (score >= 70) return { label: "Good alignment", description: "A few focused changes may improve the role match.", icon: TrendingUp };
  if (score >= 55) return { label: "Some alignment", description: "Review the missing skills and keywords below.", icon: AlertTriangle };
  return { label: "More tailoring needed", description: "The resume could be tailored more closely to this role.", icon: AlertTriangle };
}

export function ScoreOverview({ data }: { data: AnalysisResult }) {
  const g = grade(data.atsCompatibilityScore);
  const tone = scoreTone(data.atsCompatibilityScore);
  const GradeIcon = g.icon;

  const mini = [
    { label: "Skill match", value: data.skillMatchPercentage, suffix: "%", help: "Share of the skills the job description asks for that are evidenced in your resume." },
    { label: "Experience relevance", value: data.experienceRelevanceScore, suffix: "", help: "How closely past roles, seniority and accomplishments map to this job's responsibilities." },
    { label: "Overall weighted", value: data.overallScore, suffix: "", help: "30% ATS compatibility + 40% skill match + 30% experience relevance." },
  ];

  return (
    <Box id="overview" component="section" aria-label="Score overview" sx={{ display: "grid", gap: 3, gridTemplateColumns: { xs: "1fr", md: "340px 1fr" }, scrollMarginTop: 96 }}>
      <Reveal style={{ height: "100%" }}>
        <Card sx={{ height: "100%", position: "relative", overflow: "hidden" }}>
          <Box
            aria-hidden="true"
            sx={{ position: "absolute", inset: 0, background: (t) => `radial-gradient(80% 60% at 50% 30%, ${(t.vars ?? t).palette.action.selected}, transparent 70%)` }}
          />
          <CardContent sx={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", height: "100%" }}>
            <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", alignSelf: "stretch", justifyContent: "space-between" }}>
              <Typography variant="subtitle2" component="h3" id="ats-score-title">
                Estimated ATS compatibility
              </Typography>
              <Tooltip title="An estimate based on this resume and job description. Employers use different systems and criteria.">
                <Box component="span" tabIndex={0} aria-label="About this estimate" sx={{ display: "inline-flex", color: "text.secondary", borderRadius: 1 }}>
                  <Info size={16} aria-hidden="true" />
                </Box>
              </Tooltip>
            </Stack>
            <Box sx={{ my: 3 }}>
              <ScoreRing value={data.atsCompatibilityScore} size={188} stroke={14} label="out of 100" ariaLabel="Estimated ATS compatibility score" />
            </Box>
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}>
              <Chip color={tone} variant="outlined" icon={<GradeIcon size={14} />} label={g.label} sx={{ fontWeight: 650 }} />
            </motion.div>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5, maxWidth: 260 }}>
              {g.description}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ mt: "auto", pt: 2, maxWidth: 270, opacity: 0.85 }}>
              An estimate, not an employer ATS result.
            </Typography>
          </CardContent>
        </Card>
      </Reveal>

      <Reveal delay={0.06} style={{ height: "100%" }}>
        <Card sx={{ height: "100%" }}>
          <CardContent>
            <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "baseline", gap: 2, flexWrap: "wrap" }}>
              <Typography variant="h6" component="h3">
                Match diagnostics
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap sx={{ maxWidth: "100%" }}>
                Role: <strong>{data.targetRole || "Target position"}</strong>
              </Typography>
            </Stack>
            <Box sx={{ display: "grid", gap: 2, mt: 2.5, gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" } }}>
              {mini.map((m) => (
                <Tooltip key={m.label} title={m.help} placement="top">
                  <Box
                    tabIndex={0}
                    sx={{
                      p: 2,
                      borderRadius: 4,
                      border: 1,
                      borderColor: "divider",
                      bgcolor: "background.subtle",
                      display: "flex",
                      alignItems: "center",
                      gap: 1.5,
                      transition: "transform 220ms var(--ease-emphasized), border-color 200ms",
                      "&:hover, &:focus-visible": { transform: "translateY(-2px)", borderColor: "text.disabled" },
                    }}
                  >
                    <ScoreRing value={m.value} size={64} stroke={7} suffix={m.suffix} ariaLabel={m.label} />
                    <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.3 }}>
                      {m.label}
                    </Typography>
                  </Box>
                </Tooltip>
              ))}
            </Box>
            <Box sx={{ mt: 3, p: 2.5, borderRadius: 4, bgcolor: "background.subtle", display: "flex", gap: 1.5 }}>
              <Box sx={{ color: "primary.main", flexShrink: 0, mt: 0.25 }}>
                <Quote size={18} aria-hidden="true" />
              </Box>
              <Box>
                <Typography variant="subtitle2" component="h4">
                  Executive summary
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, lineHeight: 1.7 }}>
                  {data.resumeSummary}
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Reveal>
    </Box>
  );
}

const SECTION_METRICS = [
  { key: "impactAndMetrics", label: "Impact & metrics", help: "Quantified accomplishments and measurable outcomes." },
  { key: "formattingAndClarity", label: "Formatting & clarity", help: "Structure, readability and parseability of sections." },
  { key: "keywordOptimization", label: "Keyword optimization", help: "Placement and density of role-relevant terms." },
  { key: "brevityAndRelevance", label: "Brevity & seniority", help: "Concision and alignment with the role's seniority." },
] as const;

export function ExperienceAnalysis({ data }: { data: AnalysisResult }) {
  const s = data.sectionScores;
  const radarMetrics = ["ATS", "Skill match", "Experience", "Impact", "Formatting", "Keywords", "Brevity"];
  const radarValues = [
    data.atsCompatibilityScore,
    data.skillMatchPercentage,
    data.experienceRelevanceScore,
    s.impactAndMetrics,
    s.formattingAndClarity,
    s.keywordOptimization,
    s.brevityAndRelevance,
  ];

  return (
    <InsightCard
      id="experience"
      icon={Briefcase}
      title="Experience & section analysis"
      description="How your experience and resume sections score against this role."
    >
      <Box sx={{ display: "grid", gap: 3, gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, alignItems: "center" }}>
        <Box sx={{ height: { xs: 280, sm: 320 } }} role="img" aria-label={`Radar chart of scores: ${radarMetrics.map((m, i) => `${m} ${radarValues[i]}`).join(", ")}`}>
          <RadarChart
            height={320}
            series={[{ label: "This resume", data: radarValues, color: "#3B82F6", fillArea: true }]}
            radar={{ max: 100, metrics: radarMetrics }}
            hideLegend
            margin={{ top: 30, bottom: 30, left: 40, right: 40 }}
          />
        </Box>
        <Stack spacing={2.25}>
          <Box sx={{ p: 2, borderRadius: 4, border: 1, borderColor: "divider" }}>
            <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }}>
              <Typography variant="subtitle2">Experience relevance</Typography>
              <Typography className="tabular-nums" sx={{ fontWeight: 700, fontSize: "1.25rem" }}>
                {data.experienceRelevanceScore}
                <Typography component="span" variant="caption" color="text.secondary">
                  /100
                </Typography>
              </Typography>
            </Stack>
            <Typography variant="caption" color="text.secondary">
              Past roles, seniority, project scale and accomplishments mapped to this job&apos;s responsibilities.
            </Typography>
          </Box>
          {SECTION_METRICS.map((m, i) => {
            const value = s[m.key];
            return (
              <Box key={m.key}>
                <Stack direction="row" sx={{ justifyContent: "space-between", mb: 0.75 }}>
                  <Tooltip title={m.help} placement="top-start">
                    <Typography variant="body2" sx={{ fontWeight: 550, cursor: "help", textDecoration: "underline dotted", textUnderlineOffset: 4, textDecorationColor: "var(--ats-palette-divider)" }} tabIndex={0}>
                      {m.label}
                    </Typography>
                  </Tooltip>
                  <Typography variant="body2" className="tabular-nums" sx={{ fontWeight: 650 }}>
                    {value}%
                  </Typography>
                </Stack>
                <motion.div
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.9, delay: 0.08 * i, ease: [0.16, 1, 0.3, 1] }}
                  style={{ transformOrigin: "left" }}
                >
                  <LinearProgress variant="determinate" value={value} color={scoreTone(value)} aria-label={`${m.label}: ${value} out of 100`} />
                </motion.div>
              </Box>
            );
          })}
        </Stack>
      </Box>
    </InsightCard>
  );
}
