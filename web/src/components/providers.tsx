"use client";

import { ThemeProvider } from "next-themes";
import { MotionConfig } from "motion/react";

/** Tema (data-theme en <html>, oscuro por defecto) y movimiento que respeta "reducir movimiento". */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="data-theme" defaultTheme="dark" themes={["dark", "light"]} enableSystem={false} disableTransitionOnChange>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </ThemeProvider>
  );
}
