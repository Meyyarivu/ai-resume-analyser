"use client";

import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import LinearProgress from "@mui/material/LinearProgress";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

/** Skeleton shaped like the results dashboard, with an honest (indeterminate) status. */
export function AnalysisLoading() {
  return (
    <Box aria-busy="true" aria-labelledby="analysis-loading-title">
      <Card sx={{ mb: 3, overflow: "hidden" }}>
        <LinearProgress aria-label="Analysis in progress" sx={{ borderRadius: 0, height: 3 }} />
        <CardContent>
          <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
            <motion.div animate={{ rotate: [0, 12, -12, 0], scale: [1, 1.08, 1] }} transition={{ duration: 2.4, repeat: Infinity }}>
              <Box sx={{ width: 44, height: 44, borderRadius: "14px", display: "grid", placeItems: "center", bgcolor: "action.selected", color: "primary.main" }}>
                <Sparkles size={20} aria-hidden="true" />
              </Box>
            </motion.div>
            <Box role="status" aria-live="polite">
              <Typography id="analysis-loading-title" variant="subtitle1" component="h2" sx={{ fontWeight: 650 }}>
                Reviewing your resume
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Comparing your resume with the job description and preparing your feedback.
              </Typography>
            </Box>
          </Stack>
        </CardContent>
      </Card>

      <Box sx={{ display: "grid", gap: 3, gridTemplateColumns: { xs: "1fr", md: "340px 1fr" } }}>
        <Card>
          <CardContent sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
            <Skeleton variant="text" width="60%" />
            <Skeleton variant="circular" width={180} height={180} />
            <Skeleton variant="rounded" width={140} height={28} sx={{ borderRadius: 99 }} />
            <Skeleton variant="text" width="80%" />
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Skeleton variant="text" width="40%" height={28} />
            <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 2, mt: 2 }}>
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} variant="rounded" height={84} />
              ))}
            </Box>
            <Stack spacing={2} sx={{ mt: 3 }}>
              {[0, 1, 2, 3].map((i) => (
                <Box key={i}>
                  <Skeleton variant="text" width={`${50 + i * 8}%`} />
                  <Skeleton variant="rounded" height={8} sx={{ borderRadius: 99 }} />
                </Box>
              ))}
            </Stack>
          </CardContent>
        </Card>
      </Box>
      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Skeleton variant="text" width="30%" height={28} />
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 2 }}>
            {Array.from({ length: 9 }).map((_, i) => (
              <Skeleton key={i} variant="rounded" width={70 + ((i * 23) % 50)} height={28} sx={{ borderRadius: 99 }} />
            ))}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
