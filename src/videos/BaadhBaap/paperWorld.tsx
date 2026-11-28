// BaadhBaap world in the layered PAPER CUT-OUT style (user picked the PaperTest look). Same component names and props as
// ./world.tsx so the scenes don't change; every shape is a paper Sheet (thickness sliver + soft shadow).
import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import {
  circle,
  cloudPath,
  hillPath,
  lighten,
  PaperLayer,
  rect,
  Rings,
  Sheet,
  starPath,
} from "../../lib/paper";
import { H, W } from "../../lib/reel";

/** Sky sheets: night (moon peeking through clouds), grey dawn, or sunrise (concentric sun). */
export const StormSky: React.FC<{
  dawn?: boolean;
  sunrise?: boolean;
  day?: boolean;
}> = ({ dawn, sunrise: sr, day }) => {
  const sunrise = sr || day;
  const frame = useCurrentFrame();
  const pal = day
    ? ["#4fb3f0", "#74c7f5", "#a3dcf9", "#e8a96a"]
    : sunrise
      ? ["#f7b267", "#f9c784", "#fcdca5", "#e8a96a"]
      : dawn
        ? ["#7d8cb3", "#97a3c4", "#b3b6cf", "#6f6a85"]
        : ["#131d45", "#1d2b5c", "#26386f", "#0f1636"];
  return (
    <>
      <AbsoluteFill style={{ background: pal[0] }} />
      <PaperLayer>
        <Sheet
          d={`M0 640 Q540 580 ${W} 660 L${W} ${H} L0 ${H} Z`}
          fill={pal[1]}
          depth={2}
        />
        <Sheet
          d={`M0 880 Q540 830 ${W} 900 L${W} ${H} L0 ${H} Z`}
          fill={pal[2]}
          depth={2}
        />
        {day && <Rainbow />}
        {sunrise && !day && (
          <Rings
            x={760}
            y={760}
            rings={[
              [190, "#fbd38d"],
              [150, "#fde2a7"],
              [112, "#fff0c2"],
              [76, "#fff8dc"],
            ]}
          />
        )}
        {day && (
          <Rings
            x={830}
            y={300}
            rings={[
              [150, "#ffd43b"],
              [116, "#ffe066"],
              [84, "#fff3a3"],
            ]}
          />
        )}
        {!sunrise && !dawn && (
          <>
            <Rings
              x={800}
              y={330}
              rings={[
                [170, "#2a3c78"],
                [130, "#e9dcb0"],
                [96, "#f3e8c4"],
                [64, "#faf3dc"],
              ]}
            />
            {Array.from({ length: 14 }).map((_, i) => {
              const sx = random(`bs${i}`) * W;
              const sy = 70 + random(`bsy${i}`) * 520;
              if (Math.hypot(sx - 800, sy - 330) < 200) return null;
              return (
                <g
                  key={i}
                  transform={`translate(${sx} ${sy})`}
                  opacity={0.6 + 0.3 * Math.sin(frame / 12 + i)}
                >
                  <path
                    d={starPath(9 + (i % 3) * 3)}
                    fill="#0a0f26"
                    transform="translate(2 3)"
                  />
                  <path d={starPath(9 + (i % 3) * 3)} fill="#f6ecc4" />
                </g>
              );
            })}
          </>
        )}
        {/* storm clouds: heavy paper sheets drifting */}
        {[
          [120, 230, 360],
          [620, 170, 420],
          [380, 420, 300],
          [930, 470, 280],
        ].map(([x, y, w], i) => (
          <Sheet
            key={i}
            d={cloudPath(w)}
            fill={
              day
                ? "#ffffff"
                : sunrise
                  ? "#fde7c4"
                  : dawn
                    ? "#a5a9c4"
                    : i % 2
                      ? "#2b3768"
                      : "#33417a"
            }
            depth={2}
            transform={`translate(${((x + frame * (0.3 + i * 0.08) + 300) % (W + 600)) - 300} ${y})`}
          />
        ))}
        {/* far village huts as small sheets */}
        {[70, 260, 820, 1000].map((x, i) => (
          <g key={i} transform={`translate(${x} 1060)`}>
            <Sheet
              d={rect(-70, -90, 140, 90)}
              fill={
                day
                  ? ["#f783ac", "#ffd43b", "#69db7c", "#ffa94d"][i]
                  : sunrise
                    ? "#c98a55"
                    : dawn
                      ? "#6e6377"
                      : "#1a2147"
              }
              depth={1}
            />
            <Sheet
              d="M-92 -88 L0 -160 L92 -88 Z"
              fill={
                day
                  ? "#c0592b"
                  : sunrise
                    ? "#9b6b36"
                    : dawn
                      ? "#5a5068"
                      : "#141a3a"
              }
              depth={1}
            />
            {!dawn && !sunrise && (
              <Sheet d={rect(-16, -62, 30, 28)} fill="#f2c46a" depth={1} />
            )}
          </g>
        ))}
      </PaperLayer>
    </>
  );
};

