// Scenes 7-12: lekin ruko -> bank rent/EMI -> marketing street -> 3 shaadiyan -> revenue towers -> receipt printer
import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import {
  Bulb, Char, CoinTower, Dust, Ground, LOOKS, Marigold, P, RB, Sign, Stack, Tree, V3, camAt, clamp, drop, eout, gCone, gCyl,
  gSphere, gTorus, lerp, pop, prog, project, textTex,
} from "./kit";
import { FlyNote, SceneProps } from "./scenesA";
import { Stage } from "./stage";
import { Chip, Pill, W } from "./ui";

const useL = (from: number) => (l: number, w: string, n = 1) => W(l, w, n) - from;

// ---------------- S07: LEKIN RUKO! a barrier slams down between Uncle and the money ----------------
export const S07: React.FC<SceneProps> = ({ from }) => {
  const f = useCurrentFrame();
  const L = useL(from);
  const tRuko = L(8, "ruko"), tPura = L(8, "pura");
  const c = camAt(
    f,
    [
      { f: -20, p: [2.6, 2.3, 5.0], t: [0, 1.5, 0], fov: 38 },
      { f: tRuko, p: [2.0, 2.1, 4.3], t: [0, 1.5, 0], fov: 38 },
      { f: 200, p: [1.2, 1.7, 3.6], t: [-0.2, 1.6, 0], fov: 38 },
    ],
    0.04,
    [{ at: tRuko + 6, amp: 0.25 }],
  );
  const barAng = f < tRuko ? Math.PI / 2.2 : lerp(Math.PI / 2.2, 0, Math.min(1, (f - tRuko) / 6)) + (f > tRuko + 6 ? Math.sin((f - tRuko - 6) / 2) * 0.06 * Math.max(0, 1 - (f - tRuko - 6) / 20) : 0);
  const reach = f < tRuko ? prog(f, 0, tRuko, eout) : 0;
  const red = f > tRuko ? 0.35 + 0.1 * Math.sin(f / 4) : 0;
  return (
    <Stage
      c={c}
      sky={["#1b1f4b", "#1b1f4b"]}
      light={f > tRuko ? "red" : "night"}
      keyDir={[3, 8, 5]}
      span={6}
      wash="#ff2d55"
      washO={red * 0.5}
      flash={1}
      overlay={
        <>
          <Chip at={0} text="LEKIN RUKO!" x={960} y={130} size={110} color="#ff5a6e" rot={-3} />
          <Chip at={tPura} text="PURA PROFIT NAHI" x={960} y={950} size={74} color="#ffffff" bg="#c81e3a" />
        </>
      }
    >
      <Ground c="#262a55" />
      <RB w={12} h={5} d={0.3} c="#2e346a" p={[0, 0, -2.5]} />
      <P g={gCyl(1)} c="#333" p={[0, 4.2, 0]} s={[0.02, 1.6, 0.02]} />
      <Bulb p={[0, 3.3, 0]} c={f > tRuko ? "#ff6a6a" : "#ffd59a"} i={2.4} />
      {/* small table with the 68,000 */}
      <P g={gCyl(1)} c="#7b4a2a" p={[0.6, 0.45, 0.6]} s={[0.8, 0.9, 0.8]} o={0.03} />
      <Stack n={4} p={[0.6, 0.92, 0.6]} s={0.85} />
      {/* boom barrier */}
      <group position={[-0.6, 0, 1.5]}>
        <RB w={0.35} h={1.4} d={0.35} c="#3a3f4a" o={0.03} />
        <group position={[0, 1.25, 0]} rotation={[0, 0, -barAng]}>
          {Array.from({ length: 6 }).map((_, i) => (
            <RB key={i} w={0.45} h={0.16} d={0.16} c={i % 2 ? "#ffffff" : "#c81e3a"} p={[0.25 + i * 0.45, -0.08, 0]} o={0.02} rad={0.04} />
          ))}
        </group>
      </group>
      <Dust p={[1.4, 0.9, 1.5]} f={f} a={tRuko + 6} d={26} n={12} s={0.9} c="#ffb0b0" />
      <Char
        look={LOOKS.uncle}
        f={f}
        p={[-1.0 + (f > tRuko ? -0.35 * prog(f, tRuko, 8, eout) : 0), 0, -0.3]}
        ry={0.65}
        e={f > tRuko ? "shock" : "smirk"}
        eyeLook={f > tRuko ? [0, 0] : [0.6, -0.5]}
        pose={{
          armR: f > tRuko ? [0.4, 2.4] : [0.5 + reach * 0.9, 0.2],
          armL: f > tRuko ? [0.4, 2.4] : [0.3, 0.3],
          lean: f > tRuko ? -0.12 : 0.15 * reach,
          jump: f > tRuko && f < tRuko + 20 ? Math.sin(((f - tRuko) / 20) * Math.PI) * 0.35 : 0,
        }}
        seed={5}
      />
    </Stage>
  );
};

