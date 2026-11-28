// PaperTest: style test — layered paper cut-out. A white rabbit hops across cut-paper hills under a paper moon.
// Every layer is one flat sheet: soft drop shadow on the sheet behind + a lighter sliver for the paper's thickness.
import React from "react";
import { AbsoluteFill, Audio, interpolate, random, Sequence, staticFile, useCurrentFrame } from "remotion";

export const PAPERTEST_DURATION = 240; // 8 s
const W = 1080;
const H = 1920;
const HOP = 30; // frames per hop
const HOP_LEN = 118; // px per hop
const START_X = 40;

const lighten = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (255 - v) * k));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
};

/** One sheet of paper: a lighter sliver offset up-left (thickness) + the sheet with a soft shadow on the sheet behind. */
const Sheet: React.FC<{ d: string; fill: string; depth?: number; transform?: string }> = ({ d, fill, depth = 1, transform }) => (
  <g transform={transform}>
    <path d={d} fill={lighten(fill, 0.45)} transform={`translate(${-2 * depth} ${-3 * depth})`} />
    <path d={d} fill={fill} filter={`url(#shadow${Math.min(3, Math.max(1, Math.round(depth)))})`} />
  </g>
);

/** Wavy hill sheet from x=-100 to W+100 with its top edge at y0 + amp*sin. */
const hillPath = (y0: number, amp: number, freq: number, phase: number) => {
  let d = `M-100 ${H + 50} L-100 ${y0}`;
  for (let x = -100; x <= W + 100; x += 20) d += ` L${x} ${y0 + Math.sin(x / freq + phase) * amp}`;
  return `${d} L${W + 100} ${H + 50} Z`;
};
const FRONT = { y0: 1480, amp: 40, freq: 170, phase: 0.6 };
const groundY = (x: number) => FRONT.y0 + Math.sin(x / FRONT.freq + FRONT.phase) * FRONT.amp;

/** Scalloped paper pine: three stacked scalloped tiers + trunk. */
const Pine: React.FC<{ x: number; y: number; s: number; c: string; depth: number }> = ({ x, y, s, c, depth }) => {
  const tier = (w: number, top: number, h: number) => {
    const n = 5;
    let d = `M${-w / 2} ${top + h}`;
    for (let i = 0; i < n; i++) {
      const x0 = -w / 2 + (w / n) * i;
      d += ` Q${x0 + w / n / 2} ${top + h + 22} ${x0 + w / n} ${top + h}`;
    }
    return `${d} L0 ${top} Z`;
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Sheet d="M-14 0 L14 0 L14 -70 L-14 -70 Z" fill="#6b4a2b" depth={depth} />
      <Sheet d={tier(220, -230, 170)} fill={c} depth={depth} />
      <Sheet d={tier(170, -330, 140)} fill={lighten(c, 0.08)} depth={depth} />
      <Sheet d={tier(120, -420, 110)} fill={lighten(c, 0.16)} depth={depth} />
    </g>
  );
};

/** Paper cloud: overlapping circles merged into one scalloped sheet. */
const cloudPath = (w: number) => {
  const r = w / 5;
  return `M${-w / 2} 0 A${r} ${r} 0 0 1 ${-w / 2 + r * 1.2} ${-r * 0.9} A${r * 1.3} ${r * 1.3} 0 0 1 ${r * 0.6} ${-r * 1.2} A${r} ${r} 0 0 1 ${w / 2} 0 Z`;
};

const star = (r: number) => {
  let d = "";
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    d += `${i ? "L" : "M"}${Math.cos(a) * rr} ${Math.sin(a) * rr} `;
  }
  return d + "Z";
};

