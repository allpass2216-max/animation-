// Scenes 16-20: 84,000 operating profit -> 28,000 per shaadi -> asli twist -> apni zameen -> property cliffhanger
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import * as THREE from "three";
import {
  Bulb, Char, CoinTower, Dust, Ground, HallBuilding, LOOKS, Marigold, P, Rain, RB, Tree, V3, camAt, clamp, eout, gCone, gCyl,
  gSphere, lerp, pop, prog, project, textTex,
} from "./kit";
import { SceneProps } from "./scenesA";
import { Stage } from "./stage";
import { Chip, Pill, W } from "./ui";

const useL = (from: number) => (l: number, w: string, n = 1) => W(l, w, n) - from;

// ---------------- S11: rooftop at golden hour, 84,000 operating profit ----------------
export const S11: React.FC<SceneProps> = ({ from }) => {
  const f = useCurrentFrame();
  const L = useL(from);
  const tCh = L(14, "chaurasi"), tOp = L(14, "operating");
  const c = camAt(f, [
    { f: -20, p: [-4.5, 0.9, 6.0], t: [0, 1.8, 0], fov: 40 },
    { f: tOp, p: [-1.8, 0.8, 5.6], t: [0, 2.1, 0], fov: 40 },
    { f: 290, p: [0.6, 0.9, 5.4], t: [0.2, 2.2, 0], fov: 40 },
  ]);
  const h = 2.6 * prog(f, 0, tCh, eout);
  const tp = project(c, [2.6, 2.9, 0]);
  const jump = f > tOp ? Math.abs(Math.sin((f - tOp) / 7)) * 0.4 * Math.max(0, 1 - (f - tOp) / 80) : 0;
  return (
    <Stage
      c={c}
      sky={["#f6a04d", "#ffe0a3"]}
      fog={["#ffd9a0", 20, 70]}
      light="gold"
      keyDir={[-8, 5, -2]}
      span={8}
      flash={1}
      overlay={
        <>
          <Pill at={tCh} text="₹84,000" x={tp.x} y={tp.y} dot="#1fa463" size={58} />
          <Chip at={tOp} text="OPERATING PROFIT!" x={960} y={120} size={92} color="#7CFF9B" />
        </>
      }
    >
      <Ground c="#c9b79a" />
      {/* terrace parapet */}
      <RB w={14} h={0.8} d={0.3} c="#e8d2ae" p={[0, 0, -3]} o={0.03} />
      <RB w={0.3} h={0.8} d={8} c="#e8d2ae" p={[-6, 0, 0.5]} o={0.03} />
      {/* water tank */}
      <group position={[-3.6, 0, -2]}>
        <RB w={1.4} h={0.5} d={1.4} c="#9aa6b2" o={0.03} />
        <P g={gCyl(1)} c="#1b1b22" p={[0, 1.3, 0]} s={[0.65, 1.6, 0.65]} o={0.03} />
      </group>
      {/* clothesline */}
      <RB w={0.06} h={2.0} d={0.06} c="#7a5236" p={[2.8, 0, -2.4]} />
      <RB w={0.06} h={2.0} d={0.06} c="#7a5236" p={[5.6, 0, -2.4]} />
      {["#c81e3a", "#2e5bc9", "#f2c230"].map((col, i) => (
        <group key={i} position={[3.4 + i * 0.85, 1.9, -2.4]} rotation={[Math.sin(f / 18 + i) * 0.15, 0, 0]}>
          <RB w={0.6} h={0.7} d={0.03} c={col} p={[0, -0.7, 0]} o={0.015} />
        </group>
      ))}
      {/* city skyline */}
      {Array.from({ length: 12 }).map((_, i) => (
        <RB key={i} w={1.6} h={2 + ((i * 37) % 7) * 0.8} d={1.6} c={["#e2683c", "#f2c230", "#9fb4d6", "#f6c89f"][i % 4]} p={[-14 + i * 2.6, -0.5, -12 - (i % 3) * 2]} o={0.03} />
      ))}
      {/* kites */}
      {[0, 1].map((k) => (
        <group key={k} position={[-4 + k * 9, 6 + Math.sin(f / 30 + k) * 0.4, -8]} rotation={[0, 0, Math.PI / 4 + Math.sin(f / 20 + k) * 0.2]}>
          <RB w={0.7} h={0.7} d={0.03} c={k ? "#c81e3a" : "#1fa463"} base={false} o={0.02} />
        </group>
      ))}
      <P g={gSphere()} c="#fff2c4" p={[-10, 3.2, -30]} s={3} m={{ e: "#ffcf7a", ei: 1.6 }} shadow={false} />
      {/* golden tower of profit */}
      <group position={[1.3, 0, 0]}>
        <CoinTower h={h} s={1.4} />
        {f > tCh ? (
          <mesh position={[0, h * 0.7, 0]} geometry={gSphere()} scale={[0.9, h * 0.9 + 0.3, 0.9]}>
            <meshBasicMaterial color="#ffe08a" transparent opacity={0.12} depthWrite={false} />
          </mesh>
        ) : null}
      </group>
      <Char
        look={LOOKS.uncle}
        f={f}
        p={[-0.9, 0, 0.4]}
        ry={0.35}
        e={f > tCh ? "happy" : "proud"}
        pose={{
          armL: f > tOp ? [0.4, 2.6] : f > tCh ? [1.2, 0.6] : undefined,
          armR: f > tOp ? [0.4, 2.6] : undefined,
          jump,
        }}
        seed={5}
      />
      <Rain f={f} a={tOp} n={26} area={[6, 4]} top={7} />
    </Stage>
  );
};

