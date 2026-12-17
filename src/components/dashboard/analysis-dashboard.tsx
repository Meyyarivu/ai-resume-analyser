"use client";

import { useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { motion } from "framer-motion";
import { Briefcase, Calendar, Cpu, Download, FileText, RotateCcw } from "lucide-react";
import { AnalysisResult } from "@/types/analyzer";
import { Magnetic } from "@/components/ui/motion";
import { ExperienceAnalysis, ScoreOverview } from "./score-overview";
import { KeywordGapAnalysis } from "./keyword-gap-analysis";
import { ActionableSuggestions } from "./actionable-suggestions";
import { SummaryOptimizer } from "./summary-optimizer";
import { StrengthsWeaknesses } from "./strengths-weaknesses";
import { SkillsBreakdown } from "./skills-breakdown";
import { ExportModal } from "./export-modal";

interface AnalysisDashboardProps {
  data: AnalysisResult;
  onReset: () => void;
  modelUsed?: string;
  isDemo?: boolean;
  fileName?: string;
}

export function AnalysisDashboard({ data, onReset, modelUsed, isDemo, fileName }: AnalysisDashboardProps) {
  const [showExportModal, setShowExportModal] = useState(false);

  return (
    <Box>
      {/* Header */}
      <Stack direction={{ xs: "column", md: "row" }} spacing={2.5} sx={{ justifyContent: "space-between", alignItems: { md: "flex-end" }, mb: { xs: 3, md: 4 } }}>
        <Box sx={{ minWidth: 0 }}>
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <Stack direction="row" spacing={1.25} sx={{ alignItems: "center", flexWrap: "wrap", rowGap: 1 }}>
              <Typography variant="h3" component="h2" sx={{ fontSize: { xs: "1.75rem", md: "2.25rem" } }}>
                {data.candidateName ? `${data.candidateName}’s analysis` : "Analysis results"}
              </Typography>
              {isDemo && <Chip size="small" color="warning" variant="outlined" label="Sample analysis" />}
            </Stack>
          </motion.div>
          <Stack direction="row" sx={{ mt: 1.5, flexWrap: "wrap", gap: 1 }}>
            {fileName && <Chip size="small" variant="outlined" icon={<FileText size={13} />} label={fileName} sx={{ maxWidth: { xs: "100%", sm: 320 } }} />}
            <Chip size="small" variant="outlined" icon={<Briefcase size={13} />} label={data.targetRole || "Specified position"} sx={{ maxWidth: { xs: "100%", sm: 320 } }} />
            <Chip size="small" variant="outlined" icon={<Calendar size={13} />} label={new Date(data.analyzedAt).toLocaleDateString("en-US", { timeZone: "UTC" })} />
          </Stack>
        </Box>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25} className="no-print">
          <Button variant="outlined" onClick={onReset} startIcon={<RotateCcw size={15} aria-hidden="true" />}>
            Analyze another resume
          </Button>
          <Magnetic strength={0.15}>
            <Button id="export-report-trigger" variant="contained" onClick={() => setShowExportModal(true)} startIcon={<Download size={15} aria-hidden="true" />} sx={{ width: { xs: "100%", sm: "auto" } }}>
              Export report
            </Button>
          </Magnetic>
        </Stack>
      </Stack>

      <Stack spacing={3}>
        <ScoreOverview data={data} />
        <ExperienceAnalysis data={data} />
        <KeywordGapAnalysis matchedKeywords={data.matchedKeywords} missingKeywords={data.missingKeywords} />
        <SkillsBreakdown skills={data.skillsIdentified} matchedKeywords={data.matchedKeywords} />
        <StrengthsWeaknesses strengths={data.strengths} weaknesses={data.weaknesses} />
        <ActionableSuggestions suggestions={data.actionableSuggestions} />
        <SummaryOptimizer summaryReview={data.professionalSummaryReview} />

        <Alert severity="info" variant="outlined" sx={{ borderRadius: 4, bgcolor: "background.paper" }} icon={false}>
          <Typography variant="body2" color="text.secondary">
            <strong>Disclaimer:</strong> The ATS compatibility score and recommendations are algorithmic estimates designed for career coaching and
            self-optimization. Corporate applicant tracking systems (e.g. Workday, Greenhouse, Taleo) employ varied filtering rules. This platform does not
            guarantee interview offers or hiring decisions.
          </Typography>
          {modelUsed && (
            <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", mt: 1, color: "text.secondary" }}>
              <Cpu size={13} aria-hidden="true" />
              <Typography variant="caption">Inference engine: {modelUsed}</Typography>
            </Stack>
          )}
        </Alert>
      </Stack>

      <ExportModal data={data} isOpen={showExportModal} onClose={() => setShowExportModal(false)} />
    </Box>
  );
}
