"use client";

import { useState } from "react";
import Alert from "@mui/material/Alert";
import AlertTitle from "@mui/material/AlertTitle";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CheckCircle2, Circle, Sparkles } from "lucide-react";
import { AnalysisResult } from "@/types/analyzer";
import { AnalysisDashboard } from "@/components/dashboard/analysis-dashboard";
import { Magnetic } from "@/components/ui/motion";
import { AppShell, type WorkspaceView } from "./app-shell";
import { ApiKeyButton } from "./api-key-dialog";
import { ResumeUpload } from "./resume-upload";
import { JobDescriptionField } from "./job-description-field";
import { AnalysisLoading } from "./analysis-loading";

const viewTransition = { duration: 0.32, ease: [0.16, 1, 0.3, 1] as const };

export function Workspace() {
  const prefersReducedMotion = useReducedMotion();
  const [resumeText, setResumeText] = useState("");
  const [fileName, setFileName] = useState("");
  const [isExtracting, setIsExtracting] = useState(false);
  const [jobDescription, setJobDescription] = useState("");
  const [customApiKey, setCustomApiKey] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [modelUsed, setModelUsed] = useState<string>("");
  const [isDemo, setIsDemo] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hasAttemptedAnalysis, setHasAttemptedAnalysis] = useState(false);
  const [view, setView] = useState<WorkspaceView>("input");

  const updateResumeText = (value: string) => {
    setResumeText(value);
    setErrorMessage(null);
  };
  const updateJobDescription = (value: string) => {
    setJobDescription(value);
    setErrorMessage(null);
  };

  // Same validation, request body and response handling as the original page.
  const handleAnalyze = async () => {
    setHasAttemptedAnalysis(true);
    setErrorMessage(null);

    if (!resumeText || resumeText.trim().length < 50) {
      setErrorMessage("Please upload a resume or paste your resume text (min 50 characters).");
      return;
    }
    if (resumeText.length > 50000) {
      setErrorMessage("Resume text must be 50,000 characters or fewer. Please shorten it and try again.");
      return;
    }

    if (!jobDescription || jobDescription.trim().length < 30) {
      setErrorMessage("Please provide a job description (min 30 characters).");
      return;
    }
    if (jobDescription.length > 30000) {
      setErrorMessage("Job description must be 30,000 characters or fewer. Please shorten it and try again.");
      return;
    }

    setIsLoading(true);
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          resumeText,
          jobDescription,
          userApiKey: customApiKey || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to analyze resume.");
      }

      setAnalysisResult(data.data);
      setModelUsed(data.modelUsed || "Groq LPU");
      setIsDemo(!!data.isDemo);
      setView("results");

      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "An error occurred during analysis.";
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // "Analyze another resume": clear results but keep inputs so they can be tweaked.
  const handleReset = () => {
    setAnalysisResult(null);
    setErrorMessage(null);
    setView("input");
    window.scrollTo({ top: 0 });
  };

  const resumeReady = resumeText.trim().length >= 50 && resumeText.length <= 50000;
  const jdReady = jobDescription.trim().length >= 30 && jobDescription.length <= 30000;
  const showResults = view === "results" && !!analysisResult && !isLoading;

  const title = isLoading ? "Analyzing…" : showResults ? "Analysis results" : "New analysis";
  const subtitle = showResults ? analysisResult?.targetRole || undefined : "Upload a resume and compare it with a role";

  return (
    <AppShell
      view={showResults ? "results" : "input"}
      hasResults={!!analysisResult}
      title={title}
      subtitle={subtitle}
      modelUsed={analysisResult ? modelUsed : undefined}
      headerActions={<ApiKeyButton customApiKey={customApiKey} setCustomApiKey={setCustomApiKey} />}
      onNewAnalysis={() => {
        setView("input");
        window.scrollTo({ top: 0 });
      }}
      onShowResults={() => setView("results")}
    >
      <AnimatePresence mode="wait" initial={false}>
        {isLoading ? (
          <motion.div key="loading" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={viewTransition}>
            <AnalysisLoading />
          </motion.div>
        ) : showResults && analysisResult ? (
          <motion.div key="results" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={viewTransition}>
            <AnalysisDashboard data={analysisResult} onReset={handleReset} modelUsed={modelUsed} isDemo={isDemo} fileName={fileName} />
          </motion.div>
        ) : (
          <motion.div key="input" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={viewTransition}>
            <Box sx={{ mb: { xs: 3, md: 4 } }}>
              <Typography variant="h3" component="h2" sx={{ fontSize: { xs: "1.75rem", md: "2.25rem" } }}>
                Analyze your resume
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 1, maxWidth: 640 }}>
                Add your resume and the job description you are targeting. You will get an estimated ATS compatibility score, keyword gaps and
                concrete suggestions.
              </Typography>
            </Box>

            <AnimatePresence>
              {errorMessage && (
                <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  <Alert
                    severity="error"
                    role="alert"
                    sx={{ mb: 3, borderRadius: 4 }}
                    action={
                      resumeReady && jdReady ? (
                        <Button color="inherit" size="small" onClick={() => void handleAnalyze()}>
                          Retry
                        </Button>
                      ) : undefined
                    }
                  >
                    <AlertTitle sx={{ fontWeight: 650 }}>Analysis could not run</AlertTitle>
                    {errorMessage}
                  </Alert>
                </motion.div>
              )}
            </AnimatePresence>

            <Box sx={{ display: "grid", gap: 3, gridTemplateColumns: { xs: "1fr", lg: "1fr 1fr" } }}>
              <ResumeUpload
                resumeText={resumeText}
                setResumeText={updateResumeText}
                fileName={fileName}
                setFileName={setFileName}
                isExtracting={isExtracting}
                setIsExtracting={setIsExtracting}
                isInvalid={hasAttemptedAnalysis && (resumeText.trim().length < 50 || resumeText.length > 50000)}
              />
              <JobDescriptionField
                jobDescription={jobDescription}
                setJobDescription={updateJobDescription}
                isInvalid={hasAttemptedAnalysis && (jobDescription.trim().length < 30 || jobDescription.length > 30000)}
              />
            </Box>

            <Box
              className="glass"
              sx={{
                position: "sticky",
                bottom: { xs: 12, md: 20 },
                mt: 3,
                zIndex: 5,
                borderRadius: "20px",
                p: { xs: 1.5, sm: 2 },
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                alignItems: { xs: "stretch", sm: "center" },
                gap: 2,
              }}
            >
              <Stack direction="row" spacing={2.5} sx={{ flex: 1, px: 1, flexWrap: "wrap", rowGap: 0.5 }} aria-label="Readiness">
                <ReadyItem ok={resumeReady} label="Resume added" />
                <ReadyItem ok={jdReady} label="Job description added" />
              </Stack>
              <Magnetic strength={0.18}>
                <Button
                  variant="contained"
                  size="large"
                  onClick={() => void handleAnalyze()}
                  disabled={isExtracting || isLoading}
                  startIcon={isExtracting ? <CircularProgress size={16} color="inherit" /> : <Sparkles size={18} aria-hidden="true" />}
                  endIcon={<ArrowRight size={18} aria-hidden="true" />}
                  sx={{ width: { xs: "100%", sm: "auto" }, px: 3.5 }}
                >
                  {isExtracting ? "Reading PDF…" : "Analyze resume"}
                </Button>
              </Magnetic>
            </Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: "block", textAlign: "center", mt: 2 }}>
              Your resume and job description are sent for this analysis and are not saved to an account or history.
            </Typography>
          </motion.div>
        )}
      </AnimatePresence>
    </AppShell>
  );
}

function ReadyItem({ ok, label }: { ok: boolean; label: string }) {
  return (
    <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", color: ok ? "success.main" : "text.secondary" }}>
      <motion.span key={String(ok)} initial={{ scale: 0.6 }} animate={{ scale: 1 }} style={{ display: "inline-flex" }}>
        {ok ? <CheckCircle2 size={16} aria-hidden="true" /> : <Circle size={16} aria-hidden="true" />}
      </motion.span>
      <Typography variant="body2" sx={{ fontWeight: 600, color: ok ? "text.primary" : "text.secondary" }}>
        {label}
        <Box component="span" sx={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
          {ok ? " (done)" : " (pending)"}
        </Box>
      </Typography>
    </Stack>
  );
}
