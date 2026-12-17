import Box from "@mui/material/Box";
import { AmbientBackground } from "@/components/ui/background";
import { LandingHeader } from "@/components/landing/landing-header";
import { Hero } from "@/components/landing/hero";
import { Benefits, Faq, Features, FinalCta, HowItWorks, LandingFooter } from "@/components/landing/sections";

export default function LandingPage() {
  return (
    <Box sx={{ position: "relative", minHeight: "100vh", overflowX: "clip" }}>
      {/* Grid lines off: the hero draws its own interactive dot grid. */}
      <AmbientBackground grid={false} />
      <LandingHeader />
      <Box component="main" id="main-content" sx={{ position: "relative", zIndex: 1 }}>
        <Hero />
        <Features />
        <HowItWorks />
        <Benefits />
        <Faq />
        <FinalCta />
      </Box>
      <Box sx={{ position: "relative", zIndex: 1 }}>
        <LandingFooter />
      </Box>
    </Box>
  );
}
