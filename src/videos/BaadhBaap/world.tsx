// BaadhBaap world (house style v2, night storm palette): village huts, the big neem tree with a ladder and a radio, rain,
// lightning, umbrellas, the flood wall and the flooded morning, a sunrise.
import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { H, INK, W } from "../../lib/reel";

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg
    style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
    width={W}
    height={H}
  >
    {children}
  </svg>
);

/** Night storm sky (or a grey-pink dawn) with far village huts. */
export const StormSky: React.FC<{ dawn?: boolean; sunrise?: boolean }> = ({
  dawn,
  sunrise,
}) => (
  <>
    <AbsoluteFill
      style={{
        background: sunrise
          ? "linear-gradient(180deg,#ffb36b 0%,#ffd8a8 45%,#fff3bf 70%)"
          : dawn
            ? "linear-gradient(180deg,#7d8fb3 0%,#c9b6c9 55%,#e6d5c8 75%)"
            : "linear-gradient(180deg,#070b24 0%,#1b2754 55%,#2c3a6b 80%)",
      }}
    />
    <Svg>
      {sunrise && (
        <circle cx={760} cy={760} r={120} fill="#ffe066" opacity={0.95} />
      )}
      {/* heavy clouds */}
      {[0, 1, 2, 3].map((i) => (
        <g
          key={i}
          transform={`translate(${120 + i * 290} ${140 + (i % 2) * 90})`}
          opacity={sunrise ? 0.5 : 0.9}
        >
          <ellipse
            rx={190}
            ry={70}
            fill={sunrise ? "#fff" : dawn ? "#9aa6c2" : "#2a3460"}
          />
          <ellipse
            cx={90}
            cy={-40}
            rx={110}
            ry={70}
            fill={sunrise ? "#fff" : dawn ? "#a7b2cc" : "#323d6e"}
          />
        </g>
      ))}
      {/* far huts */}
      {[60, 250, 820, 980].map((x, i) => (
        <g key={i} transform={`translate(${x} 1060)`}>
          <rect
            x={-70}
            y={-90}
            width={140}
            height={90}
            fill={sunrise ? "#c0844f" : dawn ? "#6b5a5a" : "#151b3a"}
          />
          <path
            d="M-90 -90 L0 -160 L90 -90 Z"
            fill={sunrise ? "#8a6a2e" : dawn ? "#4f4545" : "#0f1430"}
          />
          {!dawn && !sunrise && (
            <rect
              x={-16}
              y={-60}
              width={30}
              height={30}
              fill="#ffd27a"
              opacity={0.7}
            />
          )}
        </g>
      ))}
    </Svg>
  </>
);

/** Muddy ground (or flood water up to `waterY`). */
export const Ground: React.FC<{ night?: boolean }> = ({ night = true }) => (
  <Svg>
    <rect
      x={0}
      y={1060}
      width={W}
      height={H - 1060}
      fill={night ? "#2b2a3a" : "#6e5236"}
    />
    {Array.from({ length: 8 }).map((_, i) => (
      <ellipse
        key={i}
        cx={80 + i * 140}
        cy={1500 + (i % 3) * 120}
        rx={70}
        ry={14}
        fill="#5a7bbf"
        opacity={night ? 0.35 : 0.5}
      />
    ))}
  </Svg>
);

/** The big neem tree: trunk at x 540, a long branch to the right at y ~760, a small radio hanging on a nail. */
export const NeemTree: React.FC<{
  x?: number;
  s?: number;
  radioGlow?: boolean;
  night?: boolean;
}> = ({ x = 540, s = 1, radioGlow, night = true }) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame / 9) * (night ? 3 : 1);
  const leaf = night
    ? ["#1e4d2b", "#24603a", "#2b6e43"]
    : ["#2f9e44", "#37b24d", "#40c057"];
  return (
    <Svg>
      <g
        transform={`translate(${x} 1720) scale(${s}) translate(${-540} -1720)`}
      >
        <path
          d="M480 1720 Q500 1200 520 700 L580 700 Q600 1200 640 1720 Z"
          fill={night ? "#3b2a1e" : "#6b4423"}
          stroke={INK}
          strokeWidth={10}
        />
        <g transform={`rotate(${sway} 560 760)`}>
          <path
            d="M560 790 Q700 760 880 720 L884 750 Q720 800 570 830 Z"
            fill={night ? "#3b2a1e" : "#6b4423"}
            stroke={INK}
            strokeWidth={8}
          />
          {[
            [540, 520, 240],
            [380, 600, 170],
            [720, 590, 190],
            [860, 680, 120],
            [560, 380, 170],
          ].map(([cx, cy, r], i) => (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={r}
              fill={leaf[i % 3]}
              stroke={INK}
              strokeWidth={8}
            />
          ))}
        </g>
        {/* radio on a nail */}
        <g transform="translate(470 1040)">
          <path d="M30 -60 L30 -20" stroke={INK} strokeWidth={5} />
          <rect
            x={-30}
            y={-24}
            width={120}
            height={78}
            rx={12}
            fill="#8b5e3c"
            stroke={INK}
            strokeWidth={7}
          />
          <circle
            cx={6}
            cy={16}
            r={20}
            fill="#343a40"
            stroke={INK}
            strokeWidth={4}
          />
          <rect
            x={40}
            y={0}
            width={40}
            height={16}
            rx={3}
            fill={radioGlow ? "#ffe066" : "#495057"}
          />
          {radioGlow && (
            <circle
              cx={60}
              cy={8}
              r={30}
              fill="#ffe066"
              opacity={0.25 + 0.15 * Math.sin(frame / 3)}
            />
          )}
        </g>
      </g>
    </Svg>
  );
};

