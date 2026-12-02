import { loadFont as loadJakarta } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadNoto } from "@remotion/google-fonts/NotoSans";
import { Easing, interpolate } from "remotion";

// Same type and palette as the site (web/app/globals.css): Plus Jakarta Sans with Noto as the
// fallback (it carries the ₹ sign), navy hero backgrounds, safe / danger / amber / sky accents.
const jakarta = loadJakarta("normal", { weights: ["400", "500", "600", "700", "800"], subsets: ["latin", "latin-ext"] });
const noto = loadNoto("normal", { weights: ["400", "600", "700", "800"], subsets: ["latin", "latin-ext", "devanagari"] });

export const FONT = `${jakarta.fontFamily}, ${noto.fontFamily}, system-ui, sans-serif`;
export const MONO = `ui-monospace, "SF Mono", Menlo, monospace`;

export const C = {
  navy950: "#050d1c",
  navy900: "#0a1730",
  navy800: "#102447",
  navy700: "#18325e",
  sky: "#6aa7ff",
  safe: "#22c58b",
  danger: "#ff5d5d",
  amber: "#ffb547",
  bubble: "#2a5fa8",
  white: "#ffffff",
  w85: "rgba(255,255,255,0.85)",
  w70: "rgba(255,255,255,0.7)",
  w50: "rgba(255,255,255,0.5)",
  w30: "rgba(255,255,255,0.3)",
  w18: "rgba(255,255,255,0.18)",
  w10: "rgba(255,255,255,0.1)",
  w06: "rgba(255,255,255,0.06)",
  brandA: "#3b82f6",
  brandB: "#22c58b",
};

export const FPS = 30;
export const s = (sec: number) => Math.round(sec * FPS);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** 0→1 between two frames with an ease-out. */
export const rise = (f: number, start: number, dur = 18, ease = Easing.out(Easing.cubic)) =>
  interpolate(f, [start, start + dur], [0, 1], { ...clamp, easing: ease });

/** 1→0 between two frames. */
export const fall = (f: number, start: number, dur = 15) =>
  interpolate(f, [start, start + dur], [1, 0], { ...clamp, easing: Easing.in(Easing.cubic) });

export const lerp = (t: number, a: number, b: number) => a + (b - a) * t;

/** Opacity + small upward drift, the one entrance used everywhere. */
export const enter = (f: number, start: number, dur = 18, dy = 24) => {
  const t = rise(f, start, dur);
  return { opacity: t, transform: `translateY(${(1 - t) * dy}px)` };
};

/** How many characters of a string are typed by frame f (human-ish speed). */
export const typed = (text: string, f: number, start: number, cps = 32) => {
  const n = Math.max(0, Math.floor(((f - start) / FPS) * cps));
  return text.slice(0, Math.min(text.length, n));
};

/** The navy backdrop of the site's dark hero, with a faint vignette. */
export const BG = `radial-gradient(1400px 900px at 50% 30%, ${C.navy800} 0%, ${C.navy900} 45%, ${C.navy950} 100%)`;