/** The white paper rabbit; `squash` 0..1 on landing, `lean` while airborne. */
const Rabbit: React.FC<{ squash: number; lean: number; blink: boolean }> = ({ squash, lean, blink }) => (
  <g transform={`scale(${1 + squash * 0.18} ${1 - squash * 0.2}) rotate(${lean})`}>
    {/* far ear + back leg */}
    <Sheet d="M10 -150 Q-10 -290 30 -300 Q60 -290 45 -150 Z" fill="#e6e1d8" depth={1} transform="rotate(-14 30 -150)" />
    <Sheet d="M-90 -10 Q-120 -10 -110 -40 Q-60 -60 -40 -20 Z" fill="#ece7de" depth={1} />
    {/* body */}
    <Sheet d="M-110 -60 Q-120 -150 -20 -150 Q60 -150 70 -80 Q75 -10 0 -4 L-80 -4 Q-110 -10 -110 -60 Z" fill="#fbf8f2" depth={1.5} />
    {/* tail */}
    <Sheet d="M-140 -90 A26 26 0 1 1 -100 -70 A26 26 0 0 1 -140 -90 Z" fill="#ffffff" depth={1} />
    {/* head */}
    <Sheet d="M20 -150 Q30 -215 85 -210 Q140 -200 130 -150 Q120 -112 70 -112 Q22 -115 20 -150 Z" fill="#fbf8f2" depth={1.5} />
    {/* near ear with pink inner sheet */}
    <Sheet d="M55 -200 Q40 -330 80 -345 Q110 -330 95 -200 Z" fill="#fbf8f2" depth={1.5} transform="rotate(10 75 -200)" />
    <Sheet d="M66 -215 Q58 -310 80 -322 Q96 -310 86 -215 Z" fill="#f4b6c2" depth={0.6} transform="rotate(10 75 -200)" />
    {/* front leg */}
    <Sheet d="M20 -10 Q30 -40 60 -30 Q80 -8 60 -4 Z" fill="#ece7de" depth={1} />
    {/* eye + nose (punched / tiny sheets) */}
    {blink ? (
      <path d="M92 -168 Q100 -162 108 -168" stroke="#3b2f2f" strokeWidth={4} fill="none" strokeLinecap="round" />
    ) : (
      <circle cx={100} cy={-168} r={7} fill="#3b2f2f" />
    )}
    <circle cx={102} cy={-171} r={2} fill="#fff" />
    <Sheet d="M126 -150 l10 -4 l-2 10 Z" fill="#e88a9c" depth={0.5} />
    <circle cx={88} cy={-140} r={10} fill="#f4b6c2" opacity={0.6} />
  </g>
);