/** Muddy ground: two wavy sheets. */
export const Ground: React.FC<{ night?: boolean }> = ({ night = true }) => (
  <PaperLayer>
    <Sheet
      d={hillPath(1070, 26, 210, 1)}
      fill={night ? "#2c3550" : "#7a5c3c"}
      depth={2}
    />
    <Sheet
      d={hillPath(1330, 30, 180, 3)}
      fill={night ? "#363f5c" : "#8b6a45"}
      depth={3}
    />
  </PaperLayer>
);

/** The neem tree: trunk + branch sheets, layered scalloped canopy sheets, a paper radio on a nail. */
export const NeemTree: React.FC<{
  x?: number;
  s?: number;
  radioGlow?: boolean;
  night?: boolean;
  wind?: number;
}> = ({ x = 540, s = 1, radioGlow, night = true, wind = 1 }) => {
  const frame = useCurrentFrame();
  const sway = night
    ? (Math.sin(frame / 9) * 3 + Math.sin(frame / 3.3) * 2 * (wind - 1)) * wind
    : Math.sin(frame / 9);
  const leaf = night
    ? ["#1f4a33", "#28603f", "#327349"]
    : ["#3f8f4f", "#4ea35c", "#62b56c"];
  const trunk = night ? "#4a3423" : "#7a5230";
  return (
    <PaperLayer>
      <g
        transform={`translate(${x} 1720) scale(${s}) translate(${-540} -1720)`}
      >
        <Sheet
          d="M480 1720 Q500 1200 520 700 L580 700 Q600 1200 640 1720 Z"
          fill={trunk}
          depth={2}
        />
        <g transform={`rotate(${sway} 560 760)`}>
          <Sheet
            d="M560 790 Q700 760 880 720 L884 752 Q720 800 570 830 Z"
            fill={trunk}
            depth={2}
          />
          {[
            [380, 600, 170, 0],
            [720, 590, 190, 1],
            [860, 680, 120, 2],
            [540, 520, 240, 1],
            [560, 380, 170, 2],
          ].map(([cx, cy, r, c], i) => (
            <Sheet key={i} d={circle(cx, cy, r)} fill={leaf[c]} depth={2} />
          ))}
          {/* scalloped leaf edges on the front sheet */}
          {Array.from({ length: 7 }).map((_, i) => (
            <Sheet
              key={`e${i}`}
              d={circle(420 + i * 60, 700 + (i % 2) * 18, 40)}
              fill={leaf[2]}
              depth={1}
            />
          ))}
        </g>
        {/* radio */}
        <g transform="translate(470 1040)">
          <Sheet d={rect(-30, -24, 120, 78)} fill="#9c6b45" depth={1} />
          <Sheet d={circle(6, 16, 20)} fill="#3a3f4a" depth={1} />
          <Sheet
            d={rect(40, 0, 40, 16)}
            fill={radioGlow ? "#f8d46a" : "#5a606b"}
            depth={1}
          />
          {radioGlow && (
            <circle
              cx={60}
              cy={8}
              r={30}
              fill="#f8d46a"
              opacity={0.25 + 0.15 * Math.sin(frame / 3)}
            />
          )}
        </g>
      </g>
    </PaperLayer>
  );
};

export const Ladder: React.FC<{ x: number; top: number; bottom: number }> = ({
  x,
  top,
  bottom,
}) => (
  <PaperLayer>
    <Sheet
      d={`M${x - 46} ${bottom} L${x + 14} ${top} L${x + 26} ${top} L${x - 34} ${bottom} Z`}
      fill="#b06a3b"
      depth={1}
    />
    <Sheet
      d={`M${x + 34} ${bottom} L${x + 84} ${top} L${x + 96} ${top} L${x + 46} ${bottom} Z`}
      fill="#b06a3b"
      depth={1}
    />
    {Array.from({ length: 9 }).map((_, i) => {
      const t = (i + 0.5) / 9;
      const y = bottom + (top - bottom) * t;
      return (
        <Sheet
          key={i}
          d={rect(x - 40 + 60 * t, y - 5, 80 - 10 * t, 10)}
          fill="#c27a47"
          depth={1}
        />
      );
    })}
  </PaperLayer>
);