// ---------------- S12: 84,000 splits into 3 mandaps = 28,000 each ----------------
const Mandap: React.FC<{ p: V3; f: number }> = ({ p }) => (
  <group position={p}>
    <RB w={1.6} h={0.2} d={1.4} c="#7a1f3d" o={0.02} />
    {[-1, 1].map((sx) => [-1, 1].map((sz) => <RB key={`${sx}${sz}`} w={0.1} h={1.4} d={0.1} c="#f2c230" p={[sx * 0.7, 0.2, sz * 0.6]} o={0.015} />))}
    <RB w={1.7} h={0.12} d={1.5} c="#e2683c" p={[0, 1.6, 0]} o={0.02} />
    <P g={gCone()} c="#f2c230" p={[0, 1.95, 0]} s={[0.5, 0.5, 0.5]} o={0.02} />
    <Marigold a={[-0.7, 1.55, 0.7]} b={[0.7, 1.55, 0.7]} n={9} sag={0.25} />
  </group>
);
export const S12: React.FC<SceneProps> = ({ from }) => {
  const f = useCurrentFrame();
  const L = useL(from);
  const tEk = L(15, "ek"), tAus = L(15, "ausatan"), tAth = L(15, "athaais");
  const c = camAt(f, [
    { f: -20, p: [-5.5, 6.5, 7.5], t: [0, 0.6, 0], fov: 40 },
    { f: tEk, p: [-2.5, 5.8, 8.0], t: [0, 0.8, -0.3], fov: 40 },
    { f: 320, p: [1.8, 5.0, 7.6], t: [0.2, 0.9, -0.4], fov: 40 },
  ]);
  const xs = [-2.8, 0, 2.8];
  const split = prog(f, tEk, 50, eout);
  return (
    <Stage
      c={c}
      sky={["#f8e6c8", "#fff4e0"]}
      light="warm"
      keyDir={[4, 10, 6]}
      span={8}
      flash={-1}
      overlay={
        <>
          <Chip at={tEk} text="EK SHAADI SE" x={960} y={110} size={84} />
          <Chip at={tAus} text="AUSATAN" x={960} y={200} size={64} color="#ffd24a" />
          {xs.map((x, i) => {
            const pp = project(c, [x, 2.4, 0.9]);
            return <Pill key={i} at={tAth + i * 2} text="₹28,000" x={pp.x} y={pp.y} dot="#1fa463" size={42} />;
          })}
        </>
      }
    >
      <Ground c="#8cc56a" />
      <RB w={11} h={0.15} d={5} c="#1fa463" p={[0, 0, -0.4]} o={0.03} />
      {xs.map((x, i) => (
        <Mandap key={i} p={[x, 0.15, -1.4]} f={f} />
      ))}
      {xs.map((x, i) => {
        const px = lerp(0, x, split), pz = lerp(2.0, 0.9, split);
        const hh = lerp(2.2, 0.75, split);
        return (
          <group key={i} position={[px, 0.15, pz]}>
            <CoinTower h={hh} s={1.3} />
            <Dust p={[0, 0, 0]} f={f} a={tEk + 50} d={20} n={6} s={0.5} c="#ffe9a0" />
          </group>
        );
      })}
      {xs.map((x, i) =>
        f > tAth + i * 2 ? (
          <mesh key={i} position={[x, 1.0, 0.9]} geometry={gSphere()} scale={0.6 + 0.05 * Math.sin(f / 6 + i)}>
            <meshBasicMaterial color="#ffe08a" transparent opacity={0.15} depthWrite={false} />
          </mesh>
        ) : null,
      )}
      {[
        [-5, 0, -3],
        [5, 0, -3.2],
      ].map((p, i) => (
        <Tree key={i} p={p as V3} f={f} s={0.9} />
      ))}
      <Char look={LOOKS.uncle} f={f} p={[1.9, 0, 3.0]} ry={-0.6} e={f > tAth ? "happy" : "think"} pose={{ armR: f > tEk ? [1.5, -0.4] : [2.1, -0.3] }} eyeLook={[-0.6, -0.3]} seed={5} />
    </Stage>
  );
};