// ---------------- S08a: bank counter - mahine ka rent, loan EMI ----------------
export const S08a: React.FC<SceneProps> = ({ from }) => {
  const f = useCurrentFrame();
  const L = useL(from);
  const tMahine = L(9, "mahine"), tRent = L(9, "rent"), tLoan = L(9, "loan");
  const c = camAt(f, [
    { f: -20, p: [3.6, 2.6, 5.4], t: [-0.1, 1.5, -0.4], fov: 42 },
    { f: tLoan, p: [3.0, 2.4, 4.8], t: [0.0, 1.5, -0.5], fov: 40 },
    { f: 210, p: [2.6, 2.3, 4.4], t: [0.0, 1.5, -0.5], fov: 40 },
  ]);
  const stamp = f > tLoan - 10 && f < tLoan + 16 ? Math.max(0, Math.sin(((f - tLoan + 10) / 26) * Math.PI)) : 0;
  const pages = Math.min(6, Math.max(0, Math.floor((f - tMahine) / 5)));
  const rentIn = prog(f, tRent - 4, 16, eout);
  return (
    <Stage
      c={c}
      sky={["#e6eef7", "#e6eef7"]}
      light="studio"
      keyDir={[-3, 9, 6]}
      span={8}
      flash={1}
      overlay={
        <>
          <Chip at={tRent} text="RENT" x={720} y={130} size={92} color="#ffd24a" />
          <Chip at={tLoan} text="LOAN EMI" x={1170} y={130} size={92} color="#ffffff" bg="#2e5bc9" />
        </>
      }
    >
      <Ground c="#cfd6df" />
      {/* checker floor tiles */}
      {Array.from({ length: 36 }).map((_, i) => (
        <RB key={i} w={1.4} h={0.01} d={1.4} c={(i + Math.floor(i / 6)) % 2 ? "#e8edf3" : "#b8c2cf"} p={[((i % 6) - 2.5) * 1.5, 0, (Math.floor(i / 6) - 2.5) * 1.5]} rad={0.004} />
      ))}
      <RB w={14} h={5} d={0.3} c="#dfe8f2" p={[0, 0, -3.2]} />
      <Sign text="LOAN EMI" w={2.4} h={0.6} p={[-2.4, 2.3, -3.0]} bg="#2e5bc9" fg="#ffffff" />
      {/* counter + glass */}
      <RB w={4.6} h={1.1} d={0.9} c="#2e5bc9" p={[0.6, 0, -0.6]} o={0.035} />
      <RB w={4.8} h={0.08} d={1.0} c="#f3f3f3" p={[0.6, 1.1, -0.6]} o={0.02} />
      <RB w={4.6} h={1.3} d={0.05} c="#bfe6ff" p={[0.6, 1.2, -0.62]} m={{ op: 0.25, r: 0.05 }} />
      <RB w={1.2} h={0.08} d={0.05} c="#9aa6b2" p={[0.6, 1.2, -0.6]} />
      {/* desk calendar - pages fly on "mahine" */}
      <group position={[2.2, 1.18, -0.45]} rotation={[0, -0.4, 0]}>
        <RB w={0.7} h={0.7} d={0.12} c="#ffffff" o={0.02} />
        <RB w={0.7} h={0.16} d={0.13} c="#c81e3a" p={[0, 0.56, 0]} />
        {Array.from({ length: pages }).map((_, i) => {
          const t = clamp((f - tMahine - i * 5) / 24);
          return t < 1 ? <RB key={i} w={0.66} h={0.5} d={0.01} c="#fffdf5" p={[t * 0.8, 0.05 + t * 1.4, 0.1 + t * 0.5]} r={[t * 2, t * 3, t]} o={0.01} /> : null;
        })}
      </group>
      {/* rent paper slides in */}
      <group position={[lerp(-1.2, 0.2, rentIn), 1.16, -0.3]} rotation={[0, 0.2, 0]} scale={rentIn > 0 ? 1 : 0}>
        <RB w={0.6} h={0.01} d={0.8} c="#fffdf5" o={0.012} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} scale={[0.56, 0.3, 1]}>
          <planeGeometry args={[1, 1]} />
          <meshStandardMaterial map={textTex("RENT", { bg: "#fffdf5", fg: "#c81e3a", w: 512, h: 256 })} />
        </mesh>
      </group>
      {/* EMI paper + stamp */}
      <group position={[0.9, 1.16, -0.7]}>
        <RB w={0.7} h={0.01} d={0.5} c="#fffdf5" o={0.012} />
        {f > tLoan ? (
          <mesh rotation={[-Math.PI / 2, 0, 0.2]} position={[0, 0.013, 0]} scale={[0.6, 0.3, 1]}>
            <planeGeometry args={[1, 1]} />
            <meshStandardMaterial map={textTex("EMI", { bg: "#fffdf5", fg: "#c81e3a", border: "#c81e3a", w: 512, h: 256 })} />
          </mesh>
        ) : null}
      </group>
      <group position={[0.9, 1.3 + (1 - stamp) * 0.45, -0.7]}>
        <P g={gCyl(1)} c="#c81e3a" s={[0.13, 0.1, 0.13]} o={0.015} />
        <P g={gCyl(1)} c="#7a5236" p={[0, 0.2, 0]} s={[0.04, 0.3, 0.04]} />
        <P g={gSphere()} c="#5a1626" p={[0, 0.38, 0]} s={0.08} o={0.015} />
      </group>
      <Dust p={[0.9, 1.18, -0.7]} f={f} a={tLoan + 3} d={16} n={7} s={0.35} c="#ffd0d0" />
      {/* notes slide from uncle to clerk */}
      {Array.from({ length: 4 }).map((_, i) => (
        <FlyNote key={i} f={f} s={tLoan + 14 + i * 5} d={22} a={[-0.6, 1.4, 0.4]} b={[1.2, 1.3, -1.3]} arc={0.6} i={i} />
      ))}
      <Char
        look={LOOKS.clerk}
        f={f}
        p={[0.9, 0, -1.6]}
        ry={-0.15}
        e={f > tLoan ? "smirk" : "neutral"}
        pose={{ armR: [0.9 + stamp * 0.7, 0.1], armL: [0.5, 0.2], nod: stamp * 0.15 }}
        seed={11}
      />
      <Char
        look={LOOKS.uncle}
        f={f}
        p={[-1.0, 0, 0.5]}
        ry={1.5}
        e={f > tLoan + 10 ? "worry" : "neutral"}
        pose={{ armR: f > tLoan + 8 ? [1.3, 0.1] : undefined }}
        seed={5}
      />
    </Stage>
  );
};