/** Red gamchha tying the boy to the branch: a curved red paper strip with a knot tail. */
export const Gamchha: React.FC<{ x: number; y: number; s?: number }> = ({
  x,
  y,
  s = 1,
}) => (
  <PaperLayer>
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Sheet
        d="M-135 -22 Q0 30 135 -22 L135 4 Q0 56 -135 4 Z"
        fill="#d9363e"
        depth={1.5}
      />
      <Sheet d="M120 -6 L166 56 L140 64 L108 6 Z" fill="#c22b33" depth={1} />
      {[-90, -30, 30, 90].map((cx) => (
        <rect
          key={cx}
          x={cx - 3}
          y={-2 + Math.abs(cx) * 0.08}
          width={6}
          height={20}
          fill="#f7c9cc"
          opacity={0.8}
        />
      ))}
    </g>
  </PaperLayer>
);

/** Rain: thin pale paper strips falling. */
export const Rain: React.FC<{ amount?: number }> = ({ amount = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <PaperLayer>
      {Array.from({ length: Math.round(60 * amount) }).map((_, i) => {
        const x0 = random(`prx${i}`) * (W + 200) - 100;
        const sp = 34 + random(`prs${i}`) * 24;
        const y = ((random(`pry${i}`) * H + frame * sp) % (H + 200)) - 100;
        return (
          <g
            key={i}
            transform={`translate(${x0 - (y / H) * 50} ${y}) rotate(14)`}
          >
            <rect
              x={2}
              y={4}
              width={7}
              height={44}
              rx={3}
              fill="#0a0f26"
              opacity={0.25}
            />
            <rect
              x={0}
              y={0}
              width={7}
              height={44}
              rx={3}
              fill="#bcd0f5"
              opacity={0.85}
            />
          </g>
        );
      })}
    </PaperLayer>
  );
};

/** Lightning: a yellow paper bolt + a soft flash. */
export const Lightning: React.FC<{ at: number[] }> = ({ at }) => {
  const frame = useCurrentFrame();
  const hit = at.find((f) => frame >= f && frame < f + 8);
  if (hit === undefined) return null;
  const t = frame - hit;
  const k = t < 2 ? 1 : 1 - (t - 2) / 6;
  const bx = 200 + random(`plb${hit}`) * 680;
  return (
    <>
      <AbsoluteFill
        style={{
          background: "#fff6d6",
          opacity: 0.4 * k,
          mixBlendMode: "screen",
        }}
      />
      <PaperLayer>
        <Sheet
          d={`M${bx} 0 L${bx + 40} 0 L${bx - 4} 200 L${bx + 50} 200 L${bx - 60} 480 L${bx - 14} 250 L${bx - 60} 250 Z`}
          fill="#f9d64f"
          depth={2}
          opacity={k}
        />
      </PaperLayer>
    </>
  );
};

