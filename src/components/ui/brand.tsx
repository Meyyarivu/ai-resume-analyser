import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { Activity } from "lucide-react";

export function Brand({ subtitle }: { subtitle?: string }) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
      <Box
        sx={{
          width: 34,
          height: 34,
          borderRadius: "11px",
          display: "grid",
          placeItems: "center",
          color: "#fff",
          background: "linear-gradient(140deg, #3B82F6 0%, #2563EB 45%, #6D28D9 100%)",
          boxShadow: "0 1px 0 rgba(255,255,255,.25) inset, 0 6px 16px -6px rgba(37,99,235,.6)",
        }}
      >
        <Activity size={18} strokeWidth={2.4} aria-hidden="true" />
      </Box>
      <Box sx={{ display: "flex", flexDirection: "column", lineHeight: 1.1 }}>
        <Typography component="span" sx={{ fontWeight: 680, letterSpacing: "-0.03em", fontSize: "0.98rem", color: "text.primary" }}>
          ATS Pulse
        </Typography>
        {subtitle && (
          <Typography component="span" variant="caption" sx={{ color: "text.secondary", display: { xs: "none", sm: "block" }, lineHeight: 1.3 }}>
            {subtitle}
          </Typography>
        )}
      </Box>
    </Box>
  );
}