// ---------------- S13: spotlight, LEKIN ASLI TWIST ----------------
export const S13: React.FC<SceneProps> = ({ from }) => {
  const f = useCurrentFrame();
  const L = useL(from);
  const tAsli = L(16, "asli"), tTwist = L(16, "twist"), tSuno = L(16, "suno");
  const c = camAt(
    f,
    [
      { f: -20, p: [0, 2.2, 7.5], t: [0, 1.6, 0], fov: 40 },
      { f: tTwist - 4, p: [0, 2.0, 6.4], t: [0, 1.7, 0], fov: 40 },
      { f: tTwist + 8, p: [0.3, 2.0, 3.6], t: [0, 1.9, 0], fov: 36 },
      { f: 130, p: [0.5, 2.0, 3.3], t: [0, 1.95, 0], fov: 36 },
    ],
    0.03,
    [{ at: tTwist + 8, amp: 0.18 }],
  );
  const on = f >= tAsli - 4;
  return (
    <Stage
      c={c}
      sky={["#0d0f2a", "#0d0f2a"]}
      light="night"
      keyDir={[0, 10, 2]}
      span={5}
      fill={on ? 0.7 : 0.15}
      flash={0}
      overlay={
        <>
          <Chip at={0} text="LEKIN..." x={960} y={140} size={70} color="#c9c3ff" out={tAsli - 6} />
          <Chip at={tAsli} text="ASLI TWIST" x={960} y={150} size={120} color="#ffd24a" rot={-4} />
        </>
      }
    >
      <Ground c="#1a1840" />
      {on ? (
        <>
          <spotLight position={[0, 7, 1]} angle={0.35} penumbra={0.5} intensity={60} distance={20} color="#fff0c8" castShadow />
          <mesh position={[0, 3.6, 0.3]} geometry={gCone()} scale={[1.9, 7, 1.9]}>
            <meshBasicMaterial color="#fff0c8" transparent opacity={0.08} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0.3]} geometry={gCyl(1)} scale={[1.7, 1.7, 0.01]}>
            <meshBasicMaterial color="#fff0c8" transparent opacity={0.25} depthWrite={false} />
          </mesh>
        </>
      ) : null}
      <Char
        look={LOOKS.uncle}
        f={f}
        p={[0, 0, 0]}
        e={f > tTwist ? "smirk" : "neutral"}
        talk={f > tSuno && f < tSuno + 14}
        pose={{ armR: f > tAsli ? [2.4, -0.35] : undefined, lean: f > tTwist ? 0.15 : 0, tilt: f > tTwist ? -0.1 : 0 }}
        seed={5}
      />
      {f > tTwist ? <Dust p={[0, 0, 0]} f={f} a={tTwist} d={24} n={10} s={1} c="#b9b0ff" /> : null}
    </Stage>
  );
};