// ---------------- S08b: marketing auto + hoarding, fixed kharch bills rain ----------------
const Auto: React.FC<{ p: V3; f: number; ry?: number }> = ({ p, f, ry = 0 }) => {
  const bump = Math.abs(Math.sin(f / 4)) * 0.03;
  return (
    <group position={[p[0], p[1] + bump, p[2]]} rotation={[0, ry, 0]}>
      <RB w={1.9} h={0.55} d={1.1} c="#1fa463" p={[0, 0.3, 0]} o={0.03} rad={0.15} />
      <RB w={1.6} h={0.12} d={1.2} c="#f2c230" p={[-0.1, 1.45, 0]} o={0.03} rad={0.05} />
      <RB w={1.65} h={0.6} d={1.15} c="#1b1f4b" p={[-0.12, 0.85, 0]} o={0.03} rad={0.25} m={{ op: 0.0001 }} />
      {[
        [-0.85, 0.5],
        [-0.85, -0.5],
        [0.6, 0.5],
        [0.6, -0.5],
      ].map(([x, z], i) => (
        <RB key={i} w={0.07} h={0.6} d={0.07} c="#1b1f4b" p={[x, 0.85, z]} />
      ))}
      <RB w={0.5} h={0.7} d={0.9} c="#f2c230" p={[0.85, 0.3, 0]} o={0.03} rad={0.12} />
      {[
        [0.95, 0],
        [-0.6, 0.6],
        [-0.6, -0.6],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0.22, z]} rotation={[Math.PI / 2, -f * 0.3, 0]}>
          <P g={gCyl(1)} c="#1b1b22" s={[0.22, 0.14, 0.22]} o={0.02} />
        </group>
      ))}
      {/* loudspeaker cone + banner */}
      <group position={[-0.2, 1.75, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <P g={gCone()} c="#e8e8e8" s={[0.22, 0.45, 0.22]} o={0.02} />
      </group>
      <Sign text="MARRIAGE HALL" w={1.6} h={0.4} p={[-0.1, 0.95, 0.6]} bg="#7a1f3d" fg="#ffd24a" border="#ffd24a" />
      {/* sound rings */}
      {[0, 1, 2].map((k) => {
        const t = ((f + k * 12) % 36) / 36;
        return <P key={k} g={gTorus(0.05)} c="#ffffff" p={[0.3 + t * 1.2, 1.75, 0]} r={[0, Math.PI / 2, 0]} s={0.2 + t * 0.4} m={{ op: 0.8 * (1 - t) }} shadow={false} />;
      })}
    </group>
  );
};
const House: React.FC<{ p: V3; c: string; roof: string; h?: number }> = ({ p, c, roof, h = 2.6 }) => (
  <group position={p}>
    <RB w={2.4} h={h} d={2} c={c} o={0.03} />
    <RB w={2.6} h={0.2} d={2.2} c={roof} p={[0, h, 0]} o={0.03} />
    <RB w={0.7} h={1.2} d={0.05} c="#7a5236" p={[-0.5, 0, 1.01]} />
    <RB w={0.6} h={0.6} d={0.05} c="#9fd3f2" p={[0.6, h * 0.55, 1.01]} o={0.015} />
  </group>
);
export const S08b: React.FC<SceneProps> = ({ from }) => {
  const f = useCurrentFrame();
  const L = useL(from);
  const tFixed = L(9, "fixed"), tKharch = L(9, "kharch");
  const ax = lerp(-6, 3.5, f / 210);
  const c = camAt(f, [
    { f: -20, p: [-6.5, 2.6, 7.5], t: [-5.5, 1.2, 0], fov: 40 },
    { f: 95, p: [-1.5, 2.8, 7.5], t: [-0.6, 1.4, 0], fov: 40 },
    { f: 210, p: [1.2, 3.6, 7.6], t: [1.0, 1.0, 1.2], fov: 42 },
  ]);
  const hb = project(c, [0, 4.6, -2.4]);
  return (
    <Stage
      c={c}
      sky={["#6fb7ea", "#cfeafa"]}
      fog={["#d6ecf7", 18, 55]}
      light="day"
      keyDir={[6, 10, 5]}
      span={14}
      overlay={
        <>
          <Pill at={0} text="MARKETING" x={hb.x} y={hb.y} dot="#2e5bc9" size={44} />
          <Chip at={tFixed} text="FIXED KHARCH" x={960} y={950} size={84} color="#ffffff" bg="#c81e3a" />
        </>
      }
    >
      <Ground c="#8cc56a" />
      <RB w={60} h={0.04} d={3} c="#3a3f4a" p={[0, 0, 1.6]} rad={0.01} />
      {Array.from({ length: 14 }).map((_, i) => (
        <RB key={i} w={1.2} h={0.05} d={0.12} c="#efe6c8" p={[-26 + i * 4, 0, 1.6]} rad={0.01} />
      ))}
      <RB w={60} h={0.12} d={1.2} c="#d9c4a0" p={[0, 0, -0.6]} rad={0.02} />
      {/* hoarding */}
      <group position={[0, 0, -2.4]}>
        {[-1.6, 1.6].map((x) => (
          <RB key={x} w={0.15} h={3} d={0.15} c="#5d6a77" p={[x, 0, 0]} />
        ))}
        <Sign text={"MARRIAGE HALL"} w={4.2} h={1.5} p={[0, 3.6, 0.1]} bg="#f2c230" fg="#7a1f3d" border="#7a1f3d" />
      </group>
      <House p={[-8, 0, -4]} c="#f6c89f" roof="#e2683c" />
      <House p={[-5, 0, -4.5]} c="#9fd3f2" roof="#2e5bc9" h={3.2} />
      <House p={[5, 0, -4.2]} c="#f7a8b8" roof="#c81e3a" />
      <House p={[8, 0, -4]} c="#d6efb0" roof="#1fa463" h={3.4} />
      <Tree p={[-3, 0, -2.5]} f={f} />
      <Tree p={[3.2, 0, -2.8]} f={f} s={1.1} />
      <Auto p={[ax, 0, 1.6]} f={f} />
      <Dust p={[ax - 1.1, 0, 1.6]} f={f} a={Math.floor(f / 12) * 12} d={12} n={4} s={0.4} />
      {/* bills rain on "fixed kharch" into a pile */}
      {Array.from({ length: 16 }).map((_, i) => {
        const a = tFixed + i * 3;
        if (f < a) return null;
        const h = drop(f, a, 22, 5);
        const x = 1.2 + ((i * 37) % 10) / 10 - 0.5, z = 3.4 + ((i * 53) % 10) / 12 - 0.4;
        return (
          <group key={i} position={[x, 0.05 + h + (h < 0.01 ? i * 0.012 : 0), z]} rotation={[h > 0.01 ? Math.sin(f / 5 + i) * 0.6 : 0, i * 0.7, h > 0.01 ? Math.cos(f / 6 + i) : 0]}>
            <RB w={0.55} h={0.01} d={0.75} c={i % 3 ? "#fffdf5" : "#ffe1e1"} o={0.01} />
            <RB w={0.4} h={0.012} d={0.05} c="#c81e3a" p={[0, 0, -0.2]} />
            <RB w={0.3} h={0.012} d={0.04} c="#9aa6b2" p={[-0.05, 0, 0]} />
          </group>
        );
      })}
      <Char
        look={LOOKS.uncle}
        f={f}
        p={[1.6, 0, 3.7]}
        ry={-0.6}
        e={f > tKharch ? "worry" : "neutral"}
        eyeLook={f > tFixed ? [-0.6, -0.4] : [0, 0]}
        pose={{ armR: f > tKharch ? [2.6, 0.3] : undefined, armL: f > tKharch ? [2.6, 0.3] : undefined, tilt: f > tKharch ? Math.sin(f / 6) * 0.1 : 0 }}
        seed={5}
      />
    </Stage>
  );
};