/** Paper umbrella: scalloped canopy sheet + handle strip. */
export const Umbrella: React.FC<{
  x: number;
  y: number;
  c: string;
  s?: number;
}> = ({ x, y, c, s = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <PaperLayer>
      <g
        transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(frame / 8 + x) * 4})`}
      >
        <Sheet d={rect(-5, 0, 10, 220)} fill="#5a4636" depth={1} />
        <Sheet
          d="M-200 0 Q0 -170 200 0 Q150 -24 100 0 Q50 -24 0 0 Q-50 -24 -100 0 Q-150 -24 -200 0 Z"
          fill={c}
          depth={2}
        />
      </g>
    </PaperLayer>
  );
};

const wave = (top: number, frame: number, k: number, amp = 18) => {
  let d = `M-100 ${H + 50} L-100 ${top}`;
  for (let x = -100; x <= W + 100; x += 40)
    d += ` Q${x + 20} ${top - amp + Math.sin(frame / 4 + x / 90 + k) * 8} ${x + 40} ${top}`;
  return `${d} L${W + 100} ${H + 50} Z`;
};

/** Flood: three scalloped wave sheets rush in from the left, then rise to `level`. */
export const FloodWave: React.FC<{ at: number; level: number }> = ({
  at,
  level,
}) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0) return null;
  const front = interpolate(t, [0, 14], [-300, W + 200], {
    extrapolateRight: "clamp",
  });
  const top = interpolate(t, [0, 40], [1500, level], {
    extrapolateRight: "clamp",
  });
  return (
    <PaperLayer>
      <clipPath id="paperFloodClip">
        <rect x={-100} y={0} width={front + 100} height={H} />
      </clipPath>
      <g clipPath="url(#paperFloodClip)">
        <Sheet d={wave(top, frame, 0)} fill="#33508f" depth={2} />
        <Sheet d={wave(top + 90, frame, 2)} fill="#4466a8" depth={2} />
        <Sheet d={wave(top + 200, frame, 4)} fill="#5a7fc0" depth={3} />
      </g>
    </PaperLayer>
  );
};

/** Still flood water (morning): three calm wave sheets. */
export const FloodWater: React.FC<{ level: number }> = ({ level }) => {
  const frame = useCurrentFrame();
  return (
    <PaperLayer>
      <Sheet d={wave(level, frame / 3, 0, 10)} fill="#6680b6" depth={2} />
      <Sheet d={wave(level + 140, frame / 3, 2, 10)} fill="#7891c4" depth={2} />
      <Sheet d={wave(level + 320, frame / 3, 4, 10)} fill="#8aa2d0" depth={3} />
    </PaperLayer>
  );
};

/** Hut roof sticking out of the water. */
export const RoofTop: React.FC<{ x: number; y: number; w?: number }> = ({
  x,
  y,
  w = 260,
}) => (
  <PaperLayer>
    <Sheet d={rect(x - w / 2 + 10, y, w - 20, 50)} fill="#b07d4f" depth={1} />
    <Sheet
      d={`M${x - w / 2} ${y + 4} L${x} ${y - w * 0.45} L${x + w / 2} ${y + 4} Z`}
      fill="#8e6a33"
      depth={2}
    />
  </PaperLayer>
);

/** Big paper radio with concentric arc sheets for the sound. */
export const BigRadio: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const frame = useCurrentFrame();
  return (
    <PaperLayer>
      <g transform={`translate(${x} ${y}) rotate(${Math.sin(frame / 12) * 2})`}>
        {[0, 1, 2].map((i) => {
          const r = 200 + i * 50;
          const on = (Math.floor(frame / 6) + i) % 3 === 0;
          return (
            <Sheet
              key={i}
              d={`M${r * 0.85} ${-r * 0.5} Q${r * 1.1} 0 ${r * 0.85} ${r * 0.5} L${r * 0.85 - 18} ${r * 0.5 - 4} Q${r * 1.1 - 22} 0 ${r * 0.85 - 18} ${-r * 0.5 + 4} Z`}
              fill="#f8d46a"
              depth={1}
              opacity={on ? 1 : 0.35}
            />
          );
        })}
        <Sheet
          d="M-120 -130 L-40 -232 L-30 -224 L-108 -126 Z"
          fill="#555b66"
          depth={1}
        />
        <Sheet d={rect(-200, -130, 400, 260)} fill="#9c6b45" depth={3} />
        <Sheet d={circle(-80, 10, 80)} fill="#3a3f4a" depth={2} />
        <Sheet d={circle(-80, 10, 50)} fill="#4a505c" depth={1} />
        <Sheet d={rect(40, -60, 130, 50)} fill="#f8d46a" depth={1} />
        <rect
          x={60 + (frame % 60)}
          y={-56}
          width={4}
          height={42}
          fill="#c92a2a"
        />
        <Sheet d={circle(80, 60, 24)} fill="#c9ced6" depth={1} />
        <Sheet d={circle(140, 60, 24)} fill="#c9ced6" depth={1} />
      </g>
    </PaperLayer>
  );
};

/** Paper rainbow: concentric arc sheets behind the clouds. */
export const Rainbow: React.FC = () => {
  const cols = [
    "#ff6b6b",
    "#ffa94d",
    "#ffd43b",
    "#69db7c",
    "#4dabf7",
    "#9775fa",
  ];
  return (
    <g transform="translate(540 1000)">
      {cols.map((c, i) => {
        const r = 760 - i * 46;
        return (
          <Sheet
            key={i}
            d={`M${-r} 0 A${r} ${r} 0 0 1 ${r} 0 L${r - 46} 0 A${r - 46} ${r - 46} 0 0 0 ${-r + 46} 0 Z`}
            fill={c}
            depth={1}
          />
        );
      })}
    </g>
  );
};

/** A villager made ONLY of paper sheets (no ink outlines): legs/sari, kurta, arms, head, hair/pagdi, laughing face.
 *  Laughs from `laughAt` (body bounces, shoulders shake, eyes squeeze, mouth opens); points at the tree from `pointAt`.
 *  The umbrella is held in the left hand. Feet at (x, y). */
export const PaperVillager: React.FC<{
  x: number;
  y: number;
  s?: number;
  skin: string;
  cloth: string;
  hair: string;
  sari?: string;
  pagdi?: string;
  beard?: boolean;
  mustache?: boolean;
  bindi?: boolean;
  umbrella?: string;
  pointAngle?: number;
  cheer?: boolean;
  laughAt: number;
  pointAt: number;
  phase?: number;
  flip?: boolean;
}> = ({
  x,
  y,
  s = 1,
  skin,
  cloth,
  hair,
  sari,
  pagdi,
  beard,
  mustache,
  bindi,
  umbrella,
  laughAt,
  pointAt,
  phase = 0,
  flip,
  pointAngle = -130,
  cheer,
}) => {
  const frame = useCurrentFrame();
  const laughing = frame >= laughAt;
  const lt = frame - laughAt;
  const bounce = laughing
    ? Math.abs(Math.sin((frame + phase) / 3)) * 18
    : Math.sin((frame + phase) / 14) * 3;
  const shake = laughing ? Math.sin((frame + phase) * 1.3) * 3 : 0;
  const lean = laughing ? -6 + Math.sin((frame + phase) / 6) * 3 : 0;
  const pointing = frame >= pointAt;
  const pt = interpolate(frame, [pointAt, pointAt + 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const armR = cheer
    ? 160 + Math.sin((frame + phase) / 4) * 14
    : pointing
      ? pointAngle * pt
      : laughing
        ? -20 + Math.sin(frame / 2) * 10
        : 10; // right arm angle (deg)
  const blink = !laughing && (frame + phase) % 90 < 4;
  const dark = "#3a2a22";
  const arm = (ang: number, len: number) =>
    `M-18 0 L18 0 L16 ${len} Q0 ${len + 18} -16 ${len} Z`;
  return (
    <PaperLayer>
      <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * s} ${s})`}>
        {/* contact shadow */}
        <ellipse cx={0} cy={4} rx={130} ry={18} fill="#0a0f26" opacity={0.35} />
        <g transform={`translate(${shake} ${-bounce}) rotate(${lean})`}>
          {/* legs / sari */}
          {sari ? (
            <Sheet
              d="M-110 -330 L110 -330 L135 0 L-135 0 Z"
              fill={sari}
              depth={2}
            />
          ) : (
            <>
              <Sheet
                d={rect(-70, -260, 55, 260)}
                fill={cloth === "#f1f3f5" ? "#c5a572" : "#e9e3d5"}
                depth={1}
              />
              <Sheet
                d={rect(15, -260, 55, 260)}
                fill={cloth === "#f1f3f5" ? "#c5a572" : "#e9e3d5"}
                depth={1}
              />
            </>
          )}
          <Sheet d={rect(-80, -14, 70, 22)} fill="#5a3b28" depth={1} />
          <Sheet d={rect(10, -14, 70, 22)} fill="#5a3b28" depth={1} />
          {/* left arm (holds the umbrella, up) */}
          <g
            transform={`translate(-95 -470) rotate(${umbrella ? 150 : cheer ? -160 - Math.sin((frame + phase) / 4) * 14 : 20})`}
          >
            <Sheet d={arm(0, 170)} fill={cloth} depth={1} />
            <Sheet d={circle(0, 180, 26)} fill={skin} depth={1} />
          </g>
          {/* body (kurta / blouse + pallu) */}
          <Sheet
            d="M-120 -500 Q-130 -540 -70 -548 L70 -548 Q130 -540 120 -500 L110 -230 L-110 -230 Z"
            fill={cloth}
            depth={2}
          />
          {sari && (
            <Sheet
              d="M-120 -520 L40 -548 L110 -260 L60 -240 Z"
              fill={lighten(sari, 0.15)}
              depth={1}
            />
          )}
          {/* right arm (laughs, then points at the tree) */}
          <g transform={`translate(95 -470) rotate(${armR})`}>
            <Sheet d={arm(0, 170)} fill={cloth} depth={1.5} />
            <Sheet d={circle(0, 180, 26)} fill={skin} depth={1} />
            {pointing && (
              <Sheet d={rect(-8, 190, 16, 46)} fill={skin} depth={1} />
            )}
          </g>
          {/* head */}
          <g
            transform={`translate(0 -660) rotate(${laughing ? -8 + Math.sin((frame + phase) / 3) * 4 : 0})`}
          >
            <Sheet d={circle(-112, 10, 24)} fill={skin} depth={1} />
            <Sheet d={circle(112, 10, 24)} fill={skin} depth={1} />
            <Sheet d={circle(0, 0, 118)} fill={skin} depth={2} />
            {pagdi ? (
              <Sheet
                d="M-130 -30 Q-140 -170 0 -178 Q140 -170 130 -30 Q0 -70 -130 -30 Z"
                fill={pagdi}
                depth={1.5}
              />
            ) : (
              <Sheet
                d={
                  sari
                    ? "M-122 30 Q-140 -150 0 -150 Q140 -150 122 30 Q110 -60 0 -80 Q-110 -60 -122 30 Z"
                    : "M-118 -10 Q-120 -130 0 -132 Q120 -130 118 -10 Q60 -70 -118 -10 Z"
                }
                fill={hair}
                depth={1.5}
              />
            )}
            {sari && (
              <Sheet
                d="M-140 60 Q-160 -170 0 -176 Q160 -170 140 60 L118 40 Q130 -140 0 -150 Q-130 -140 -118 40 Z"
                fill={sari}
                depth={1}
              />
            )}
            {/* eyes: squeezed arcs while laughing */}
            {laughing || blink ? (
              <>
                <path
                  d="M-62 -6 Q-42 -26 -22 -6"
                  stroke={dark}
                  strokeWidth={9}
                  fill="none"
                  strokeLinecap="round"
                />
                <path
                  d="M22 -6 Q42 -26 62 -6"
                  stroke={dark}
                  strokeWidth={9}
                  fill="none"
                  strokeLinecap="round"
                />
              </>
            ) : (
              <>
                <Sheet d={circle(-42, -6, 16)} fill={dark} depth={0.5} />
                <Sheet d={circle(42, -6, 16)} fill={dark} depth={0.5} />
              </>
            )}
            {bindi && (
              <Sheet d={circle(0, -52, 9)} fill="#e03131" depth={0.5} />
            )}
            <Sheet
              d={circle(-72, 30, 18)}
              fill="#f4a3a8"
              depth={0.4}
              opacity={0.8}
            />
            <Sheet
              d={circle(72, 30, 18)}
              fill="#f4a3a8"
              depth={0.4}
              opacity={0.8}
            />
            {beard && (
              <Sheet
                d="M-100 30 Q-90 130 0 140 Q90 130 100 30 Q60 70 0 64 Q-60 70 -100 30 Z"
                fill="#f1f3f5"
                depth={1}
              />
            )}
            {/* mouth: wide open laugh with tongue, or a smirk */}
            {laughing ? (
              <>
                <Sheet
                  d={`M-46 40 Q0 ${108 + Math.sin(lt / 2) * 10} 46 40 Z`}
                  fill="#8a2633"
                  depth={0.8}
                />
                <path d="M-30 44 L30 44" stroke="#fff" strokeWidth={8} />
                <Sheet
                  d={circle(0, 76 + Math.sin(lt / 2) * 5, 14)}
                  fill="#f08c9c"
                  depth={0.3}
                />
              </>
            ) : (
              <path
                d="M-28 50 Q6 66 34 44"
                stroke={dark}
                strokeWidth={8}
                fill="none"
                strokeLinecap="round"
              />
            )}
            {mustache && (
              <Sheet
                d="M-52 30 Q-26 14 0 26 Q26 14 52 30 Q26 40 0 34 Q-26 40 -52 30 Z"
                fill={beard ? "#f1f3f5" : "#2b2118"}
                depth={0.6}
              />
            )}
          </g>
        </g>
      </g>
      {/* umbrella in the left hand, bouncing with the body */}
      {umbrella && (
        <g
          transform={`translate(${x + (flip ? 1 : -1) * 150 * s} ${y - 900 * s - bounce * s})`}
        >
          <g
            transform={`scale(${s}) rotate(${(flip ? 1 : -1) * 8 + Math.sin(frame / 8 + phase) * 4})`}
          >
            <Sheet d={rect(-5, 0, 10, 260)} fill="#5a4636" depth={1} />
            <Sheet
              d="M-210 0 Q0 -180 210 0 Q158 -24 105 0 Q52 -24 0 0 Q-52 -24 -105 0 Q-158 -24 -210 0 Z"
              fill={umbrella}
              depth={2}
            />
          </g>
        </g>
      )}
    </PaperLayer>
  );
};