// ---------------- S14: hall on its own land, no rent ----------------
export const S14: React.FC<SceneProps> = ({ from }) => {
  const f = useCurrentFrame();
  const L = useL(from);
  const tZameen = L(17, "zameen"), tMaalik = L(17, "maalik"), tRent = L(17, "rent"), tNahi = L(17, "nahi");
  const c = camAt(f, [
    { f: -20, p: [9, 15, 15], t: [0, 0, -2], fov: 42 },
    { f: tZameen + 20, p: [6, 9, 13], t: [0, 1, -1], fov: 42 },
    { f: tMaalik, p: [3.2, 2.6, 9.2], t: [0.8, 1.6, 3], fov: 40 },
    { f: 310, p: [2.4, 2.2, 8.4], t: [1.0, 1.6, 3.2], fov: 38 },
  ]);
  const glow = prog(f, tZameen, 14, eout);
  const rise = glow * 0.25;
  const billIn = prog(f, tRent - 6, 16, eout);
  const tear = prog(f, tNahi + 6, 24);
  const zp = project(c, [-4.6, 1.2 + rise, 4.4]);
  return (
    <Stage
      c={c}
      sky={["#6fb7ea", "#d9f0ff"]}
      fog={["#d9f0ff", 25, 80]}
      light="day"
      keyDir={[6, 12, 6]}
      span={16}
      flash={1}
      overlay={
        <>
          <Pill at={tZameen} text="APNI ZAMEEN" x={zp.x} y={zp.y} dot="#f2c230" size={46} />
          <Chip at={tNahi} text="RENT NAHI!" x={960} y={950} size={92} color="#ffffff" bg="#1fa463" />
        </>
      }
    >
      <Ground c="#a7d47f" />
      {/* the plot: raised slab with a fence */}
      <group position={[0, rise, 0]}>
        <RB w={11} h={0.5} d={10} c="#8f6a48" p={[0, -0.5, 0]} o={0.04} />
        <RB w={11} h={0.06} d={10} c="#8cc56a" p={[0, -0.02, 0]} />
        {glow > 0
          ? [
              [0, 5, 11, 0.12],
              [0, -5, 11, 0.12],
            ]
              .map(([x, z, w, d], i) => <RB key={i} w={w} h={0.1} d={d} c="#ffd24a" p={[x, 0.02, z]} m={{ e: "#ffd24a", ei: 1.4 * glow }} rad={0.03} />)
              .concat([-5.5, 5.5].map((x, i) => <RB key={"v" + i} w={0.12} h={0.1} d={10} c="#ffd24a" p={[x, 0.02, 0]} m={{ e: "#ffd24a", ei: 1.4 * glow }} rad={0.03} />))
          : null}
        {Array.from({ length: 22 }).map((_, i) => {
          const t = i / 22;
          const per = t * 4;
          const side = Math.floor(per), u = per - side;
          const pos: V3 = side === 0 ? [-5.3 + u * 10.6, 0, 4.8] : side === 1 ? [5.3, 0, 4.8 - u * 9.6] : side === 2 ? [5.3 - u * 10.6, 0, -4.8] : [-5.3, 0, -4.8 + u * 9.6];
          return <RB key={i} w={0.12} h={0.6} d={0.12} c="#f3ead2" p={pos} />;
        })}
        <group scale={0.62}>
          <HallBuilding p={[0, 0, -3]} f={f} />
        </group>
        <Tree p={[-4.2, 0, -3.6]} f={f} s={0.8} />
        <Tree p={[4.3, 0, -3.4]} f={f} s={0.9} />
        <Tree p={[4.4, 0, 3.2]} f={f} s={0.7} />
        <Char
          look={LOOKS.uncle}
          f={f}
          p={[1.0, 0, 3.0]}
          ry={0.3}
          e={f > tNahi + 6 ? "happy" : f > tMaalik ? "proud" : "neutral"}
          pose={{
            armR: f > tMaalik && f < tRent ? [1.2, -1.0] : f > tNahi ? [1.0, 0.7] : undefined,
            armL: f > tNahi + 6 ? [0.4, 2.4] : undefined,
            turn: f > tNahi && f < tNahi + 24 ? Math.sin((f - tNahi) / 3) * 0.35 : 0,
          }}
          seed={5}
        />
      </group>
      <Dust p={[0, 0, 5]} f={f} a={tZameen} d={30} n={14} s={2} c="#d9c4a0" />
      {/* the RENT bill flies in, gets crossed and tears apart */}
      {billIn > 0 && tear < 1
        ? [-1, 1].map((s) => (
            <group
              key={s}
              position={[lerp(-3, 1.9, billIn) + s * tear * 0.6, 2.4 + rise - tear * tear * 2.2, 3.4]}
              rotation={[0, -0.3, s * tear * 0.9 + Math.sin(f / 6) * 0.05]}
            >
              {tear <= 0 ? (
                s > 0 ? (
                  <mesh scale={[1, 0.7, 1]}>
                    <planeGeometry args={[1, 1]} />
                    <meshStandardMaterial map={textTex("RENT", { bg: "#fffdf5", fg: "#c81e3a", w: 512, h: 360 })} side={THREE.DoubleSide} />
                  </mesh>
                ) : null
              ) : (
                <RB w={0.5} h={0.7} d={0.01} c="#fffdf5" p={[s * 0.25, 0, 0]} base={false} o={0.01} />
              )}
            </group>
          ))
        : null}
      {f > tNahi && tear < 0.3 ? (
        <group position={[1.9, 2.4 + rise, 3.45]} scale={pop(f, tNahi, 8)}>
          <RB w={1.1} h={0.12} d={0.04} c="#c81e3a" r={[0, 0, 0.8]} base={false} />
          <RB w={1.1} h={0.12} d={0.04} c="#c81e3a" r={[0, 0, -0.8]} base={false} />
        </group>
      ) : null}
    </Stage>
  );
};

