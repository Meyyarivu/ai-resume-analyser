"use client";

import { motion } from "framer-motion";

/** Route-level page transition: each navigation re-mounts the template and fades the page in. */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    // Opacity only: a transform here would turn this wrapper into the containing block for fixed app bars.
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}>
      {children}
    </motion.div>
  );
}
