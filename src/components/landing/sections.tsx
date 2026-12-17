"use client";

import { useRef } from "react";
import NextLink from "next/link";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { motion, useScroll, useSpring } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  ChevronDown,
  FileSearch,
  FileUp,
  KeyRound,
  ListChecks,
  Lock,
  PenLine,
  Radar,
  ScanSearch,
  Sparkles,
  Target,
  Wand2,
} from "lucide-react";
import { Brand } from "@/components/ui/brand";
import { Magnetic, Reveal, SpotlightCard } from "@/components/ui/motion";

function SectionHeading({ eyebrow, title, description, id }: { eyebrow: string; title: string; description: string; id: string }) {
  return (
    <Reveal>
      <Stack sx={{ alignItems: "center", textAlign: "center", mb: { xs: 5, md: 7 } }}>
        <Typography variant="overline" color="primary" sx={{ mb: 1.5 }}>
          {eyebrow}
        </Typography>
        <Typography id={id} variant="h2" sx={{ fontSize: { xs: "2rem", md: "2.9rem" }, maxWidth: 720 }}>
          {title}
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 2, maxWidth: 580 }}>
          {description}
        </Typography>
      </Stack>
    </Reveal>
  );
}

const features = [
  { icon: Radar, title: "Estimated ATS compatibility", text: "A transparent 0–100 estimate covering parseability, structure, keyword placement and chronology." },
  { icon: Target, title: "Job description matching", text: "Skill match and experience relevance scored against the exact role you are targeting." },
  { icon: ScanSearch, title: "Keyword gap analysis", text: "Matched and missing keywords with priority and context for where each one belongs." },
  { icon: BarChart3, title: "Skills breakdown", text: "Technical skills, tools and soft skills extracted and grouped so you can see your profile at a glance." },
  { icon: Wand2, title: "Before / after rewrites", text: "Prioritized suggestions with concrete bullet rewrites you can copy straight into your resume." },
  { icon: PenLine, title: "Summary optimizer", text: "A critique of your professional summary plus a tailored rewrite for the role." },
];

export function Features() {
  return (
    <Box component="section" id="features" aria-labelledby="features-title" sx={{ py: { xs: 10, md: 14 } }}>
      <Container maxWidth="lg">
        <SectionHeading
          id="features-title"
          eyebrow="Features"
          title="Everything a recruiter's first pass would notice."
          description="One analysis gives you a structured, prioritized report instead of a wall of generic advice."
        />
        <Box sx={{ display: "grid", gap: 2.5, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(3, 1fr)" } }}>
          {features.map((f, i) => (
            <Reveal key={f.title} delay={(i % 3) * 0.06}>
              <SpotlightCard sx={{ p: 3.5, height: "100%" }}>
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: "14px",
                    display: "grid",
                    placeItems: "center",
                    bgcolor: "action.selected",
                    color: "primary.main",
                    mb: 2.5,
                  }}
                >
                  <f.icon size={20} aria-hidden="true" />
                </Box>
                <Typography variant="h6" component="h3">
                  {f.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  {f.text}
                </Typography>
              </SpotlightCard>
            </Reveal>
          ))}
        </Box>
      </Container>
    </Box>
  );
}

const steps = [
  { icon: FileUp, title: "Upload your resume", text: "Drop a text-based PDF (up to 5 MB) or paste plain text. Text is extracted on the server." },
  { icon: FileSearch, title: "Add the job description", text: "Paste the posting you are applying to so the analysis is specific to that role." },
  { icon: ListChecks, title: "Review and improve", text: "Explore scores, keyword gaps and rewrites, then export the report as Markdown or PDF." },
];

export function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  return (
    <Box component="section" id="how-it-works" aria-labelledby="how-title" sx={{ py: { xs: 10, md: 14 }, bgcolor: "background.subtle", borderBlock: 1, borderColor: "divider" }}>
      <Container maxWidth="md">
        <SectionHeading id="how-title" eyebrow="How it works" title="Three steps. One clear report." description="No sign-up, no setup — just your resume and the role you want." />
        <Box ref={ref} sx={{ position: "relative", pl: { xs: 6, sm: 8 } }}>
          {/* Scroll-linked progress rail */}
          <Box aria-hidden="true" sx={{ position: "absolute", left: { xs: 21, sm: 27 }, top: 8, bottom: 8, width: 2, borderRadius: 2, bgcolor: "divider", overflow: "hidden" }}>
            <motion.div style={{ scaleY: progress, transformOrigin: "top", width: "100%", height: "100%", background: "linear-gradient(#2563EB, #6D28D9)" }} />
          </Box>
          <Stack spacing={{ xs: 5, md: 7 }} component="ol" sx={{ listStyle: "none", m: 0, p: 0 }}>
            {steps.map((s, i) => (
              <Reveal key={s.title} delay={0.05}>
                <Box component="li" sx={{ position: "relative" }}>
                  <Box
                    sx={{
                      position: "absolute",
                      left: { xs: -48, sm: -64 },
                      top: -4,
                      width: { xs: 44, sm: 56 },
                      height: { xs: 44, sm: 56 },
                      borderRadius: "16px",
                      display: "grid",
                      placeItems: "center",
                      bgcolor: "background.paper",
                      border: 1,
                      borderColor: "divider",
                      color: "primary.main",
                      boxShadow: "0 8px 24px rgba(0,0,0,.06)",
                    }}
                  >
                    <s.icon size={22} aria-hidden="true" />
                  </Box>
                  <Typography variant="caption" color="text.secondary" className="tabular-nums" sx={{ fontWeight: 650 }}>
                    Step {String(i + 1).padStart(2, "0")}
                  </Typography>
                  <Typography variant="h5" component="h3" sx={{ mt: 0.5 }}>
                    {s.title}
                  </Typography>
                  <Typography color="text.secondary" sx={{ mt: 1, maxWidth: 520 }}>
                    {s.text}
                  </Typography>
                </Box>
              </Reveal>
            ))}
          </Stack>
        </Box>
      </Container>
    </Box>
  );
}

