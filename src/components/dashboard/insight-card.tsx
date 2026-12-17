"use client";

import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { LucideIcon } from "lucide-react";
import { Reveal } from "@/components/ui/motion";

interface InsightCardProps {
  id?: string;
  icon: LucideIcon;
  tone?: "primary" | "success" | "warning" | "error" | "secondary";
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  delay?: number;
}

/** Consistent section surface for the results dashboard (solid, readable — no glass behind report text). */
export function InsightCard({ id, icon: Icon, tone = "primary", title, description, action, children, delay = 0 }: InsightCardProps) {
  const headingId = id ? `${id}-title` : undefined;
  return (
    <Reveal delay={delay} style={{ height: "100%" }}>
      <Card component="section" id={id} aria-labelledby={headingId} sx={{ height: "100%", scrollMarginTop: 96 }}>
        <CardContent>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ justifyContent: "space-between", alignItems: { sm: "center" }, pb: 2.5, mb: 2.5, borderBottom: 1, borderColor: "divider" }}>
            <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", minWidth: 0 }}>
              <Box
                sx={{
                  width: 38,
                  height: 38,
                  flexShrink: 0,
                  borderRadius: "12px",
                  display: "grid",
                  placeItems: "center",
                  color: `${tone}.main`,
                  bgcolor: "background.subtle",
                  border: 1,
                  borderColor: "divider",
                }}
              >
                <Icon size={18} aria-hidden="true" />
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography id={headingId} variant="h6" component="h3">
                  {title}
                </Typography>
                {description && (
                  <Typography variant="body2" color="text.secondary">
                    {description}
                  </Typography>
                )}
              </Box>
            </Stack>
            {action && <Box sx={{ flexShrink: 0 }}>{action}</Box>}
          </Stack>
          {children}
        </CardContent>
      </Card>
    </Reveal>
  );
}
