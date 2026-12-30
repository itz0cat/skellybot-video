import { Easing } from "remotion";

/**
 * Exact mobile app theme colors from SkellyBot www/styles.css.
 */
export const COLORS = {
  bg: "#0c1220",
  bgDeep: "#070b14",
  s: "#131c31",
  s2: "#0f1729",
  rail: "#141e36",
  line: "#253456",
  line2: "#1b2944",
  a: "#6495ED",
  ad: "#4a7bd8",
  aShadow: "#3a66c9",
  ok: "#10b981",
  okBtn: "#17956c",
  okShadow: "#0d5f45",
  bad: "#ef4444",
  badBtn: "#c9404f",
  badShadow: "#842a35",
  gold: "#f59e0b",
  mu: "#94a3b8",
  t: "#f1f5f9",
} as const;

export const SPRING_SMOOTH = {
  damping: 20,
  mass: 0.9,
  stiffness: 120,
  overshootClamping: false,
} as const;

export const SPRING_SNAPPY = {
  damping: 18,
  mass: 0.7,
  stiffness: 190,
  overshootClamping: false,
} as const;

export const SPRING_GENTLE = {
  damping: 24,
  mass: 1.1,
  stiffness: 90,
  overshootClamping: false,
} as const;

export const EASE_OUT_EXPO = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);

export const FONT_SANS = "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
export const FONT_MONO = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