export const Ladder: React.FC<{ x: number; top: number; bottom: number }> = ({
  x,
  top,
  bottom,
}) => (
  <Svg>
    <path
      d={`M${x - 40} ${bottom} L${x + 20} ${top} M${x + 40} ${bottom} L${x + 90} ${top}`}
      stroke={INK}
      strokeWidth={18}
    />
    <path
      d={`M${x - 40} ${bottom} L${x + 20} ${top} M${x + 40} ${bottom} L${x + 90} ${top}`}
      stroke="#a0522d"
      strokeWidth={9}
    />
    {Array.from({ length: 9 }).map((_, i) => {
      const t = (i + 0.5) / 9;
      const y = bottom + (top - bottom) * t;
      return (
        <path
          key={i}
          d={`M${x - 40 + 60 * t} ${y} L${x + 40 + 50 * t} ${y}`}
          stroke="#a0522d"
          strokeWidth={8}
        />
      );
    })}
  </Svg>
);

/** Red gamchha tying the boy to the branch. */
export const Gamchha: React.FC<{ x: number; y: number; s?: number }> = ({
  x,
  y,
  s = 1,
}) => (
  <Svg>
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        d="M-130 -10 Q0 40 130 -10"
        fill="none"
        stroke={INK}
        strokeWidth={34}
      />
      <path
        d="M-130 -10 Q0 40 130 -10"
        fill="none"
        stroke="#e03131"
        strokeWidth={22}
      />
      <path
        d="M-130 -10 Q0 40 130 -10"
        fill="none"
        stroke="#fff"
        strokeWidth={4}
        strokeDasharray="10 14"
      />
      <path
        d="M120 -10 l40 60 l-20 6 Z"
        fill="#e03131"
        stroke={INK}
        strokeWidth={5}
      />
    </g>
  </Svg>
);

/** Rain streaks over everything (screen space). */
export const Rain: React.FC<{ amount?: number }> = ({ amount = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <Svg>
      {Array.from({ length: Math.round(90 * amount) }).map((_, i) => {
        const x0 = random(`rx${i}`) * (W + 300) - 150;
        const sp = 40 + random(`rs${i}`) * 30;
        const y = ((random(`ry${i}`) * H + frame * sp) % (H + 200)) - 100;
        return (
          <path
            key={i}
            d={`M${x0 + (y / H) * -60} ${y} l-12 50`}
            stroke="#c5d6ff"
            strokeWidth={3}
            opacity={0.55}
          />
        );
      })}
    </Svg>
  );
};

/** Lightning: a bolt + a white flash on the given frames. */
export const Lightning: React.FC<{ at: number[] }> = ({ at }) => {
  const frame = useCurrentFrame();
  const hit = at.find((f) => frame >= f && frame < f + 8);
  if (hit === undefined) return null;
  const t = frame - hit;
  const k = t < 2 ? 1 : 1 - (t - 2) / 6;
  const bx = 200 + random(`lb${hit}`) * 680;
  return (
    <>
      <AbsoluteFill
        style={{
          background: "#e7ecff",
          opacity: 0.55 * k,
          mixBlendMode: "screen",
        }}
      />
      <Svg>
        <path
          d={`M${bx} 0 L${bx - 40} 180 L${bx + 20} 200 L${bx - 50} 420`}
          fill="none"
          stroke="#fff"
          strokeWidth={10}
          opacity={k}
        />
      </Svg>
    </>
  );
};