// ---------------- S09: giant calendar, 3 shaadiyan ----------------
export const S09: React.FC<SceneProps> = ({ from }) => {
  const f = useCurrentFrame();
  const L = useL(from);
  const tMahine = L(10, "mahine"), tTeen = L(10, "teen"), tShaadi = L(10, "shaadiyan");
  const c = camAt(f, [
    { f: -20, p: [-4.5, 1.6, 6.5], t: [-1.5, 2.2, 0], fov: 42 },
    { f: tMahine + 20, p: [-1.0, 2.0, 7.0], t: [0, 2.3, 0], fov: 42 },
    { f: 180, p: [1.8, 2.6, 6.6], t: [0.3, 2.4, 0], fov: 40 },
  ]);
  const picks = [8, 17, 26];
  return (
    <Stage
      c={c}
      sky={["#9fd3f2", "#e9f6ff"]}
      light="day"
      keyDir={[3, 8, 8]}
      span={8}
      flash={-1}
      overlay={<Chip at={tTeen} text="3 SHAADIYAN" x={960} y={120} size={96} color="#ffd24a" />}
    >
      <Ground c="#f3e6cf" />
      {/* calendar board */}
      <RB w={7.6} h={5.2} d={0.3} c="#ffffff" p={[0, 0, -0.4]} o={0.04} />
      <RB w={7.6} h={0.9} d={0.34} c="#c81e3a" p={[0, 4.4, -0.4]} o={0.04} />
      {[-2.5, 2.5].map((x) => (
        <P key={x} g={gTorus(0.15)} c="#9aa6b2" p={[x, 5.35, -0.4]} r={[0, Math.PI / 2, 0]} s={0.25} m={{ m: 0.7, r: 0.3 }} />
      ))}
      {Array.from({ length: 30 }).map((_, i) => {
        const col = i % 7, row = Math.floor(i / 7);
        const k = picks.indexOf(i);
        const a = k >= 0 ? tTeen + k * 9 : 0;
        const out = k >= 0 ? pop(f, a, 14) : 0;
        const base: V3 = [(col - 3) * 1.0, 3.5 - row * 0.85, -0.2];
        return (
          <group key={i} position={[base[0], base[1], base[2] + out * 0.6]} scale={1 + out * 0.15}>
            <RB w={0.86} h={0.7} d={0.12} c={k >= 0 && f >= a ? "#ffe9a0" : "#f4f1ea"} o={0.015} base={false} m={k >= 0 && f >= a ? { e: "#ffd24a", ei: 0.5 } : undefined} />
            {k >= 0 && f >= a ? (
              <group position={[0, 0, 0.1]}>
                <P g={gTorus(0.25)} c="#f2c230" p={[-0.12, 0, 0]} s={0.16} m={{ m: 0.8, r: 0.25 }} o={0.01} />
                <P g={gTorus(0.25)} c="#f2c230" p={[0.12, 0, 0]} s={0.16} m={{ m: 0.8, r: 0.25 }} o={0.01} />
                <P g={gTorus(0.05)} c="#c81e3a" s={[0.4, 0.33, 0.3]} shadow={false} />
              </group>
            ) : null}
          </group>
        );
      })}
      {picks.map((p, k) => (
        <Dust key={k} p={[((p % 7) - 3) * 1.0, 3.5 - Math.floor(p / 7) * 0.85 - 0.3, 0.5]} f={f} a={tTeen + k * 9} d={20} n={8} s={0.5} c="#ffe28a" />
      ))}
      <Marigold a={[-3.8, 4.95, -0.2]} b={[3.8, 4.95, -0.2]} n={26} sag={0.3} />
      <Char
        look={LOOKS.uncle}
        f={f}
        p={[2.5, 0, 1.9]}
        ry={-0.7}
        e={f > tShaadi ? "happy" : "neutral"}
        pose={{ armR: f > tTeen ? [1.6, -0.5] : undefined }}
        eyeLook={[-0.6, 0.4]}
        seed={5}
      />
    </Stage>
  );
};

