"use client";

import type { ReactNode } from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";

interface AppThemeProviderProps {
  children: ReactNode;
}

export default function ThemeProvider({
  children
}: AppThemeProviderProps) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      disableTransitionOnChange
      storageKey="vice-city-theme"
    >
      {children}
    </NextThemesProvider>
  );
}