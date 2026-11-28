// Layered paper cut-out kit (style test: PaperTest). Every shape is one flat sheet of coloured paper: a lighter sliver offset
// up-left shows the paper's thickness, and a soft drop shadow falls on the sheet behind. Mount <PaperDefs/> once per frame.
import React from "react";
import { AbsoluteFill } from "remotion";
import { H, W } from "./reel";

export const lighten = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (255 - v) * k));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
};

/** Shadow + fibre filters, referenced by id from every sheet. */
export const PaperDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <defs>
      {[1, 2, 3].map((n) => (
        <filter key={n} id={`paperShadow${n}`} x="-20%" y="-20%" width="140%" height="160%">
          <feDropShadow dx={3 * n} dy={5 * n} stdDeviation={4 + 3 * n} floodColor="#0a0f26" floodOpacity={0.45} />
        </filter>
      ))}
      <filter id="paperFibre">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={3} seed={7} />
        <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.9 0" />
      </filter>
      <filter id="paperSoft">
        <feGaussianBlur stdDeviation={8} />
      </filter>
    </defs>
  </svg>
);

/** One sheet of paper. `depth` 1..3 sets how far it lifts off the sheet behind. */
export const Sheet: React.FC<{ d: string; fill: string; depth?: number; transform?: string; opacity?: number }> = ({
  d,
  fill,
  depth = 1,
  transform,
  opacity,
}) => (
  <g transform={transform} opacity={opacity}>
    <path d={d} fill={fill.startsWith("#") ? lighten(fill, 0.45) : fill} transform={`translate(${-2 * depth} ${-3 * depth})`} />
    <path d={d} fill={fill} filter={`url(#paperShadow${Math.min(3, Math.max(1, Math.round(depth)))})`} />
  </g>
);

export const circle = (cx: number, cy: number, r: number) => `M${cx - r} ${cy} A${r} ${r} 0 1 0 ${cx + r} ${cy} A${r} ${r} 0 1 0 ${cx - r} ${cy} Z`;
export const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y} L${x + w} ${y} L${x + w} ${y + h} L${x} ${y + h} Z`;

/** Wavy hill / water sheet across the frame with its top edge at y0 + amp*sin(x/freq + phase). */
export const hillPath = (y0: number, amp: number, freq: number, phase: number) => {
  let d = `M-100 ${H + 50} L-100 ${y0}`;
  for (let x = -100; x <= W + 100; x += 20) d += ` L${x} ${y0 + Math.sin(x / freq + phase) * amp}`;
  return `${d} L${W + 100} ${H + 50} Z`;
};

/** Scalloped paper cloud of width w, base at y=0. */
export const cloudPath = (w: number) => {
  const r = w / 5;
  return `M${-w / 2} 0 A${r} ${r} 0 0 1 ${-w / 2 + r * 1.2} ${-r * 0.9} A${r * 1.3} ${r * 1.3} 0 0 1 ${r * 0.6} ${-r * 1.2} A${r} ${r} 0 0 1 ${w / 2} 0 Z`;
};

export const starPath = (r: number) => {
  let d = "";
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    d += `${i ? "L" : "M"}${Math.cos(a) * rr} ${Math.sin(a) * rr} `;
  }
  return d + "Z";
};

/** Concentric cut sheets (moon / sun). */
export const Rings: React.FC<{ x: number; y: number; rings: [number, string][] }> = ({ x, y, rings }) => (
  <g transform={`translate(${x} ${y})`}>
    {rings.map(([r, c], i) => (
      <Sheet key={i} d={circle(0, 0, r)} fill={c} depth={2} />
    ))}
  </g>
);

/** Full-frame svg layer. */
export const PaperLayer: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", ...style }}>
    {children}
  </svg>
);

/** Light paper-fibre texture over everything. */
export const PaperFibre: React.FC<{ opacity?: number }> = ({ opacity = 0.07 }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <svg width={W} height={H}>
      <rect x={0} y={0} width={W} height={H} filter="url(#paperFibre)" opacity={opacity} />
    </svg>
  </AbsoluteFill>
);

/** Wrap a character so it reads as a cut-out lifted off the background. */
export const CutOut: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ filter: "drop-shadow(-3px -4px 0 rgba(255,255,255,0.35)) drop-shadow(8px 12px 10px rgba(10,15,38,0.45))" }}>
    {children}
  </AbsoluteFill>
);
