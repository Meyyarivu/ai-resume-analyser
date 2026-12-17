"use client";

import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { Check, Eye, EyeOff, KeyRound, X } from "lucide-react";

interface ApiKeyDialogProps {
  customApiKey: string;
  setCustomApiKey: (key: string) => void;
}

/**
 * Optional temporary Groq key, kept only in memory for this tab.
 * It is sent to /api/analyze with the request (as before); the server key is used when empty.
 */
export function ApiKeyButton({ customApiKey, setCustomApiKey }: ApiKeyDialogProps) {
  const [open, setOpen] = useState(false);
  const [inputKey, setInputKey] = useState(customApiKey);
  const [visible, setVisible] = useState(false);
  const [saved, setSaved] = useState(false);

  const close = () => setOpen(false);
  const save = () => {
    setCustomApiKey(inputKey.trim());
    setSaved(true);
    window.setTimeout(() => {
      setSaved(false);
      close();
    }, 700);
  };

  return (
    <>
      <Tooltip title={customApiKey ? "A temporary key is active for this tab" : "Use your own Groq API key (optional)"}>
        <Button
          variant="outlined"
          size="small"
          aria-haspopup="dialog"
          aria-label={customApiKey ? "Groq API key (temporary key configured)" : "Groq API key"}
          onClick={() => {
            setInputKey(customApiKey);
            setOpen(true);
          }}
          startIcon={<KeyRound size={15} aria-hidden="true" />}
          sx={{ minWidth: 0, px: { xs: 1.25, sm: 1.5 }, "& .MuiButton-startIcon": { mr: { xs: 0, sm: 1 } } }}
        >
          <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
            {customApiKey ? "Key configured" : "Groq API key"}
          </Box>
        </Button>
      </Tooltip>

      <Dialog open={open} onClose={close} maxWidth="xs" fullWidth aria-labelledby="api-key-title" aria-describedby="api-key-description">
        <DialogTitle id="api-key-title" sx={{ pr: 7, fontWeight: 650 }}>
          Groq API key
          <IconButton aria-label="Close API key dialog" onClick={close} sx={{ position: "absolute", right: 12, top: 12 }}>
            <X size={18} aria-hidden="true" />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Typography id="api-key-description" variant="body2" color="text.secondary">
            The app uses <code>GROQ_API_KEY</code> from the server by default. You can enter a temporary key for this tab; it is sent to the analysis route only
            when you run an analysis and is not saved.
          </Typography>
          <TextField
            autoFocus
            fullWidth
            id="groq-key"
            label="Temporary key"
            type={visible ? "text" : "password"}
            autoComplete="off"
            placeholder="gsk_…"
            value={inputKey}
            onChange={(e) => setInputKey(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") save();
            }}
            helperText="Leave blank to use the server-configured key. The key stays in memory for this tab."
            sx={{ mt: 2.5 }}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton aria-label={visible ? "Hide key" : "Show key"} onClick={() => setVisible((v) => !v)} edge="end" size="small">
                      {visible ? <EyeOff size={16} /> : <Eye size={16} />}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
          <Button
            variant="text"
            onClick={() => {
              setInputKey("");
              setCustomApiKey("");
              close();
            }}
          >
            Clear key
          </Button>
          <Button variant="contained" onClick={save} startIcon={saved ? <Check size={16} /> : undefined}>
            {saved ? "Saved" : "Apply key"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