const benefits = [
  { icon: Target, title: "Tailor faster", text: "Know exactly which keywords and skills a posting emphasises before you hit apply." },
  { icon: Sparkles, title: "Concrete, not generic", text: "Suggestions cite your own resume and come with before/after examples." },
  { icon: Lock, title: "Private by design", text: "No account and no history. Your resume is processed for this analysis only." },
  { icon: KeyRound, title: "Bring your own key", text: "Uses the server's Groq key by default, or a temporary key you supply for your tab." },
];

export function Benefits() {
  return (
    <Box component="section" id="benefits" aria-labelledby="benefits-title" sx={{ py: { xs: 10, md: 14 } }}>
      <Container maxWidth="lg">
        <Box sx={{ display: "grid", gap: { xs: 5, md: 8 }, gridTemplateColumns: { xs: "1fr", md: "0.9fr 1.1fr" }, alignItems: "center" }}>
          <Reveal>
            <Typography variant="overline" color="primary">
              Benefits
            </Typography>
            <Typography id="benefits-title" variant="h2" sx={{ fontSize: { xs: "2rem", md: "2.75rem" }, mt: 1.5 }}>
              Apply with more confidence.
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 2, maxWidth: 460 }}>
              ATS Pulse turns a job posting into a checklist for your resume — what already lands, what is missing, and how to say it better.
            </Typography>
            <Magnetic>
              <Button component={NextLink} href="/analyze" variant="contained" size="large" sx={{ mt: 4 }} endIcon={<ArrowRight size={18} aria-hidden="true" />}>
                Analyze my resume
              </Button>
            </Magnetic>
          </Reveal>
          <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
            {benefits.map((b, i) => (
              <Reveal key={b.title} delay={i * 0.06}>
                <SpotlightCard sx={{ p: 3, height: "100%" }}>
                  <Box sx={{ color: "primary.main", mb: 1.5 }}>
                    <b.icon size={20} aria-hidden="true" />
                  </Box>
                  <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 650 }}>
                    {b.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
                    {b.text}
                  </Typography>
                </SpotlightCard>
              </Reveal>
            ))}
          </Box>
        </Box>
      </Container>
    </Box>
  );
}

const faqs = [
  {
    q: "Is the ATS score what employers will see?",
    a: "No. It is an estimate based on your resume and the job description. Employers use different applicant tracking systems and criteria, so treat the score as guidance rather than a guarantee.",
  },
  { q: "What files can I upload?", a: "Text-based PDF files up to 5 MB. Scanned, image-only PDFs cannot be read — paste your resume text instead." },
  {
    q: "Is my resume stored?",
    a: "No. The text is extracted and sent for this analysis only. There are no accounts and no saved history. You can export your report yourself.",
  },
  {
    q: "Which AI model is used?",
    a: "Analysis runs server-side through the Groq API using the model configured for this deployment. The model name is shown alongside your results.",
  },
];