/** "HA HA" cut-paper letters popping and floating up. */
export const PaperHaHa: React.FC<{
  x: number;
  y: number;
  at: number;
  c?: string;
}> = ({ x, y, at, c = "#ffd43b" }) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0) return null;
  return (
    <PaperLayer>
      {[0, 1].map((i) => {
        const tt = (t + i * 9) % 36;
        const p = Math.min(1, tt / 6);
        return (
          <g
            key={i}
            transform={`translate(${x + i * 70} ${y - tt * 4 - i * 40}) rotate(${-10 + i * 16}) scale(${p})`}
            opacity={1 - tt / 40}
          >
            <text
              x={-3}
              y={-4}
              fontSize={78}
              fontWeight={800}
              fontFamily="Poppins"
              fill={lighten(c, 0.5)}
            >
              HA
            </text>
            <text
              x={0}
              y={0}
              fontSize={78}
              fontWeight={800}
              fontFamily="Poppins"
              fill={c}
              filter="url(#paperShadow1)"
            >
              HA
            </text>
          </g>
        );
      })}
    </PaperLayer>
  );
};

/** Storm wind: paper leaves whipping across the frame. */
export const WindLeaves: React.FC<{ amount?: number }> = ({ amount = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <PaperLayer>
      {Array.from({ length: Math.round(18 * amount) }).map((_, i) => {
        const sp = 18 + random(`wl${i}`) * 16;
        const x =
          ((random(`wx${i}`) * (W + 400) + frame * sp) % (W + 400)) - 200;
        const y = 200 + random(`wy${i}`) * 1400 + Math.sin(frame / 5 + i) * 60;
        const c = ["#2f7a43", "#3c9a54", "#6b8f3a", "#a07b3a"][i % 4];
        return (
          <Sheet
            key={i}
            d="M-22 0 Q0 -14 22 0 Q0 14 -22 0 Z"
            fill={c}
            depth={1}
            transform={`translate(${x} ${y}) rotate(${frame * (8 + i) + i * 40})`}
          />
        );
      })}
    </PaperLayer>
  );
};

