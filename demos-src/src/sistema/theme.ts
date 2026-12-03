import type { CSSProperties } from "react";

// Identidade visual de cada sistema: cores, fonte, cantos e o menu
// lateral. Vira variáveis CSS (--accent, --card...) que as peças do
// ui.tsx usam, então cada clínica fica com cara própria sem mudar
// os componentes.
export interface ShellTheme {
  accent: string;
  accentStrong: string;
  accentSoft: string;
  ink: string;
  muted: string;
  bg: string;
  line: string;
  card: string;
  /** arredondamento dos cards */
  radius: string;
  font: string;
  sidebar: {
    background: string;
    ink: string;
    muted: string;
    line: string;
    activeBg: string;
    activeInk: string;
    hoverBg: string;
    brandBg: string;
    brandInk: string;
  };
}

export const defaultTheme = (accent: string, accentStrong: string, accentSoft: string): ShellTheme => ({
  accent,
  accentStrong,
  accentSoft,
  ink: "#1d2430",
  muted: "#5b6574",
  bg: "#f5f6f8",
  line: "#e3e6eb",
  card: "#ffffff",
  radius: "0.75rem",
  font: "'Figtree Variable', system-ui, sans-serif",
  sidebar: {
    background: "#ffffff",
    ink: "#1d2430",
    muted: "#5b6574",
    line: "#e3e6eb",
    activeBg: accentSoft,
    activeInk: accentStrong,
    hoverBg: "#f5f6f8",
    brandBg: accent,
    brandInk: "#ffffff",
  },
});

/** Variáveis CSS do tema (também usadas nos modais, que abrem fora do Shell) */
export const themeStyle = (theme: ShellTheme): CSSProperties =>
  ({
    "--accent": theme.accent,
    "--accent-strong": theme.accentStrong,
    "--accent-soft": theme.accentSoft,
    "--accent-ink": "#ffffff",
    "--ink": theme.ink,
    "--muted": theme.muted,
    "--bg": theme.bg,
    "--line": theme.line,
    "--card": theme.card,
    "--radius": theme.radius,
    "--focus": theme.accent,
    "--side-bg": theme.sidebar.background,
    "--side-ink": theme.sidebar.ink,
    "--side-muted": theme.sidebar.muted,
    "--side-line": theme.sidebar.line,
    "--side-active-bg": theme.sidebar.activeBg,
    "--side-active-ink": theme.sidebar.activeInk,
    "--side-hover": theme.sidebar.hoverBg,
    "--brand-bg": theme.sidebar.brandBg,
    "--brand-ink": theme.sidebar.brandInk,
    fontFamily: theme.font,
  }) as CSSProperties;
