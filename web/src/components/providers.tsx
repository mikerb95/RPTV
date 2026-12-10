"use client";

import { ThemeProvider } from "next-themes";

/** Tema (data-theme en <html>, oscuro por defecto). */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="data-theme" defaultTheme="dark" themes={["dark", "light"]} enableSystem={false} disableTransitionOnChange>
      {children}
    </ThemeProvider>
  );
}