// ---------------- S10a: three revenue towers = 2,64,000 ----------------
export const S10a: React.FC<SceneProps> = ({ from }) => {
  const f = useCurrentFrame();
  const L = useL(from);
  const tRev = L(11, "revenue"), tDo = L(11, "do");
  const c = camAt(f, [
    { f: -20, p: [4.5, 1.2, 6.5], t: [0, 1.5, 0], fov: 40 },
    { f: tDo, p: [2.4, 1.0, 6.0], t: [0, 1.9, 0], fov: 40 },
    { f: 200, p: [0.8, 1.1, 5.6], t: [0, 2.0, 0], fov: 40 },
  ]);
  const xs = [-1.8, 0, 1.8];
  const hs = xs.map((_, i) => 2.4 * prog(f, i * 12, 40, eout));
  const merge = prog(f, tDo - 10, 20, eout);
  const top = project(c, [2.7, 2.9, 0]);
  return (
    <Stage
      c={c}
      sky={["#141a4a", "#2a3570"]}
      light="studio"
      keyDir={[2, 9, 6]}
      span={7}
      flash={1}
      overlay={
        <>
          <Chip at={tRev} text="KUL REVENUE" x={960} y={120} size={88} />
          <Pill at={tDo} text="₹2,64,000" x={top.x} y={top.y} dot="#1fa463" size={56} />
        </>
      }
    >
      <Ground c="#1f2560" />
      <P g={gCyl(1, 48)} c="#2e5bc9" p={[0, 0.1, 0]} s={[3.6, 0.2, 3.6]} o={0.04} />
      {/* spotlights */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 2.2, 4.0, -1]} rotation={[0, 0, s * 0.45]} geometry={gCone()} scale={[1.3, 6, 1.3]}>
          <meshBasicMaterial color="#bfe0ff" transparent opacity={0.07} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {xs.map((x, i) => (
        <group key={i} position={[lerp(x, x * 0.42, merge), 0.2, 0]}>
          <CoinTower h={hs[i]} s={1.6} c="#1fa463" />
          <Dust p={[0, 0, 0]} f={f} a={i * 12} d={24} n={6} s={0.5} c="#bdf5c9" />
        </group>
      ))}
      {f > tDo ? (
        <mesh position={[0, 2.2, 0]} geometry={gSphere()} scale={[2.2 + Math.sin(f / 8) * 0.05, 2.2, 1.4]}>
          <meshBasicMaterial color="#7CFF9B" transparent opacity={0.08 * prog(f, tDo, 10)} depthWrite={false} />
        </mesh>
      ) : null}
    </Stage>
  );
};

