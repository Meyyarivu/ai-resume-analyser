"use client";

import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ButtonBase from "@mui/material/ButtonBase";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { Check, ClipboardCopy, Download, FileText, Printer, X } from "lucide-react";
import { AnalysisResult } from "@/types/analyzer";
import { generateMarkdownReport } from "./report-markdown";

interface ExportModalProps {
  data: AnalysisResult;
  isOpen: boolean;
  onClose: () => void;
}

export function ExportModal({ data, isOpen, onClose }: ExportModalProps) {
  const [copied, setCopied] = useState(false);

  const handleDownload = () => {
    const report = generateMarkdownReport(data);
    const blob = new Blob([report], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ATS-Resume-Audit-${(data.candidateName || "Candidate").replace(/\s+/g, "-")}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyMarkdown = () => {
    void navigator.clipboard
      .writeText(generateMarkdownReport(data))
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => setCopied(false));
  };

  const handlePrint = () => {
    onClose();
    // Let the dialog close before the print snapshot is taken.
    window.setTimeout(() => window.print(), 250);
  };

  const options = [
    { icon: FileText, title: "Download Markdown (.md)", text: "Full text report formatted in clean GitHub markdown", onClick: handleDownload, trailing: <Download size={16} aria-hidden="true" /> },
    {
      icon: copied ? Check : ClipboardCopy,
      title: "Copy to clipboard",
      text: copied ? "Copied to clipboard!" : "Copy the formatted report into your notes",
      onClick: handleCopyMarkdown,
      trailing: null,
    },
    { icon: Printer, title: "Print / Save as PDF", text: "Open the browser print dialog to export a PDF", onClick: handlePrint, trailing: null },
  ];

  return (
    <Dialog open={isOpen} onClose={onClose} maxWidth="sm" fullWidth aria-labelledby="export-dialog-title" aria-describedby="export-dialog-description">
      <DialogTitle id="export-dialog-title" sx={{ pr: 7, fontWeight: 650 }}>
        Export ATS audit report
        <Typography id="export-dialog-description" variant="body2" color="text.secondary">
          Save your complete audit and tailored recommendations.
        </Typography>
        <IconButton aria-label="Close export dialog" onClick={onClose} sx={{ position: "absolute", right: 12, top: 12 }}>
          <X size={18} aria-hidden="true" />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Stack spacing={1.25}>
          {options.map((o) => (
            <ButtonBase
              key={o.title}
              onClick={o.onClick}
              sx={{
                justifyContent: "flex-start",
                textAlign: "left",
                gap: 2,
                p: 2,
                borderRadius: 4,
                bgcolor: "var(--btn-glass-bg)",
                border: "1px solid var(--btn-glass-border)",
                boxShadow: "inset 0 1px 0 var(--btn-glass-highlight)",
                backdropFilter: "blur(14px) saturate(160%)",
                transition: "background-color 160ms, border-color 160ms, transform 200ms",
                "&:hover": { bgcolor: "var(--btn-glass-bg-hover)", borderColor: "var(--btn-glass-border-hover)" },
                "&:active": { transform: "scale(0.99)" },
              }}
            >
              <Box sx={{ width: 40, height: 40, flexShrink: 0, borderRadius: "12px", display: "grid", placeItems: "center", bgcolor: "action.selected", color: "primary.main" }}>
                <o.icon size={18} aria-hidden="true" />
              </Box>
              <Box sx={{ flex: 1 }}>
                <Typography variant="body2" sx={{ fontWeight: 650 }}>
                  {o.title}
                </Typography>
                <Typography variant="caption" color="text.secondary" aria-live="polite">
                  {o.text}
                </Typography>
              </Box>
              <Box sx={{ color: "text.secondary", display: "inline-flex" }}>{o.trailing}</Box>
            </ButtonBase>
          ))}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button variant="text" onClick={onClose}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}
