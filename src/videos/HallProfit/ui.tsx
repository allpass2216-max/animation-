// HallProfit overlay layer: always rendered after (on top of) the 3D canvas, so text stays sharp.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FONT_FAMILY } from "../../lib/fonts";
import { back, clamp, eout } from "./kit";
import tl from "./timeline.json";

export const FPS = 60;
type Word = { word: string; line: number; startFrame: number; endFrame: number };
const WORDS = (tl as { words: Word[] }).words;
/** global start frame of `word` in script line `line` (0-based); n = nth occurrence in that line */
export const W = (line: number, word: string, n = 1) => {
  const hits = WORDS.filter((x) => x.line === line && x.word.toLowerCase() === word.toLowerCase());
  if (!hits[n - 1]) throw new Error(`word not found: L${line} ${word} #${n}`);
  return hits[n - 1].startFrame;
};
export const WE = (line: number, word: string, n = 1) => {
  const hits = WORDS.filter((x) => x.line === line && x.word.toLowerCase() === word.toLowerCase());
  return hits[n - 1].endFrame;
};

export const inr = (v: number) => "₹" + Math.round(v).toLocaleString("en-IN");

const OUTLINE = "#1a1022";
const textStroke = (px: number): React.CSSProperties => ({
  WebkitTextStroke: `${px}px ${OUTLINE}`,
  paintOrder: "stroke fill",
  textShadow: `0 ${px * 0.8}px 0 ${OUTLINE}, 0 ${px * 1.6}px ${px * 2}px rgba(0,0,0,0.35)`,
});

/** big chunky chip that pops in on frame `at` (local) */
export const Chip: React.FC<{
  at: number;
  out?: number;
  text: string;
  x: number;
  y: number;
  size?: number;
  color?: string;
  bg?: string;
  rot?: number;
  anchor?: "center" | "left";
}> = ({ at, out, text, x, y, size = 70, color = "#ffffff", bg, rot = 0, anchor = "center" }) => {
  const f = useCurrentFrame();
  if (f < at - 1) return null;
  if (out !== undefined && f > out + 8) return null;
  const s = back(clamp((f - at) / 12));
  const o = out !== undefined ? 1 - clamp((f - out) / 8) : 1;
  const blur = f - at < 6 ? (1 - (f - at) / 6) * 6 : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(${anchor === "center" ? "-50%" : "0"}, -50%) scale(${s}) rotate(${rot}deg)`,
        transformOrigin: anchor === "center" ? "50% 50%" : "0% 50%",
        opacity: o,
        filter: blur > 0.2 ? `blur(${blur}px)` : undefined,
        fontFamily: FONT_FAMILY,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1.05,
        color,
        whiteSpace: "nowrap",
        letterSpacing: 1,
        padding: bg ? `${size * 0.12}px ${size * 0.35}px` : 0,
        background: bg,
        borderRadius: bg ? size * 0.3 : 0,
        border: bg ? `${Math.max(4, size * 0.07)}px solid ${OUTLINE}` : undefined,
        boxShadow: bg ? `0 ${size * 0.1}px 0 ${OUTLINE}` : undefined,
        ...textStroke(Math.max(5, size * 0.11)),
      }}
    >
      {text}
    </div>
  );
};

/** small label pill attached to a projected 3D point: white pill + coloured dot + uppercase text */
export const Pill: React.FC<{ at: number; out?: number; text: string; x: number; y: number; dot?: string; size?: number }> = ({
  at, out, text, x, y, dot = "#1fa463", size = 34,
}) => {
  const f = useCurrentFrame();
  if (f < at - 1) return null;
  if (out !== undefined && f > out + 8) return null;
  const s = back(clamp((f - at) / 10));
  const o = out !== undefined ? 1 - clamp((f - out) / 8) : 1;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -100%) scale(${s})`,
        transformOrigin: "50% 100%",
        opacity: o,
        display: "flex",
        alignItems: "center",
        gap: size * 0.35,
        background: "#ffffff",
        borderRadius: size,
        padding: `${size * 0.22}px ${size * 0.55}px`,
        border: `4px solid ${OUTLINE}`,
        boxShadow: `0 6px 0 ${OUTLINE}`,
        fontFamily: FONT_FAMILY,
        fontWeight: 800,
        fontSize: size,
        color: OUTLINE,
        letterSpacing: 1.5,
        whiteSpace: "nowrap",
      }}
    >
      <div style={{ width: size * 0.45, height: size * 0.45, borderRadius: "50%", background: dot, border: `3px solid ${OUTLINE}` }} />
      {text}
    </div>
  );
};

/** counter that rolls from `from` to `to` between frames a..b (local) and lands exactly on b */
export const countVal = (f: number, a: number, b: number, from: number, to: number) => {
  const t = eout(clamp((f - a) / Math.max(1, b - a)));
  return from + (to - from) * t;
};

/** running value chip, top-right */
export const RunChip: React.FC<{ at: number; out?: number; label: string; value: string; color?: string }> = ({ at, out, label, value, color = "#1fa463" }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f > out)) return null;
  const s = back(clamp((f - at) / 10));
  return (
    <div
      style={{
        position: "absolute",
        right: 120,
        top: 70,
        transform: `scale(${s})`,
        transformOrigin: "100% 0%",
        background: "#ffffff",
        border: `5px solid ${OUTLINE}`,
        borderRadius: 26,
        boxShadow: `0 8px 0 ${OUTLINE}`,
        padding: "10px 26px",
        fontFamily: FONT_FAMILY,
        fontWeight: 800,
        color: OUTLINE,
        textAlign: "right",
      }}
    >
      <div style={{ fontSize: 24, letterSpacing: 3, opacity: 0.7 }}>{label}</div>
      <div style={{ fontSize: 54, color, lineHeight: 1.05 }}>{value}</div>
    </div>
  );
};

/** vignette + light animated grain + optional colour wash */
export const Finish: React.FC<{ wash?: string; washO?: number }> = ({ wash, washO = 0 }) => {
  const f = useCurrentFrame();
  const seed = f % 7;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {wash && washO > 0 ? <AbsoluteFill style={{ background: wash, opacity: washO, mixBlendMode: "multiply" }} /> : null}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(20,8,30,0.42) 100%)" }} />
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0, opacity: 0.07, mixBlendMode: "overlay" }}>
        <filter id={`gr${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="1920" height="1080" filter={`url(#gr${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

/** cut accent: white streak flash in the first frames of a scene (reads as a whip/zoom-through) */
export const CutFlash: React.FC<{ dir?: 1 | -1 }> = ({ dir = 1 }) => {
  const f = useCurrentFrame();
  if (f > 12) return null;
  const t = f / 12;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 9 }).map((_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            top: 80 + i * 110 + ((i * 37) % 50),
            left: dir > 0 ? `${-40 + t * 160 + (i % 3) * 10}%` : `${100 - t * 160 - (i % 3) * 10}%`,
            width: "45%",
            height: 6 + (i % 3) * 4,
            borderRadius: 8,
            background: "rgba(255,255,255,0.75)",
            opacity: 1 - t,
            filter: "blur(2px)",
          }}
        />
      ))}
    </AbsoluteFill>
  );
};
