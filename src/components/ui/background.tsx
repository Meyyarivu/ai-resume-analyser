import Box from "@mui/material/Box";

/**
 * Subtle ambient background: two slow, blurred glows over a masked grid.
 * Purely decorative (aria-hidden), GPU-friendly (transform only) and static under reduced motion.
 */
export function AmbientBackground({
  fixed = false,
  grid = true,
}: {
  fixed?: boolean;
  grid?: boolean;
}) {
  return (
    <Box
      aria-hidden="true"
      sx={{
        position: fixed ? "fixed" : "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: 0,
      }}
    >
      {grid && (
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "linear-gradient(var(--grid-line) 1px, transparent 1px), linear-gradient(90deg, var(--grid-line) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage:
              "radial-gradient(ellipse 70% 55% at 50% 0%, #000 30%, transparent 75%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 70% 55% at 50% 0%, #000 30%, transparent 75%)",
          }}
        />
      )}
      <Box
        sx={{
          position: "absolute",
          top: "-18%",
          left: "8%",
          width: { xs: 360, md: 620 },
          height: { xs: 360, md: 620 },
          borderRadius: "50%",
          background: "radial-gradient(circle, var(--glow-a), transparent 65%)",
          filter: "blur(20px)",
          animation: "ats-float 16s ease-in-out infinite",
        }}
      />
      <Box
        sx={{
          position: "absolute",
          top: "-6%",
          right: "4%",
          width: { xs: 300, md: 520 },
          height: { xs: 300, md: 520 },
          borderRadius: "50%",
          background: "radial-gradient(circle, var(--glow-b), transparent 65%)",
          filter: "blur(24px)",
          animation: "ats-float 20s ease-in-out -6s infinite",
        }}
      />
    </Box>
  );
}