/** Paper petals / confetti fluttering down (happy ending). */
export const PaperPetals: React.FC<{ from: number }> = ({ from }) => {
  const frame = useCurrentFrame();
  const t = (frame - from) / 30;
  if (t < 0) return null;
  return (
    <PaperLayer>
      {Array.from({ length: 34 }).map((_, i) => {
        const d = random(`pp${i}`) * 1.5;
        const tt = Math.max(0, t - d);
        const x = random(`ppx${i}`) * W + Math.sin(tt * 3 + i) * 50;
        const y = -60 + ((tt * 260) % (H + 100));
        const c = [
          "#ff6b6b",
          "#ffd43b",
          "#69db7c",
          "#4dabf7",
          "#f783ac",
          "#ffa94d",
        ][i % 6];
        return (
          <Sheet
            key={i}
            d="M-14 -9 L14 -9 L14 9 L-14 9 Z"
            fill={c}
            depth={1}
            transform={`translate(${x} ${y}) rotate(${tt * 260 + i * 30})`}
          />
        );
      })}
    </PaperLayer>
  );
};

/** Babulal's hut (paper): mud wall, thatch, a lit doorway whose door swings open from `openAt`. */
export const PaperHut: React.FC<{ x: number; y: number; openAt: number }> = ({
  x,
  y,
  openAt,
}) => {
  const frame = useCurrentFrame();
  const open = interpolate(frame, [openAt, openAt + 8], [1, 0.15], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <PaperLayer>
      <g transform={`translate(${x} ${y})`}>
        <Sheet d={rect(-260, -420, 520, 420)} fill="#7a5a44" depth={2} />
        <Sheet d="M-320 -400 L0 -640 L320 -400 Z" fill="#5c4628" depth={2} />
        {[-1, 1].map((sd) => (
          <Sheet
            key={sd}
            d={rect(sd * 150 - 50, -330, 100, 90)}
            fill="#f2c46a"
            depth={1}
          />
        ))}
        {/* doorway glow + door */}
        <Sheet d={rect(-70, -260, 140, 260)} fill="#ffcf7a" depth={1} />
        <g transform={`translate(-70 0) scale(${open} 1)`}>
          <Sheet d={rect(0, -260, 140, 260)} fill="#4e3423" depth={1.5} />
        </g>
        {/* light spilling out on the ground */}
        {frame >= openAt && (
          <path
            d="M-70 0 L70 0 L180 120 L-180 120 Z"
            fill="#ffcf7a"
            opacity={0.25}
          />
        )}
      </g>
    </PaperLayer>
  );
};

