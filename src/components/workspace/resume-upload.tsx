"use client";

import { useEffect, useRef, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import LinearProgress from "@mui/material/LinearProgress";
import Stack from "@mui/material/Stack";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, CloudUpload, Eye, FileText, Sparkles, Trash2, X } from "lucide-react";
import { formatFileSize } from "@/lib/utils";
import { SAMPLE_RESUMES } from "@/lib/sample-data";

// Mirrors MAX_PDF_SIZE_BYTES in src/lib/pdf.ts (enforced again on the server).
const MAX_FILE_BYTES = 5 * 1024 * 1024;

type Stage = "idle" | "uploading" | "extracting" | "ready";
type DragState = "none" | "accept" | "reject";

interface ExtractResponse {
  success: boolean;
  error?: string;
  text?: string;
  pageCount?: number;
  wordCount?: number;
  fileSize?: number;
}

/**
 * Posts the PDF to the existing /api/extract-pdf route. XHR (instead of fetch)
 * is used only so we can report real upload progress; the request and
 * response contract are unchanged.
 */
function uploadPdf(file: File, onProgress: (pct: number) => void, onUploaded: () => void): Promise<{ ok: boolean; data: ExtractResponse }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/extract-pdf");
    xhr.responseType = "json";
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };
    xhr.upload.onload = onUploaded;
    xhr.onload = () => {
      const data = (xhr.response ?? {}) as ExtractResponse;
      resolve({ ok: xhr.status >= 200 && xhr.status < 300, data });
    };
    xhr.onerror = () => reject(new Error("Network error while uploading the PDF. Please check your connection and try again."));
    const formData = new FormData();
    formData.append("file", file);
    xhr.send(formData);
  });
}

interface ResumeUploadProps {
  resumeText: string;
  setResumeText: (text: string) => void;
  fileName: string;
  setFileName: (name: string) => void;
  isExtracting: boolean;
  setIsExtracting: (val: boolean) => void;
  isInvalid?: boolean;
}