// ---------------- S10b: receipt printer: event kharch 60,000 + fixed kharch 1,20,000 ----------------
export const S10b: React.FC<SceneProps> = ({ from }) => {
  const f = useCurrentFrame();
  const L = useL(from);
  const tSaath = L(12, "saath"), tFixed = L(13, "fixed"), tEk = L(13, "ek");
  const stage = f >= tEk ? 2 : f >= tSaath ? 1 : 0;
  const tex = useMemo(
    () => [
      textTex("\n\n\n", { bg: "#fffdf5", w: 512, h: 900 }),
      textTex("EVENT KA KHARCH\n₹60,000\n\n", { bg: "#fffdf5", fg: "#c81e3a", w: 512, h: 900, size: 62 }),
      textTex("EVENT KA KHARCH\n₹60,000\nFIXED KHARCH\n₹1,20,000", { bg: "#fffdf5", fg: "#c81e3a", w: 512, h: 900, size: 62 }),
    ],
    [],
  );
  const out = clamp(0.25 + prog(f, tSaath - 20, 30) * 0.4 + prog(f, tEk - 20, 30) * 0.4, 0, 1.05);
  const c = camAt(f, [
    { f: -20, p: [-1.6, 2.6, 3.6], t: [0, 1.6, 0], fov: 38 },
    { f: tSaath, p: [-0.8, 2.4, 3.0], t: [0, 1.9, 0.1], fov: 36 },
    { f: tFixed - 10, p: [1.2, 2.3, 3.4], t: [0.4, 1.8, 0], fov: 38 },
    { f: 400, p: [1.7, 2.3, 4.8], t: [0.5, 1.7, 0], fov: 40 },
  ]);
  const rp = project(c, [0, 1.2 + out * 1.6, 0.25]);
  return (
    <Stage
      c={c}
      sky={["#2a3570", "#2a3570"]}
      light="warm"
      keyDir={[-2, 8, 6]}
      span={6}
      flash={-1}
      overlay={
        <>
          <Chip at={0} text="EVENT KA KHARCH" x={960} y={110} size={76} />
          <Pill at={tSaath} out={tFixed - 2} text="₹60,000" x={rp.x + 260} y={rp.y + 120} dot="#c81e3a" size={50} />
          <Chip at={tFixed} text="FIXED KHARCH" x={960} y={200} size={76} color="#ffd24a" />
          <Pill at={tEk} text="₹1,20,000" x={rp.x + 280} y={rp.y + 220} dot="#c81e3a" size={54} />
        </>
      }
    >
      <Ground c="#5a3a2a" />
      <RB w={10} h={5} d={0.3} c="#3a3f6a" p={[0, 0, -2.2]} />
      {/* desk */}
      <RB w={4.4} h={1.0} d={1.8} c="#7b4a2a" p={[0.4, 0, 0]} o={0.035} />
      <RB w={4.6} h={0.08} d={2.0} c="#c98d52" p={[0.4, 1.0, 0]} o={0.03} />
      {/* printer */}
      <group position={[0, 1.08, 0]}>
        <RB w={1.1} h={0.55} d={0.8} c="#e8e8e8" o={0.03} rad={0.12} />
        <RB w={0.8} h={0.04} d={0.08} c="#222" p={[0, 0.55, 0.15]} />
        <P g={gSphere()} c="#38ff8a" p={[0.4, 0.4, 0.41]} s={0.04} m={{ e: "#38ff8a", ei: 1.5 }} shadow={false} />
        <mesh position={[0, 0.55 + out * 0.8, 0.17]} rotation={[-0.15, 0, 0]} scale={[0.72, out * 1.6, 1]} castShadow>
          <planeGeometry args={[1, 1]} />
          <meshStandardMaterial map={tex[stage]} side={THREE.DoubleSide} roughness={0.8} />
        </mesh>
      </group>
      {/* cash box losing notes into a red bin */}
      <RB w={0.9} h={0.4} d={0.6} c="#1fa463" p={[-1.3, 1.08, 0.2]} o={0.025} />
      <Stack n={3} p={[-1.3, 1.2, 0.2]} s={0.6} frac={1 - prog(f, tEk, 40) * 0.7} />
      {Array.from({ length: 12 }).map((_, i) => (
        <FlyNote key={i} f={f} s={(i < 4 ? tSaath : tEk) + (i % 8) * 4} d={22} a={[-1.3, 1.5, 0.2]} b={[-2.2, 0.3, 1.4]} arc={0.8} i={i} />
      ))}
      <group position={[-2.2, 0, 1.4]}>
        <P g={gCyl(0.85)} c="#c81e3a" p={[0, 0.35, 0]} s={[0.4, 0.7, 0.4]} o={0.025} />
      </group>
      <Char
        look={LOOKS.uncle}
        f={f}
        p={[1.6, 0, -0.9]}
        ry={-0.5}
        e={f > tEk ? "shock" : f > tSaath ? "worry" : "neutral"}
        eyeLook={[-0.8, -0.3]}
        pose={{ armR: f > tEk ? [2.6, 0.2] : undefined, armL: f > tEk ? [2.6, 0.2] : undefined }}
        seed={5}
      />
      <Bulb p={[0.5, 3.6, 0.8]} c="#ffd59a" i={1.6} />
      {f > tEk ? <Dust p={[0, 2.6, 0.3]} f={f} a={tEk} d={20} n={8} s={0.5} c="#ffb0b0" /> : null}
    </Stage>
  );
};