/** Close-up: Papa's big paper hands pull the red gamchha tight around the branch (yanks on `yanks` frames). */
export const HandsTie: React.FC<{ from: number; yanks: number[] }> = ({
  from,
  yanks,
}) => {
  const frame = useCurrentFrame();
  const t = frame - from;
  const pull = yanks.reduce((m, f) => {
    const d = frame - f;
    return d >= 0 && d < 10 ? Math.max(m, Math.sin((d / 10) * Math.PI)) : m;
  }, 0);
  const tight = Math.min(1, t / 30);
  const hand = (sd: number) => {
    const hx = 540 + sd * (150 + pull * 90);
    const hy = 980 - pull * 40;
    return (
      <g
        transform={`translate(${hx} ${hy}) rotate(${sd * (20 + pull * 15)}) scale(${sd} 1)`}
      >
        {/* sleeve + palm + fingers wrapped around the cloth */}
        <Sheet d={rect(60, -70, 260, 140)} fill="#e9e3d5" depth={2} />
        <Sheet
          d="M-80 -70 Q-110 0 -80 70 L70 70 L70 -70 Z"
          fill="#8d5a3b"
          depth={2}
        />
        {[-48, -16, 16, 48].map((fy) => (
          <Sheet
            key={fy}
            d={`M-80 ${fy - 14} Q-130 ${fy} -80 ${fy + 14} Z`}
            fill="#7a4c31"
            depth={1}
          />
        ))}
        <Sheet
          d="M20 -70 Q-10 -110 -50 -90 L-30 -60 Z"
          fill="#7a4c31"
          depth={1}
        />
      </g>
    );
  };
  return (
    <>
      <AbsoluteFill style={{ background: "#141c40" }} />
      <PaperLayer>
        {/* the thick branch across the frame */}
        <Sheet
          d="M-100 1080 Q540 1020 1180 1060 L1180 1220 Q540 1180 -100 1240 Z"
          fill="#4a3423"
          depth={3}
        />
        {[200, 420, 700, 900].map((bx) => (
          <path
            key={bx}
            d={`M${bx} 1110 q30 20 60 6`}
            stroke="#3a281b"
            strokeWidth={8}
            fill="none"
          />
        ))}
        {/* Chhotu's yellow raincoat behind the knot */}
        <Sheet
          d="M300 600 Q540 540 780 600 L820 1100 L260 1100 Z"
          fill="#f59f00"
          depth={2}
        />
        <Sheet
          d="M480 600 L600 600 L580 1100 L500 1100 Z"
          fill="#fcc419"
          depth={1}
        />
        {/* the gamchha wraps: two loops getting tighter, then the knot */}
        <Sheet
          d={`M200 ${900 + 30 * (1 - tight)} Q540 ${980 - 40 * tight} 880 ${900 + 30 * (1 - tight)} L880 ${960 + 30 * (1 - tight)} Q540 ${1050 - 40 * tight} 200 ${960 + 30 * (1 - tight)} Z`}
          fill="#d9363e"
          depth={2}
        />
        <Sheet
          d={`M220 1090 Q540 ${1140 - 30 * tight} 860 1090 L860 1150 Q540 ${1200 - 30 * tight} 220 1150 Z`}
          fill="#c22b33"
          depth={2}
        />
        <Sheet
          d={circle(540, 990 - 30 * tight, 70 - 10 * tight)}
          fill="#b52630"
          depth={2}
        />
        {hand(-1)}
        {hand(1)}
        {/* strain lines on each yank */}
        {pull > 0.3 &&
          [-1, 1].map((sd) => (
            <g key={sd} opacity={pull}>
              {[0, 1, 2].map((k) => (
                <rect
                  key={k}
                  x={540 + sd * (430 + k * 40) - 20}
                  y={880 + k * 50}
                  width={40}
                  height={10}
                  rx={5}
                  fill="#fff"
                />
              ))}
            </g>
          ))}
      </PaperLayer>
    </>
  );
};