export const PaperTest: React.FC = () => {
  const frame = useCurrentFrame();
  // hop: parabolic arc, squash at landing
  const k = Math.floor(frame / HOP);
  const t = (frame % HOP) / HOP;
  const air = t < 0.8 ? t / 0.8 : 1; // last 20% of a hop is the crouch on the ground
  const x = START_X + HOP_LEN * (k + Math.min(1, air));
  const lift = t < 0.8 ? Math.sin(air * Math.PI) * 260 : 0;
  const gy = groundY(x);
  const y = gy - lift;
  const squash = t >= 0.8 ? Math.sin(((t - 0.8) / 0.2) * Math.PI) : t < 0.08 ? 1 - t / 0.08 : 0;
  const lean = t < 0.8 ? interpolate(air, [0, 0.5, 1], [-12, 0, 10]) : 0;
  const blink = frame % 70 > 66;
  const camX = interpolate(frame, [0, PAPERTEST_DURATION], [0, -60]);
  const par = (d: number) => `translate(${camX * d} 0)`;

  return (
    <AbsoluteFill style={{ background: "#14204a" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute" }}>
        <defs>
          {[1, 2, 3].map((n) => (
            <filter key={n} id={`shadow${n}`} x="-20%" y="-20%" width="140%" height="160%">
              <feDropShadow dx={3 * n} dy={5 * n} stdDeviation={4 + 3 * n} floodColor="#0a0f26" floodOpacity={0.45} />
            </filter>
          ))}
          <filter id="fibre">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={3} seed={7} />
            <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.9 0" />
          </filter>
          <filter id="blurShadow">
            <feGaussianBlur stdDeviation={8} />
          </filter>
        </defs>

        {/* sky sheets: three bands, each its own sheet */}
        <rect x={0} y={0} width={W} height={H} fill="#1b2a5e" />
        <Sheet d={`M0 700 Q540 640 ${W} 720 L${W} ${H} L0 ${H} Z`} fill="#24397a" depth={2} />
        <Sheet d={`M0 1000 Q540 940 ${W} 1020 L${W} ${H} L0 ${H} Z`} fill="#2e4890" depth={2} />

        {/* paper moon: concentric cut sheets */}
        <g transform={`${par(0.1)} translate(${720} ${460})`}>
          {[
            [250, "#2f4590"],
            [205, "#3d58a6"],
            [165, "#f3e3b5"],
            [128, "#f8ecc6"],
            [92, "#fdf5dc"],
          ].map(([r, c], i) => (
            <Sheet key={i} d={`M${-r} 0 A${r} ${r} 0 1 0 ${r} 0 A${r} ${r} 0 1 0 ${-r} 0 Z`} fill={c as string} depth={2} />
          ))}
          <circle cx={-30} cy={-20} r={16} fill="#ecdcae" />
          <circle cx={36} cy={30} r={11} fill="#ecdcae" />
        </g>

        {/* punched-out stars: the hole shows a lighter backing sheet, with a shadow edge inside */}
        <g transform={par(0.08)}>
          {Array.from({ length: 22 }).map((_, i) => {
            const sx = random(`sx${i}`) * W;
            const sy = 80 + random(`sy${i}`) * 820;
            if (Math.hypot(sx - 720, sy - 460) < 290) return null;
            const r = 10 + random(`sr${i}`) * 14;
            const tw = 0.75 + 0.25 * Math.sin(frame / 12 + i);
            return (
              <g key={i} transform={`translate(${sx} ${sy}) rotate(${random(`so${i}`) * 40})`} opacity={tw}>
                <path d={star(r)} fill="#0c1430" transform="translate(2 3)" />
                <path d={star(r)} fill="#fdf3c7" />
              </g>
            );
          })}
        </g>

        {/* paper clouds drifting */}
        {[
          { x: 160, y: 330, w: 300, sp: 0.25, c: "#4a63ad" },
          { x: 900, y: 860, w: 260, sp: 0.18, c: "#5570bb" },
          { x: 380, y: 1060, w: 220, sp: 0.32, c: "#5f7bc6" },
        ].map((c, i) => (
          <Sheet key={i} d={cloudPath(c.w)} fill={c.c} depth={2} transform={`translate(${((c.x + frame * c.sp + 200) % (W + 400)) - 200} ${c.y})`} />
        ))}

        {/* hills, back to front, each a sheet, with scalloped pines on them */}
        <g transform={par(0.25)}>
          <Sheet d={hillPath(1150, 70, 230, 1.2)} fill="#2d5a6e" depth={2} />
          {[120, 300, 820, 980].map((px, i) => (
            <Pine key={i} x={px} y={1150 + Math.sin(px / 230 + 1.2) * 70 + 10} s={0.45} c="#24485a" depth={1} />
          ))}
        </g>
        <g transform={par(0.5)}>
          <Sheet d={hillPath(1270, 60, 200, 2.4)} fill="#3a7a6a" depth={2.5} />
          {[60, 560, 700, 1040].map((px, i) => (
            <Pine key={i} x={px} y={1270 + Math.sin(px / 200 + 2.4) * 60 + 10} s={0.65} c="#2f6355" depth={1.5} />
          ))}
        </g>
        <g transform={par(0.75)}>
          <Sheet d={hillPath(1380, 50, 180, 4)} fill="#4f9a73" depth={3} />
          {[220, 900].map((px, i) => (
            <Pine key={i} x={px} y={1380 + Math.sin(px / 180 + 4) * 50 + 10} s={0.85} c="#3c7f5c" depth={2} />
          ))}
        </g>

        {/* front hill (the rabbit's ground) */}
        <Sheet d={hillPath(FRONT.y0, FRONT.amp, FRONT.freq, FRONT.phase)} fill="#73b77c" depth={3} />
        {/* cut-paper grass tufts */}
        {[90, 430, 640, 1000].map((gx, i) => (
          <Sheet key={i} d={`M${gx - 30} ${groundY(gx) + 6} L${gx - 14} ${groundY(gx) - 34} L${gx} ${groundY(gx) + 2} L${gx + 14} ${groundY(gx) - 40} L${gx + 30} ${groundY(gx) + 6} Z`} fill="#5e9f68" depth={1} />
        ))}

        {/* contact shadow: grows and darkens as the rabbit comes down; strongest on each landing */}
        {x > -200 && x < W + 200 && (
          <ellipse cx={x} cy={gy + 6} rx={190 * (1 - lift / 600) + squash * 34} ry={26 * (1 - lift / 600)} fill="#1e3d2a" opacity={0.55 * (1 - lift / 340)} filter="url(#blurShadow)" />
        )}
        <g transform={`translate(${x} ${y}) scale(1.7)`}>
          <Rabbit squash={squash} lean={lean} blink={blink} />
        </g>

        {/* paper-cut foreground sheet (dark scalloped bushes) for depth */}
        <Sheet
          d={`M-50 ${H} L-50 1760 Q40 1700 120 1760 Q200 1690 290 1770 Q330 1800 340 ${H} Z M${W + 50} ${H} L${W + 50} 1740 Q980 1690 900 1750 Q820 1700 760 1780 L740 ${H} Z`}
          fill="#2f5a3c"
          depth={3}
        />

        {/* light paper-fibre texture over everything */}
        <rect x={0} y={0} width={W} height={H} filter="url(#fibre)" opacity={0.07} />
      </svg>
      <Audio src={staticFile("music/loop.wav")} volume={0.16} />
      {Array.from({ length: Math.ceil(PAPERTEST_DURATION / HOP) }).map((_, i) => (
        <Sequence key={i} from={i * HOP + Math.round(HOP * 0.8)} durationInFrames={20}>
          <Audio src={staticFile("sfx/thud.wav")} volume={0.12} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
