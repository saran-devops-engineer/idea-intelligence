/** Design system tokens — mirror CSS variables in globals.css */

export const colors = {
  primary: "var(--primary)",
  secondary: "var(--secondary)",
  surface: "var(--surface)",
  background: "var(--background)",
  border: "var(--border)",
  success: "var(--success)",
  warning: "var(--warning)",
  error: "var(--error)",
  info: "var(--info)",
  foreground: "var(--foreground)",
  muted: "var(--muted)",
} as const;

export const spacing = {
  xs: "0.25rem",
  sm: "0.5rem",
  md: "1rem",
  lg: "1.5rem",
  xl: "2rem",
  "2xl": "3rem",
} as const;

export const radius = {
  sm: "0.5rem",
  md: "0.75rem",
  lg: "1rem",
  xl: "1.25rem",
  "2xl": "1.5rem",
  full: "9999px",
} as const;

export const motion = {
  fast: 150,
  normal: 250,
  slow: 400,
} as const;

export const shadows = {
  sm: "var(--shadow-sm)",
  md: "var(--shadow-md)",
  lg: "var(--shadow-lg)",
} as const;

export const typography = {
  display: "text-4xl font-semibold tracking-tight",
  heading: "text-2xl font-semibold tracking-tight",
  title: "text-lg font-semibold tracking-tight",
  subtitle: "text-base font-medium",
  body: "text-sm leading-relaxed",
  caption: "text-xs text-muted-foreground",
  label: "text-xs font-medium uppercase tracking-wide",
} as const;

export const THEME_STORAGE_KEY = "ii-theme";