export function Faq() {
  return (
    <Box component="section" id="faq" aria-labelledby="faq-title" sx={{ pb: { xs: 10, md: 14 } }}>
      <Container maxWidth="md">
        <SectionHeading id="faq-title" eyebrow="FAQ" title="Good questions." description="Straight answers about how the analysis works." />
        <Reveal>
          <Box>
            {faqs.map((f) => (
              <Accordion key={f.q}>
                <AccordionSummary expandIcon={<ChevronDown size={18} aria-hidden="true" />}>
                  <Typography sx={{ fontWeight: 600 }}>{f.q}</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography color="text.secondary">{f.a}</Typography>
                </AccordionDetails>
              </Accordion>
            ))}
          </Box>
        </Reveal>
      </Container>
    </Box>
  );
}

export function FinalCta() {
  return (
    <Box component="section" aria-labelledby="cta-title" sx={{ pb: { xs: 10, md: 14 } }}>
      <Container maxWidth="lg">
        <Reveal>
          <Box
            sx={{
              position: "relative",
              overflow: "hidden",
              borderRadius: "28px",
              px: { xs: 3, md: 8 },
              py: { xs: 7, md: 10 },
              textAlign: "center",
              color: "#fff",
              background: "radial-gradient(120% 140% at 0% 0%, #3B82F6 0%, #1D4ED8 40%, #4C1D95 100%)",
              boxShadow: "0 40px 100px -40px rgba(37,99,235,.7)",
            }}
          >
            <Box
              aria-hidden="true"
              sx={{
                position: "absolute",
                inset: 0,
                backgroundImage: "linear-gradient(rgba(255,255,255,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.07) 1px, transparent 1px)",
                backgroundSize: "44px 44px",
                maskImage: "radial-gradient(ellipse at center, #000 20%, transparent 70%)",
                WebkitMaskImage: "radial-gradient(ellipse at center, #000 20%, transparent 70%)",
              }}
            />
            <Box sx={{ position: "relative" }}>
              <Typography id="cta-title" variant="h2" sx={{ fontSize: { xs: "2rem", md: "3rem" }, color: "#fff" }}>
                Your next application starts here.
              </Typography>
              <Typography sx={{ mt: 2, opacity: 0.85, maxWidth: 520, mx: "auto" }}>
                Upload a PDF, paste the job description, and get a structured report you can act on today.
              </Typography>
              <Magnetic>
                <Button
                  component={NextLink}
                  href="/analyze"
                  size="large"
                  endIcon={<ArrowRight size={18} aria-hidden="true" />}
                  sx={{
                    mt: 4,
                    px: 3.5,
                    color: "#fff",
                    bgcolor: "rgba(255,255,255,.14)",
                    borderColor: "rgba(255,255,255,.4)",
                    boxShadow: "inset 0 1px 0 rgba(255,255,255,.35), 0 10px 30px -12px rgba(0,0,0,.35)",
                    "&:hover": { bgcolor: "rgba(255,255,255,.24)", borderColor: "rgba(255,255,255,.6)" },
                  }}
                >
                  Upload resume
                </Button>
              </Magnetic>
            </Box>
          </Box>
        </Reveal>
      </Container>
    </Box>
  );
}

export function LandingFooter() {
  return (
    <Box component="footer" sx={{ borderTop: 1, borderColor: "divider", py: 5 }}>
      <Container maxWidth="lg">
        <Stack direction={{ xs: "column", md: "row" }} spacing={3} sx={{ justifyContent: "space-between", alignItems: { md: "center" } }}>
          <Stack spacing={1.25}>
            <Brand subtitle="Resume analysis, made clear" />
            <Typography variant="caption" color="text.secondary" sx={{ maxWidth: 420 }}>
              Resume analysis estimates are informational and do not guarantee employer ATS outcomes.
            </Typography>
          </Stack>
          <Stack direction="row" spacing={0.5} component="nav" aria-label="Footer" sx={{ flexWrap: "wrap" }}>
            {[
              ["#features", "Features"],
              ["#how-it-works", "How it works"],
              ["#faq", "FAQ"],
            ].map(([href, label]) => (
              <Button key={href} href={href} size="small" variant="text">
                {label}
              </Button>
            ))}
            <Button component={NextLink} href="/analyze" size="small" variant="text">
              Analyzer
            </Button>
          </Stack>
        </Stack>
        <Divider sx={{ my: 3 }} />
        <Typography variant="caption" color="text.secondary">
          ATS Pulse · Analysis powered by Groq.
        </Typography>
      </Container>
    </Box>
  );
}