export function ResumeUpload({ resumeText, setResumeText, fileName, setFileName, isExtracting, setIsExtracting, isInvalid = false }: ResumeUploadProps) {
  const [tab, setTab] = useState<"upload" | "paste">("upload");
  const [stage, setStage] = useState<Stage>(resumeText ? "ready" : "idle");
  const [progress, setProgress] = useState(0);
  const [drag, setDrag] = useState<DragState>("none");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fileMeta, setFileMeta] = useState<{ size?: number; pages?: number; words?: number; isSample?: boolean } | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewTab, setPreviewTab] = useState<"pdf" | "text">("pdf");
  const inputRef = useRef<HTMLInputElement>(null);

  // Release the preview object URL when it changes or on unmount.
  useEffect(() => () => {
    if (pdfUrl) URL.revokeObjectURL(pdfUrl);
  }, [pdfUrl]);

  const validate = (file: File): string | null => {
    if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") return "Please choose a PDF document (.pdf).";
    if (file.size > MAX_FILE_BYTES) return "This file is larger than 5 MB. Please choose a smaller PDF.";
    return null;
  };

  const handleFile = async (file: File) => {
    setErrorMessage(null);
    const problem = validate(file);
    if (problem) {
      setErrorMessage(problem);
      return;
    }
    setIsExtracting(true);
    setStage("uploading");
    setProgress(0);
    setFileName(file.name);
    setFileMeta({ size: file.size });
    setPdfUrl(URL.createObjectURL(file));
    try {
      const { ok, data } = await uploadPdf(file, setProgress, () => setStage("extracting"));
      if (!ok || !data.success || !data.text) throw new Error(data.error || "Could not extract text from this PDF.");
      setResumeText(data.text);
      setFileMeta({ size: data.fileSize || file.size, pages: data.pageCount, words: data.wordCount });
      setStage("ready");
    } catch (error: unknown) {
      setErrorMessage(error instanceof Error ? error.message : "Could not read this PDF. Please try another file.");
      setResumeText("");
      setFileName("");
      setFileMeta(null);
      setPdfUrl(null);
      setStage("idle");
    } finally {
      setIsExtracting(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleSample = (index: number) => {
    const sample = SAMPLE_RESUMES[index];
    setFileName(`${sample.title} — sample`);
    setResumeText(sample.text);
    setFileMeta({ words: sample.text.split(/\s+/).length, isSample: true });
    setPdfUrl(null);
    setErrorMessage(null);
    setStage("ready");
    setTab("upload");
  };

  const handleClear = () => {
    setResumeText("");
    setFileName("");
    setFileMeta(null);
    setPdfUrl(null);
    setErrorMessage(null);
    setStage("idle");
    if (inputRef.current) inputRef.current.value = "";
  };

  const onDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    const item = event.dataTransfer.items?.[0];
    // Browsers expose the MIME type (not the name) during drag; fall back to "accept" when unknown.
    const looksValid = !item || !item.type || item.type === "application/pdf";
    setDrag(looksValid ? "accept" : "reject");
  };

  const openPicker = () => inputRef.current?.click();
  const showReady = stage === "ready" && !!resumeText;
  const dropColor = drag === "reject" ? "error.main" : drag === "accept" ? "primary.main" : isInvalid ? "error.main" : "divider";

  return (
    <Card component="section" aria-labelledby="resume-heading" sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <CardContent sx={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", rowGap: 1.5 }}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
            <Box sx={{ width: 40, height: 40, borderRadius: "12px", display: "grid", placeItems: "center", bgcolor: "action.selected", color: "primary.main" }}>
              <FileText size={19} aria-hidden="true" />
            </Box>
            <Box>
              <Typography id="resume-heading" variant="subtitle1" component="h2" sx={{ fontWeight: 650, lineHeight: 1.3 }}>
                Your resume
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Step 1 · PDF or plain text
              </Typography>
            </Box>
          </Stack>
          <Tabs value={tab} onChange={(_, v: "upload" | "paste") => setTab(v)} aria-label="Resume input method">
            <Tab value="upload" label="Upload PDF" id="resume-tab-upload" aria-controls="resume-panel" />
            <Tab value="paste" label="Paste text" id="resume-tab-paste" aria-controls="resume-panel" />
          </Tabs>
        </Stack>

        <Box id="resume-panel" role="tabpanel" aria-labelledby={`resume-tab-${tab}`} sx={{ mt: 2.5, flex: 1 }}>
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,application/pdf"
            hidden
            aria-label="Choose resume PDF"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleFile(file);
            }}
          />
          <AnimatePresence mode="wait" initial={false}>
            {tab === "upload" && (stage === "uploading" || stage === "extracting") && (
              <motion.div key="progress" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                <Box role="status" aria-live="polite" sx={{ minHeight: 240, borderRadius: 5, border: 1, borderColor: "divider", bgcolor: "background.subtle", p: 3, display: "flex", flexDirection: "column", justifyContent: "center", gap: 2 }}>
                  <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                    <Box sx={{ position: "relative", width: 44, height: 44, display: "grid", placeItems: "center", borderRadius: "12px", bgcolor: "background.paper", border: 1, borderColor: "divider", color: "primary.main" }}>
                      <FileText size={20} aria-hidden="true" />
                      <Box aria-hidden="true" sx={{ position: "absolute", inset: -2, borderRadius: "14px", border: 2, borderColor: "primary.main", animation: "ats-pulse-ring 1.4s ease-out infinite" }} />
                    </Box>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>
                        {fileName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {fileMeta?.size ? formatFileSize(fileMeta.size) : ""}
                      </Typography>
                    </Box>
                  </Stack>
                  <Box>
                    <Stack direction="row" sx={{ justifyContent: "space-between", mb: 0.75 }}>
                      <Typography variant="caption" sx={{ fontWeight: 600 }}>
                        {stage === "uploading" ? "Uploading" : "Extracting text securely on the server"}
                      </Typography>
                      {stage === "uploading" && (
                        <Typography variant="caption" className="tabular-nums" color="text.secondary">
                          {progress}%
                        </Typography>
                      )}
                    </Stack>
                    <LinearProgress
                      variant={stage === "uploading" ? "determinate" : "indeterminate"}
                      value={progress}
                      aria-label={stage === "uploading" ? "Upload progress" : "Extracting text"}
                    />
                  </Box>
                </Box>
              </motion.div>
            )}

            {tab === "upload" && stage === "idle" && (
              <motion.div key="dropzone" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }}>
                <Box
                  onDragOver={onDragOver}
                  onDragLeave={() => setDrag("none")}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDrag("none");
                    const file = e.dataTransfer.files?.[0];
                    if (file) void handleFile(file);
                  }}
                  onClick={openPicker}
                  sx={{
                    position: "relative",
                    minHeight: 240,
                    borderRadius: 5,
                    p: 3,
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    textAlign: "center",
                    bgcolor: drag === "accept" ? "action.selected" : drag === "reject" ? "action.hover" : "background.subtle",
                    transition: "background-color 200ms, transform 220ms var(--ease-emphasized)",
                    transform: drag !== "none" ? "scale(1.01)" : "none",
                    "&:hover .drop-icon": { transform: "translateY(-3px)" },
                  }}
                >
                  {/* Animated dashed border */}
                  <Box component="svg" aria-hidden="true" sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", overflow: "visible", color: dropColor }}>
                    <rect
                      x="1"
                      y="1"
                      rx="20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={drag !== "none" ? 2 : 1.5}
                      strokeDasharray="8 7"
                      style={{ width: "calc(100% - 2px)", height: "calc(100% - 2px)", animation: drag !== "none" ? "ats-dash 0.9s linear infinite" : undefined }}
                    />
                  </Box>
                  <motion.div animate={drag === "accept" ? { y: [0, -6, 0] } : { y: 0 }} transition={drag === "accept" ? { repeat: Infinity, duration: 1.1 } : {}}>
                    <Box
                      className="drop-icon"
                      sx={{ width: 56, height: 56, borderRadius: "16px", display: "grid", placeItems: "center", bgcolor: "background.paper", border: 1, borderColor: "divider", color: drag === "reject" ? "error.main" : "primary.main", boxShadow: "0 8px 24px rgba(0,0,0,.06)", transition: "transform 220ms" }}
                    >
                      <CloudUpload size={24} aria-hidden="true" />
                    </Box>
                  </motion.div>
                  <Typography sx={{ mt: 2, fontWeight: 650 }}>
                    {drag === "reject" ? "Only PDF files are supported" : drag === "accept" ? "Release to upload" : "Drag & drop your PDF here"}
                  </Typography>
                  <Typography id="resume-upload-hint" variant="caption" color="text.secondary">
                    Text-based PDF · Up to 5 MB
                  </Typography>
                  <Button
                    variant="outlined"
                    size="small"
                    sx={{ mt: 2 }}
                    aria-describedby="resume-upload-hint"
                    onClick={(e) => {
                      e.stopPropagation();
                      openPicker();
                    }}
                  >
                    Choose PDF
                  </Button>
                </Box>
              </motion.div>
            )}

            {tab === "upload" && showReady && (
              <motion.div key="ready" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <Box sx={{ borderRadius: 5, border: 1, borderColor: "success.main", bgcolor: "background.subtle", p: 2.5 }}>
                  <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                    <motion.div initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 380, damping: 18 }}>
                      <Box sx={{ width: 44, height: 44, borderRadius: "12px", display: "grid", placeItems: "center", bgcolor: "background.paper", color: "success.main", border: 1, borderColor: "divider" }}>
                        <CheckCircle2 size={22} aria-hidden="true" />
                      </Box>
                    </motion.div>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 650 }} noWrap title={fileName}>
                        {fileName || "Resume ready"}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" className="tabular-nums">
                        {fileMeta?.size ? formatFileSize(fileMeta.size) : fileMeta?.isSample ? "Sample resume" : "Resume text"}
                        {fileMeta?.words ? ` · ${fileMeta.words} words` : ""}
                        {fileMeta?.pages ? ` · ${fileMeta.pages} ${fileMeta.pages === 1 ? "page" : "pages"}` : ""}
                      </Typography>
                    </Box>
                    <Tooltip title="Preview">
                      <IconButton
                        aria-label="Preview resume"
                        onClick={() => {
                          setPreviewTab(pdfUrl ? "pdf" : "text");
                          setPreviewOpen(true);
                        }}
                      >
                        <Eye size={18} aria-hidden="true" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Remove">
                      <IconButton aria-label="Remove resume" onClick={handleClear} sx={{ "&:hover": { color: "error.main" } }}>
                        <Trash2 size={18} aria-hidden="true" />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                  <Box
                    component="pre"
                    aria-label="Extracted text excerpt"
                    sx={{ mt: 2, mb: 0, maxHeight: 120, overflow: "hidden", whiteSpace: "pre-wrap", wordBreak: "break-word", fontFamily: "var(--font-geist-mono), monospace", fontSize: 11.5, lineHeight: 1.6, color: "text.secondary", maskImage: "linear-gradient(#000 55%, transparent)", WebkitMaskImage: "linear-gradient(#000 55%, transparent)" }}
                  >
                    {resumeText.slice(0, 600)}
                  </Box>
                </Box>
              </motion.div>
            )}

            {tab === "paste" && (
              <motion.div key="paste" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <TextField
                  id="resume-text"
                  label="Paste resume text"
                  multiline
                  minRows={9}
                  maxRows={16}
                  fullWidth
                  value={resumeText}
                  onChange={(e) => {
                    setResumeText(e.target.value);
                    setFileName(e.target.value ? "Pasted resume text" : "");
                    setFileMeta(null);
                    setPdfUrl(null);
                    setStage(e.target.value ? "ready" : "idle");
                  }}
                  placeholder="Paste your resume text here…"
                  error={isInvalid}
                  helperText={
                    <Box component="span" sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}>
                      <span>{isInvalid ? "Add 50–50,000 characters of resume text to continue." : "At least 50 characters, up to 50,000."}</span>
                      <span className="tabular-nums">{resumeText.length.toLocaleString()} / 50,000</span>
                    </Box>
                  }
                  slotProps={{ htmlInput: { maxLength: 50000 } }}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {tab === "upload" && isInvalid && !showReady && (
            <Typography variant="caption" color="error" sx={{ display: "block", mt: 1, fontWeight: 550 }}>
              Add a resume (PDF or 50–50,000 characters of text) to continue.
            </Typography>
          )}
          <AnimatePresence>
            {errorMessage && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
                <Alert severity="error" role="alert" sx={{ mt: 2, borderRadius: 3 }} onClose={() => setErrorMessage(null)}>
                  {errorMessage}
                </Alert>
              </motion.div>
            )}
          </AnimatePresence>
        </Box>

        <Box sx={{ mt: 2.5, pt: 2, borderTop: 1, borderColor: "divider" }}>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
            Try a clearly labeled sample
          </Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 1 }}>
            {SAMPLE_RESUMES.map((sample, index) => (
              <Chip key={sample.title} icon={<Sparkles size={13} />} label={sample.role} variant="outlined" clickable onClick={() => handleSample(index)} disabled={isExtracting} />
            ))}
          </Box>
        </Box>
      </CardContent>

      <Dialog open={previewOpen} onClose={() => setPreviewOpen(false)} maxWidth="md" fullWidth aria-labelledby="preview-title">
        <DialogTitle id="preview-title" sx={{ pr: 7, display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
          <Box component="span" sx={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontWeight: 650 }}>
            {fileName || "Resume preview"}
          </Box>
          <IconButton aria-label="Close preview" onClick={() => setPreviewOpen(false)} sx={{ position: "absolute", right: 12, top: 12 }}>
            <X size={18} aria-hidden="true" />
          </IconButton>
        </DialogTitle>
        <Box sx={{ px: 3 }}>
          <Tabs value={previewTab} onChange={(_, v: "pdf" | "text") => setPreviewTab(v)} aria-label="Preview type">
            <Tab value="pdf" label="PDF" disabled={!pdfUrl} />
            <Tab value="text" label="Extracted text" />
          </Tabs>
        </Box>
        <DialogContent sx={{ height: "70vh" }}>
          {previewTab === "pdf" && pdfUrl ? (
            <Box component="iframe" src={pdfUrl} title="Uploaded resume PDF" sx={{ width: "100%", height: "100%", border: 1, borderColor: "divider", borderRadius: 3, bgcolor: "background.subtle" }} />
          ) : (
            <Box component="pre" sx={{ m: 0, whiteSpace: "pre-wrap", wordBreak: "break-word", fontFamily: "var(--font-geist-mono), monospace", fontSize: 13, lineHeight: 1.7 }}>
              {resumeText}
            </Box>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}
