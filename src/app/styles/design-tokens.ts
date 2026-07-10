export const COLORS = {
  primary: {
    DEFAULT: "#030213",
    hover: "#1a1830",
    soft: "#eef2ff",
    fg: "#ffffff",
  },
  success: { DEFAULT: "#0f973d", bg: "#f0fdf4" },
  warning: { DEFAULT: "#b45309", bg: "#fffbeb" },
  danger: { DEFAULT: "#b91c1c", bg: "#fef2f2" },
  info: { DEFAULT: "#1e40af", bg: "#eff6ff" },
  surface: { DEFAULT: "#ffffff", secondary: "#f8fafc" },
  border: { DEFAULT: "#e2e8f0", soft: "#f1f5f9" },
  muted: "#f1f5f9",
  text: { DEFAULT: "#0f172a", secondary: "#64748b", muted: "#94a3b8" },
} as const;

export type ColorToken = keyof typeof COLORS;

export type SemanticColor = "success" | "warning" | "danger" | "info";

export type ButtonVariant =
  "primary" | "secondary" | "outline" | "ghost" | "danger" | "success";

export type ComponentState =
  | "default"
  | "hover"
  | "focus"
  | "active"
  | "disabled"
  | "loading"
  | "error"
  | "success";

export interface ShowcaseProps<T extends string> {
  variant: T;
  state: ComponentState;
}

export type InputVariant = "default" | "error" | "success" | "disabled";

export type BadgeVariant =
  "primary" | "success" | "warning" | "danger" | "info" | "neutral" | "outline";

export type AlertVariant = "success" | "error" | "warning" | "info";

export const SPACING = {
  "0.5": "2px",
  "1": "4px",
  "2": "8px",
  "3": "12px",
  "4": "16px",
  "5": "20px",
  "6": "24px",
  "8": "32px",
  "10": "40px",
  "12": "48px",
} as const;

export type SpacingToken = keyof typeof SPACING;

export const BORDER_RADIUS = {
  none: "0",
  sm: "4px",
  md: "6px",
  lg: "8px",
  xl: "12px",
  "2xl": "16px",
  full: "9999px",
} as const;

export type RadiusToken = keyof typeof BORDER_RADIUS;

export const SHADOWS = {
  sm: "0 1px 2px 0 rgba(0,0,0,0.05)",
  md: "0 4px 6px -1px rgba(0,0,0,0.07), 0 2px 4px -2px rgba(0,0,0,0.05)",
  lg: "0 10px 15px -3px rgba(0,0,0,0.08), 0 4px 6px -4px rgba(0,0,0,0.04)",
  xl: "0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.06)",
  modal: "0 20px 60px -12px rgba(0,0,0,0.25)",
  dropdown:
    "0 10px 15px -3px rgba(0,0,0,0.08), 0 4px 6px -4px rgba(0,0,0,0.04)",
} as const;

export type ShadowToken = keyof typeof SHADOWS;