// ---------------- S15: land value rises -> "uski Prope—" glitch cliffhanger ----------------
export const S15: React.FC<SceneProps> = ({ from }) => {
  const live = useCurrentFrame();
  const L = useL(from);
  const tKeemat = L(18, "keemat"), tBadhe = L(18, "badhe"), tProp = L(18, "prope");
  const freezeAt = tProp + 14;
  const f = Math.min(live, freezeAt); // the picture freezes right after "Prope—"
  const c = camAt(f, [
    { f: -20, p: [7.5, 3.2, 9.5], t: [0, 2.2, 0], fov: 42 },
    { f: tBadhe, p: [6.0, 2.2, 9.0], t: [0, 3.0, 0], fov: 42 },
    { f: tProp + 14, p: [4.2, 1.8, 8.0], t: [0, 4.4, 0], fov: 44 },
  ]);
  const lift = 0.6 * prog(f, tKeemat, 20, eout) + 3.0 * prog(f, tBadhe, 50, eout);
  const arrow = prog(f, tBadhe, 30, eout);
  const g = live > tProp ? live - tProp : -1;
  const glitch = g >= 0;
  const gx = glitch ? Math.sin(live * 7.3) * 18 : 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: glitch ? `translateX(${gx}px)` : undefined, filter: glitch ? `saturate(${1.4}) contrast(1.15)` : undefined }}>
        <Stage
          c={c}
          sky={["#f6a04d", "#ffeec8"]}
          fog={["#ffe6b8", 25, 80]}
          light="gold"
          keyDir={[6, 10, 6]}
          span={10}
          flash={-1}
          overlay={<Chip at={tKeemat} text="ZAMEEN KI KEEMAT" x={960} y={115} size={82} color="#7CFF9B" />}
        >
          <Ground c="#d8c49a" />
          {/* coin column pushing the plot up */}
          {[-1.5, 0, 1.5].map((x, i) => (
            <CoinTower key={i} h={Math.max(0.01, lift)} p={[x, 0, i === 1 ? 0.8 : 0]} s={1.6} />
          ))}
          <group position={[0, lift, 0]}>
            <RB w={6} h={0.6} d={5} c="#8f6a48" p={[0, 0, 0]} o={0.04} />
            <RB w={6} h={0.06} d={5} c="#8cc56a" p={[0, 0.6, 0]} />
            <group scale={0.36} position={[0, 0.66, -0.5]}>
              <HallBuilding p={[0, 0, 0]} f={f} />
            </group>
            <Tree p={[-2.3, 0.66, 1.5]} f={f} s={0.5} />
            <Tree p={[2.4, 0.66, 1.6]} f={f} s={0.45} />
          </group>
          {/* big green arrow rising */}
          <group position={[3.6, -1 + arrow * 5.2, 1.2]} scale={arrow > 0 ? 1 : 0} rotation={[0, -0.6, 0]}>
            <RB w={0.6} h={2.4} d={0.4} c="#1fa463" p={[0, -1.2, 0]} o={0.04} m={{ e: "#1fa463", ei: 0.3 }} />
            <P g={gCone()} c="#1fa463" p={[0, 0.5, 0]} s={[0.8, 1.0, 0.8]} o={0.04} m={{ e: "#1fa463", ei: 0.3 }} />
          </group>
          <Dust p={[0, 0, 0]} f={f} a={tBadhe} d={40} n={16} s={3} c="#ffe9a0" />
          <Rain f={f} a={tBadhe + 10} n={18} area={[8, 6]} top={9} />
          <Bulb p={[0, 6, 4]} c="#ffe08a" i={1.2} />
        </Stage>
      </AbsoluteFill>
      {glitch ? (
        <>
          {/* RGB-split bars + "PROPE—" cut-off */}
          {Array.from({ length: 7 }).map((_, i) => {
            const y = (i * 271 + Math.floor(live / 3) * 97) % 1920;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: 0,
                  top: y,
                  width: 1080,
                  height: 10 + ((i * 13) % 30),
                  background: i % 2 ? "rgba(255,0,80,0.35)" : "rgba(0,220,255,0.35)",
                  transform: `translateX(${Math.sin(live * 3 + i) * 60}px)`,
                  mixBlendMode: "screen",
                }}
              />
            );
          })}
          <AbsoluteFill style={{ background: "#0d0f2a", opacity: clamp((g - 20) / 40) * 0.55 }} />
          <div style={{ position: "absolute", left: 540 + Math.sin(live * 5) * 6, top: 960, transform: "translate(-50%,-50%)" }}>
            <Chip at={tProp} text="PROPE—" x={0} y={0} size={150} color="#ffffff" raw />
          </div>
          <div style={{ position: "absolute", left: 540 - 8 + Math.sin(live * 5) * 6, top: 960, transform: "translate(-50%,-50%)", opacity: 0.5, mixBlendMode: "screen" }}>
            <Chip at={tProp} text="PROPE—" x={0} y={0} size={150} color="#ff2d55" raw />
          </div>
        </>
      ) : null}
    </AbsoluteFill>
  );
};