/** Umbrella held above a character's head at (x, y). */
export const Umbrella: React.FC<{
  x: number;
  y: number;
  c: string;
  s?: number;
}> = ({ x, y, c, s = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <Svg>
      <g
        transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(frame / 8 + x) * 4})`}
      >
        <path d="M0 0 L0 220" stroke={INK} strokeWidth={10} />
        <path
          d="M-200 0 Q0 -170 200 0 Q150 -20 100 0 Q50 -20 0 0 Q-50 -20 -100 0 Q-150 -20 -200 0 Z"
          fill={c}
          stroke={INK}
          strokeWidth={9}
          strokeLinejoin="round"
        />
      </g>
    </Svg>
  );
};

/** The flood: a wall of water rushing in from the left, then rising to `level`. */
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
  const wave = (k: number) =>
    Array.from({ length: 12 })
      .map((_, i) => `L${i * 100} ${top + Math.sin(frame / 4 + i + k) * 18}`)
      .join(" ");
  return (
    <Svg>
      <clipPath id="floodClip">
        <rect x={-100} y={0} width={front + 100} height={H} />
      </clipPath>
      <g clipPath="url(#floodClip)">
        <path
          d={`M0 ${H} ${wave(0)} L1100 ${H} Z`}
          fill="#3d5a99"
          opacity={0.92}
        />
        <path
          d={`M0 ${H} ${wave(2)} L1100 ${H} Z`}
          fill="#5c7cc4"
          opacity={0.5}
          transform="translate(0 40)"
        />
        {Array.from({ length: 10 }).map((_, i) => (
          <ellipse
            key={i}
            cx={(i * 130 + frame * 6) % 1200}
            cy={top + 30 + (i % 3) * 60}
            rx={50}
            ry={8}
            fill="#dbe4ff"
            opacity={0.5}
          />
        ))}
      </g>
      {t < 16 && (
        <path
          d={`M${front} ${top - 120} Q${front + 60} ${top - 60} ${front} ${H}`}
          fill="none"
          stroke="#e7f5ff"
          strokeWidth={30}
          opacity={0.8}
        />
      )}
    </Svg>
  );
};

/** Still flood water (morning). */
export const FloodWater: React.FC<{ level: number }> = ({ level }) => {
  const frame = useCurrentFrame();
  return (
    <Svg>
      <path
        d={`M0 ${H} ${Array.from({ length: 12 })
          .map((_, i) => `L${i * 100} ${level + Math.sin(frame / 10 + i) * 8}`)
          .join(" ")} L1100 ${H} Z`}
        fill="#6d83b5"
        opacity={0.95}
      />
      {Array.from({ length: 8 }).map((_, i) => (
        <ellipse
          key={i}
          cx={(i * 150 + frame * 1.5) % 1200}
          cy={level + 60 + (i % 3) * 140}
          rx={70}
          ry={8}
          fill="#dbe4ff"
          opacity={0.45}
        />
      ))}
    </Svg>
  );
};

/** A hut roof sticking out of the water, at (x, y) = roof base centre. */
export const RoofTop: React.FC<{ x: number; y: number; w?: number }> = ({
  x,
  y,
  w = 260,
}) => (
  <Svg>
    <path
      d={`M${x - w / 2} ${y} L${x} ${y - w * 0.45} L${x + w / 2} ${y} Z`}
      fill="#8a6a2e"
      stroke={INK}
      strokeWidth={8}
      strokeLinejoin="round"
    />
    <rect
      x={x - w / 2 + 10}
      y={y}
      width={w - 20}
      height={50}
      fill="#a87447"
      stroke={INK}
      strokeWidth={6}
    />
  </Svg>
);

/** Big radio close-up with sound waves. */
export const BigRadio: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const frame = useCurrentFrame();
  return (
    <Svg>
      <g transform={`translate(${x} ${y}) rotate(${Math.sin(frame / 12) * 2})`}>
        {[0, 1, 2].map((i) => {
          const r = 180 + ((frame * 3 + i * 40) % 120);
          return (
            <path
              key={i}
              d={`M${r * 0.9} ${-r * 0.5} Q${r * 1.1} 0 ${r * 0.9} ${r * 0.5}`}
              fill="none"
              stroke="#ffe066"
              strokeWidth={10}
              opacity={1 - (r - 180) / 120}
            />
          );
        })}
        <rect
          x={-200}
          y={-130}
          width={400}
          height={260}
          rx={36}
          fill="#8b5e3c"
          stroke={INK}
          strokeWidth={12}
        />
        <circle
          cx={-80}
          cy={10}
          r={80}
          fill="#343a40"
          stroke={INK}
          strokeWidth={8}
        />
        {Array.from({ length: 5 }).map((_, i) => (
          <path
            key={i}
            d={`M-140 ${-40 + i * 25} L-20 ${-40 + i * 25}`}
            stroke="#495057"
            strokeWidth={6}
          />
        ))}
        <rect
          x={40}
          y={-60}
          width={130}
          height={50}
          rx={8}
          fill="#ffe066"
          stroke={INK}
          strokeWidth={6}
        />
        <path
          d={`M${60 + (frame % 60)} -58 L${60 + (frame % 60)} -12`}
          stroke="#e03131"
          strokeWidth={4}
        />
        <circle
          cx={80}
          cy={60}
          r={24}
          fill="#ced4da"
          stroke={INK}
          strokeWidth={6}
        />
        <circle
          cx={140}
          cy={60}
          r={24}
          fill="#ced4da"
          stroke={INK}
          strokeWidth={6}
        />
        <path d="M-120 -130 L-40 -230" stroke={INK} strokeWidth={10} />
      </g>
    </Svg>
  );
};
