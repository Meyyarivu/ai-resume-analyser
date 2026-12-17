"use client";

import { Fragment, useRef } from "react";
import NextLink from "next/link";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowRight, ShieldCheck, Sparkles, Upload } from "lucide-react";
import { Magnetic } from "@/components/ui/motion";
import { InteractiveDotsBackground } from "@/components/ui/interactive-dots-background";
import { DashboardPreview } from "./dashboard-preview";

gsap.registerPlugin(useGSAP);

const headlineLines = [["Make", "your", "resume"], ["work", "harder."]];

export function Hero() {
  const scope = useRef<HTMLDivElement>(null);

  // GSAP timeline: word-by-word headline reveal, then supporting content.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.from("[data-hero-chip]", { y: 12, opacity: 0, duration: 0.7 })
          .from("[data-hero-word]", { yPercent: 115, opacity: 0, rotate: 4, duration: 1.05, stagger: 0.06 }, "-=0.45")
          .from("[data-hero-fade]", { y: 18, opacity: 0, duration: 0.8, stagger: 0.08 }, "-=0.7")
          .from("[data-hero-preview]", { y: 48, opacity: 0, scale: 0.97, duration: 1.2 }, "-=0.7");
      });
      return () => mm.revert();
    },
    { scope }
  );

  return (
    <Box component="section" ref={scope} aria-labelledby="hero-title" sx={{ position: "relative", pt: { xs: 15, md: 19 }, pb: { xs: 8, md: 12 } }}>
      <InteractiveDotsBackground />
      <Container maxWidth="lg" sx={{ position: "relative", zIndex: 1 }}>
        <Stack sx={{ alignItems: "center", textAlign: "center" }}>
          <Chip
            data-hero-chip
            icon={<Sparkles size={14} aria-hidden="true" />}
            label="AI resume analysis, powered by Groq"
            variant="outlined"
            className="glass"
            sx={{ mb: 3, px: 0.5, fontWeight: 550, color: "text.secondary" }}
          />
          <Typography
            id="hero-title"
            variant="h1"
            sx={{ fontSize: { xs: "2.75rem", sm: "4rem", md: "5.25rem" }, maxWidth: 900 }}
          >
            {headlineLines.map((line, li) => (
              <Box key={li} component="span" sx={{ display: "block" }}>
                {line.map((word, wi) => (
                  <Fragment key={word}>
                  {wi > 0 && " "}
                  <Box component="span" sx={{ display: "inline-block", overflow: "hidden", verticalAlign: "top", pb: "0.08em" }}>
                    <Box
                      component="span"
                      data-hero-word
                      sx={
                        li === 1
                          ? {
                              display: "inline-block",
                              backgroundImage: "linear-gradient(100deg, #2563EB 0%, #6D28D9 45%, #2563EB 90%)",
                              backgroundSize: "200% 100%",
                              backgroundClip: "text",
                              WebkitBackgroundClip: "text",
                              color: "transparent",
                              animation: "ats-shine 9s linear infinite",
                            }
                          : { display: "inline-block" }
                      }
                    >
                      {word}
                    </Box>
                  </Box>
                  </Fragment>
                ))}
                {li === 0 && " "}
              </Box>
            ))}
          </Typography>
          <Typography data-hero-fade variant="body1" color="text.secondary" sx={{ mt: 3, maxWidth: 620, fontSize: { xs: "1rem", md: "1.125rem" } }}>
            Upload your PDF resume and a target job description. ATS Pulse estimates compatibility, maps your skills, surfaces missing keywords,
            and suggests stronger bullet points — all in one pass.
          </Typography>
          <Stack data-hero-fade direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mt: 4, width: { xs: "100%", sm: "auto" } }}>
            <Magnetic>
              <Button
                component={NextLink}
                href="/analyze"
                variant="contained"
                size="large"
                startIcon={<Upload size={18} aria-hidden="true" />}
                endIcon={<ArrowRight size={18} aria-hidden="true" />}
                sx={{ width: { xs: "100%", sm: "auto" }, px: 3.5 }}
              >
                Upload resume
              </Button>
            </Magnetic>
            <Button href="#how-it-works" variant="outlined" size="large">
              See how it works
            </Button>
          </Stack>
          <Stack data-hero-fade direction="row" spacing={1} sx={{ mt: 2.5, alignItems: "center", color: "text.secondary" }}>
            <ShieldCheck size={15} aria-hidden="true" />
            <Typography variant="caption">No account. Nothing stored. Scores are estimates, not guarantees.</Typography>
          </Stack>
        </Stack>

        <Box data-hero-preview sx={{ mt: { xs: 7, md: 10 }, mx: "auto", maxWidth: 880 }}>
          <DashboardPreview />
        </Box>
      </Container>
    </Box>
  );
}
