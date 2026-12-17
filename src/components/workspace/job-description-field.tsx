"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { AnimatePresence, motion } from "framer-motion";
import { Briefcase, Check, Sparkles, Trash2 } from "lucide-react";
import { SAMPLE_JOB_DESCRIPTIONS } from "@/lib/sample-data";

interface JobDescriptionFieldProps {
  jobDescription: string;
  setJobDescription: (val: string) => void;
  isInvalid?: boolean;
}

export function JobDescriptionField({ jobDescription, setJobDescription, isInvalid = false }: JobDescriptionFieldProps) {
  const wordCount = jobDescription.trim().split(/\s+/).filter(Boolean).length;
  const meetsMinimum = jobDescription.trim().length >= 30;

  return (
    <Card component="section" aria-labelledby="job-description-heading" sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <CardContent sx={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", justifyContent: "space-between" }}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
            <Box sx={{ width: 40, height: 40, borderRadius: "12px", display: "grid", placeItems: "center", bgcolor: "action.selected", color: "primary.main" }}>
              <Briefcase size={19} aria-hidden="true" />
            </Box>
            <Box>
              <Typography id="job-description-heading" variant="subtitle1" component="h2" sx={{ fontWeight: 650, lineHeight: 1.3 }}>
                Target job description
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Step 2 · Required for comparison
              </Typography>
            </Box>
          </Stack>
          {jobDescription && (
            <Button size="small" variant="text" onClick={() => setJobDescription("")} startIcon={<Trash2 size={14} aria-hidden="true" />} aria-label="Clear job description">
              Clear
            </Button>
          )}
        </Stack>

        <Box sx={{ mt: 2.5, flex: 1 }}>
          <TextField
            id="job-description"
            label="Paste the role details"
            multiline
            minRows={9}
            maxRows={16}
            fullWidth
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the job description, responsibilities, and qualifications…"
            error={isInvalid}
            helperText={isInvalid ? "Enter at least 30 characters, up to 30,000, to compare the role." : undefined}
            slotProps={{ htmlInput: { maxLength: 30000, "aria-describedby": "job-description-count" } }}
          />
          <Stack id="job-description-count" direction="row" sx={{ mt: 1.25, justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
            <Typography variant="caption" color="text.secondary" className="tabular-nums">
              {wordCount} words · {jobDescription.length.toLocaleString()} / 30,000 characters
            </Typography>
            <AnimatePresence mode="wait" initial={false}>
              {meetsMinimum ? (
                <motion.div key="ok" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                  <Chip size="small" color="success" variant="outlined" icon={<Check size={13} />} label="Ready to compare" />
                </motion.div>
              ) : (
                <motion.span key="min" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <Typography variant="caption" color="text.secondary">
                    At least 30 characters
                  </Typography>
                </motion.span>
              )}
            </AnimatePresence>
          </Stack>
        </Box>

        <Box sx={{ mt: 2.5, pt: 2, borderTop: 1, borderColor: "divider" }}>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
            Try a sample job description
          </Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 1 }}>
            {SAMPLE_JOB_DESCRIPTIONS.map((sample) => (
              <Chip
                key={sample.title}
                icon={<Sparkles size={13} />}
                label={sample.title}
                variant="outlined"
                clickable
                onClick={() => setJobDescription(sample.text)}
                sx={{ maxWidth: "100%" }}
              />
            ))}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
