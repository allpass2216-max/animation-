// Scenes 1-6: wedding hall -> booking -> uncle thinks -> empty hall -> 88,000 -> deductions -> 68,000
import React from "react";
import { useCurrentFrame } from "remotion";
import {
  Bin, Bulb, Bundle, Rain, Car, Chair, Char, Coin, Dust, Fan, Ground, HallBuilding, INK, LOOKS, Lights3D, Marigold, Note, P, RB, RoundTable, Sign, Stack, Tree,
  V3, camAt, clamp, drop, eio, eout, gCone, gCyl, gSphere, gTorus, lerp, pop, prog, project, squash,
} from "./kit";
import { Stage } from "./stage";
import { Chip, Pill, W } from "./ui";

export type SceneProps = { from: number };
const useL = (from: number) => (l: number, w: string, n = 1) => W(l, w, n) - from;

/** a note flying from a to b between frames s..s+d along an arc */
export const FlyNote: React.FC<{ f: number; s: number; d?: number; a: V3; b: V3; arc?: number; i?: number }> = ({ f, s, d = 26, a, b, arc = 1.5, i = 0 }) => {
  if (f < s) return null;
  const t = clamp((f - s) / d);
  if (t >= 1) return null;
  const e = eio(t);
  const p: V3 = [lerp(a[0], b[0], e), lerp(a[1], b[1], e) + Math.sin(Math.PI * t) * arc, lerp(a[2], b[2], e)];
  return <Note p={p} r={[Math.sin(f / 4 + i) * 0.9, f * 0.12 + i, Math.cos(f / 5 + i) * 0.7]} s={0.9} />;
};

// ---------------- S01a: wedding hall at night, Papa arrives ----------------
export const S01a: React.FC<SceneProps> = ({ from }) => {
  const f = useCurrentFrame();
  const L = useL(from);
  const papaT = L(0, "papa");
  const c = camAt(f, [
    { f: -40, p: [6, 11, 19], t: [0, 2.5, -2], fov: 42 },
    { f: 40, p: [3, 6, 13], t: [-0.5, 2.2, -1], fov: 40 },
    { f: 112, p: [-0.5, 2.8, 8.5], t: [-1.8, 1.7, 0], fov: 38 },
  ]);
  const walkX = lerp(-7, -2.2, eout(clamp(f / 100)));
  const walking = f < 100;
  const guests = [
    { look: LOOKS.guestA, x0: -3.5, z: 0.3, sp: 0.022, seed: 2 },
    { look: LOOKS.guestB, x0: 4.5, z: 0.8, sp: -0.02, seed: 3 },
    { look: LOOKS.guestD, x0: 6.5, z: 1.9, sp: -0.026, seed: 4 },
  ];
  return (
    <Stage c={c} sky={["#141a4a", "#5b3d7a"]} fog={["#3a2f63", 18, 60]} light="night" keyDir={[-5, 9, 7]} span={16} flash={0}>
      <Ground c="#3c3550" />
      <RB w={40} h={0.04} d={3.2} c="#3a3f4a" p={[0, 0, 4]} rad={0.01} />
      {Array.from({ length: 10 }).map((_, i) => (
        <RB key={i} w={1.2} h={0.05} d={0.15} c="#efe6c8" p={[-18 + i * 4, 0, 4]} rad={0.01} />
      ))}
      <RB w={3} h={0.06} d={3.5} c="#c81e3a" p={[0, 0, 0.7]} rad={0.02} />
      <HallBuilding p={[0, 0, -4]} f={f} night w={11} />
      <Bulb p={[-2, 2.6, -1.2]} c="#ffcf7a" i={2.5} />
      <Bulb p={[2, 2.6, -1.2]} c="#ffcf7a" i={2.5} />
      <Tree p={[-8, 0, -1]} f={f} c="#2f6b4a" />
      <Tree p={[8.5, 0, -2]} f={f} c="#2f6b4a" s={1.2} />
      <Car p={[5.5, 0, 3.2]} f={f} c="#f6f6f6" />
      <Lights3D a={[-9, 3.2, 1]} b={[-3, 3.6, 1.2]} n={14} f={f} sag={0.6} />
      <Lights3D a={[3, 3.6, 1.2]} b={[9, 3.2, 1]} n={14} f={f} sag={0.6} />
      {guests.map((g, i) => {
        const x = g.x0 + g.sp * (f + 40);
        return <Char key={i} look={g.look} f={f} p={[x, 0, g.z]} ry={g.sp > 0 ? 1.2 : -1.2} pose={{ walk: f * 0.16 + i }} seed={g.seed} e="happy" sc={0.95} />;
      })}
      <Char
        look={LOOKS.papa}
        f={f}
        p={[walkX, 0, 2.2]}
        ry={walking ? 1.1 : 0.5}
        pose={{ walk: walking ? f * 0.17 : undefined, armR: f > papaT ? [0.4, 2.3 + Math.sin(f / 4) * 0.25] : undefined }}
        e={f > papaT ? "happy" : "proud"}
        seed={1}
      />
      <Dust p={[walkX, 0, 2.2]} f={f} a={Math.floor(f / 18) * 18} d={18} n={5} s={0.5} c="#9a8fb0" />
    </Stage>
  );
};

// ---------------- S01b: booking counter, Papa hands over the money ----------------
export const S01b: React.FC<SceneProps> = ({ from }) => {
  const f = useCurrentFrame();
  const L = useL(from);
  const tBook = L(0, "booking"), tMoney = L(0, "athasi"), tDiye = L(0, "diye");
  const c = camAt(f, [
    { f: 0, p: [2.6, 2.6, 6.6], t: [-0.3, 1.5, 0], fov: 40 },
    { f: tMoney, p: [2.1, 2.4, 6.0], t: [-0.3, 1.45, 0], fov: 38 },
    { f: 220, p: [1.6, 2.2, 5.4], t: [-0.2, 1.45, 0], fov: 37 },
  ]);
  const slide = prog(f, tDiye - 6, 22);
  const stackP: V3 = [lerp(-0.85, 0.45, slide), 1.1, lerp(0.25, -0.15, slide)];
  const stampDown = f > tBook && f < tBook + 30 ? Math.max(0, Math.sin(((f - tBook) / 30) * Math.PI * 2)) : 0;
  const sp = project(c, [stackP[0], stackP[1] + 0.9, stackP[2]]);
  return (
    <Stage
      c={c}
      sky={["#f6e7cf", "#f6e7cf"]}
      light="warm"
      keyDir={[3, 8, 6]}
      span={8}
      flash={1}
      overlay={<Pill at={tMoney} text="₹88,000" x={sp.x} y={sp.y} dot="#1fa463" size={40} />}
    >
      <Ground c="#d9b98f" />
      <RB w={16} h={6} d={0.3} c="#f1dcc0" p={[0, 0, -3]} />
      <RB w={16} h={0.5} d={0.4} c="#7a1f3d" p={[0, 0, -2.9]} />
      <Sign text={"BOOKING"} w={2.6} h={0.7} p={[0, 3.6, -2.82]} bg="#7a1f3d" fg="#ffd24a" border="#ffd24a" glow={0.2} />
      <Marigold a={[-4, 4.4, -2.8]} b={[4, 4.4, -2.8]} n={24} sag={0.4} />
      <Marigold a={[-4, 4.2, -2.75]} b={[4, 4.2, -2.75]} n={24} sag={0.7} />
      {/* wall clock */}
      <group position={[3.2, 3.4, -2.8]}>
        <P g={gCyl(1)} c="#ffffff" r={[Math.PI / 2, 0, 0]} s={[0.45, 0.08, 0.45]} o={0.03} />
        <RB w={0.04} h={0.3} d={0.02} c={INK} p={[0, 0, 0.06]} r={[0, 0, -f * 0.02]} base={false} />
      </group>
      {/* counter */}
      <RB w={4.2} h={1.05} d={1.0} c="#9b5a32" p={[0, 0, 0]} o={0.035} />
      <RB w={4.4} h={0.08} d={1.15} c="#e8c89a" p={[0, 1.02, 0]} o={0.03} />
      <RB w={3.0} h={0.1} d={0.2} c="#f2c230" p={[0, 0.45, 0.51]} />
      {/* register + stamp */}
      <RB w={0.8} h={0.08} d={0.55} c="#2e5bc9" p={[1.25, 1.1, 0.05]} r={[0, -0.2, 0]} o={0.02} />
      <RB w={0.74} h={0.03} d={0.5} c="#fffdf5" p={[1.25, 1.18, 0.05]} r={[0, -0.2, 0]} />
      <group position={[1.25, 1.22 + (1 - stampDown) * 0.5 * (f > tBook && f < tBook + 30 ? 1 : 0), 0.05]}>
        <P g={gCyl(1)} c="#c81e3a" s={[0.1, 0.12, 0.1]} o={0.015} />
        <P g={gSphere()} c="#5a1626" p={[0, 0.18, 0]} s={0.09} o={0.015} />
      </group>
      <Stack n={5} p={stackP} frac={f >= tMoney ? 1 : 0} s={0.9} />
      <Char
        look={LOOKS.uncle}
        f={f}
        p={[0.75, 0, -0.95]}
        ry={-0.45}
        e={f > tDiye + 10 ? "happy" : f > tMoney ? "smirk" : "neutral"}
        eyeLook={f > tMoney ? [-0.6, -0.6] : [0, 0]}
        pose={{
          armR: f > tBook && f < tBook + 34 ? [1.1 + stampDown * 0.6, 0.2] : f > tDiye + 12 ? [1.2, 0.1] : undefined,
          armL: f > tDiye + 12 ? [1.2, -0.1] : undefined,
          nod: f > tDiye + 10 ? Math.sin(f / 5) * 0.06 : 0,
        }}
        seed={5}
      />
      <Char
        look={LOOKS.papa}
        f={f}
        p={[-1.45, 0, 1.1]}
        ry={2.0}
        e={f > tDiye ? "happy" : "neutral"}
        talk={f > 10 && f < tMoney}
        pose={{ armR: f > tMoney - 10 ? [1.35 + (f > tDiye - 6 ? slide * 0.25 : 0), 0.05] : undefined, lean: f > tDiye - 6 && f < tDiye + 24 ? 0.12 : 0 }}
        seed={1}
      />
      <Bulb p={[0, 4.2, 1.5]} c="#ffe0a0" i={1.5} />
    </Stage>
  );
};

// ---------------- S02: Uncle in his office, thinking how much he earned ----------------
export const S02: React.FC<SceneProps> = ({ from }) => {
  const f = useCurrentFrame();
  const L = useL(from);
  const tSocho = L(1, "socho"), tUncle = L(1, "uncle"), tKitne = L(1, "kitne"), tKamaaye = L(1, "kamaaye");
  const c = camAt(f, [
    { f: -10, p: [4.2, 2.6, 5.2], t: [0, 1.7, -1], fov: 38 },
    { f: tUncle + 10, p: [1.4, 1.0, 3.8], t: [0, 2.0, -1], fov: 40 },
    { f: 300, p: [-1.8, 1.7, 4.0], t: [0, 1.9, -1], fov: 38 },
  ]);
  const thinking = f > tSocho && f < tKamaaye;
  return (
    <Stage
      c={c}
      sky={["#2a3570", "#2a3570"]}
      light="warm"
      keyDir={[2, 7, 5]}
      span={7}
      flash={-1}
      overlay={<Chip at={tKitne} text="KITNE PAISE KAMAAYE?" x={960} y={140} size={84} color="#ffd24a" />}
    >
      <Ground c="#a8744a" />
      {/* walls */}
      <RB w={12} h={5} d={0.3} c="#e9d3b0" p={[0, 0, -3.2]} />
      <RB w={0.3} h={5} d={10} c="#dcc29b" p={[-4.5, 0, 0]} />
      {/* window with night */}
      <RB w={2.2} h={1.8} d={0.1} c="#1b1f4b" p={[2.6, 1.6, -3.0]} o={0.04} m={{ e: "#1b1f4b", ei: 0.4 }} />
      <P g={gSphere()} c="#fff4c2" p={[3.2, 2.9, -2.94]} s={0.2} m={{ e: "#fff4c2", ei: 1.2 }} shadow={false} />
      <RB w={0.08} h={1.8} d={0.12} c="#f6e7cf" p={[2.6, 1.6, -2.94]} />
      {/* almirah */}
      <RB w={1.3} h={2.4} d={0.7} c="#9aa6b2" p={[-3.4, 0, -2.4]} o={0.035} m={{ m: 0.5, r: 0.4 }} />
      <RB w={0.04} h={2.2} d={0.02} c="#5d6a77" p={[-3.4, 0.1, -2.04]} />
      {/* calendar */}
      <RB w={0.9} h={1.1} d={0.04} c="#ffffff" p={[-1.2, 2.2, -3.03]} o={0.02} />
      <RB w={0.9} h={0.25} d={0.05} c="#c81e3a" p={[-1.2, 3.05, -3.02]} />
      <Fan p={[0, 4.4, -0.5]} f={f} speed={0.35} />
      {/* chair + uncle + desk */}
      <RB w={1.4} h={2.3} d={0.3} c="#5a2a1a" p={[0, 0, -1.7]} o={0.03} rad={0.15} />
      <Char
        look={LOOKS.uncle}
        f={f}
        p={[0, 0.12, -1.15]}
        e={f > tKamaaye ? "happy" : thinking ? "think" : "neutral"}
        eyeLook={thinking ? [0.5, 0.8] : [0, 0]}
        pose={{
          sit: true,
          armR: thinking ? [2.15, -0.35] : f > tKamaaye ? [1.4, -0.2] : undefined,
          armL: f > tKamaaye ? [1.4, 0.2] : undefined,
          tilt: thinking ? 0.12 : 0,
        }}
        talk={false}
        seed={5}
      />
      <RB w={2.8} h={0.95} d={1.2} c="#7b4a2a" p={[0, 0, 0]} o={0.035} />
      <RB w={3.0} h={0.08} d={1.35} c="#c98d52" p={[0, 0.95, 0]} o={0.03} />
      <Stack n={3} p={[-0.9, 1.03, 0.1]} s={0.7} />
      <Stack n={2} p={[-0.35, 1.03, 0.25]} r={[0, 0.5, 0]} s={0.7} />
      <RB w={0.35} h={0.04} d={0.6} c="#1b1f4b" p={[0.9, 1.03, 0.2]} r={[0, 0.3, 0]} o={0.015} />
      {/* coins swirl above head on "kitne paise" */}
      {f > tKitne
        ? Array.from({ length: 7 }).map((_, i) => {
            const a = (i / 7) * Math.PI * 2 + f * 0.05;
            const s = pop(f, tKitne + i * 3, 12);
            return <Coin key={i} p={[Math.cos(a) * 1.0, 3.45 + Math.sin(f / 10 + i) * 0.1, -1.1 + Math.sin(a) * 0.6]} r={[Math.PI / 2, 0, f * 0.1]} s={s * 1.2} />;
          })
        : null}
      <Bulb p={[0, 3.8, 1.5]} c="#ffd59a" i={1.6} />
    </Stage>
  );
};

// ---------------- S03: empty grand hall, "sirf jagah kiraye par" ----------------
const Chandelier: React.FC<{ p: V3; f: number }> = ({ p, f }) => (
  <group position={p} rotation={[0, f * 0.004, 0]}>
    <P g={gCyl(1)} c="#d9b45a" p={[0, 0.8, 0]} s={[0.03, 1.6, 0.03]} />
    <P g={gTorus(0.06)} c="#f2c230" r={[Math.PI / 2, 0, 0]} s={[0.8, 0.8, 0.8]} m={{ m: 0.8, r: 0.3 }} />
    {Array.from({ length: 10 }).map((_, i) => {
      const a = (i / 10) * Math.PI * 2;
      return <P key={i} g={gSphere()} c="#fff2c4" p={[Math.cos(a) * 0.8, -0.15, Math.sin(a) * 0.8]} s={0.1} m={{ e: "#ffe08a", ei: 1.6 }} shadow={false} />;
    })}
    <P g={gSphere()} c="#fff2c4" p={[0, -0.3, 0]} s={0.25} m={{ e: "#ffe08a", ei: 1.4 }} shadow={false} />
  </group>
);
export const S03: React.FC<SceneProps> = ({ from }) => {
  const f = useCurrentFrame();
  const L = useL(from);
  const tSirf = L(2, "sirf"), tJagah = L(2, "jagah"), tKiraye = L(2, "kiraye");
  const c = camAt(f, [
    { f: -20, p: [0.5, 4.2, 8.5], t: [0, 1.4, 0], fov: 44 },
    { f: tJagah, p: [0.2, 6.5, 12], t: [0, 0.8, -1], fov: 44 },
    { f: 210, p: [-0.5, 9.5, 16.5], t: [0, 0.2, -2], fov: 42 },
  ]);
  const glow = prog(f, tJagah, 16, eout);
  const keyS = pop(f, tKiraye, 14);
  return (
    <Stage
      c={c}
      sky={["#f8e6c8", "#f8e6c8"]}
      fog={["#f3dcb8", 20, 50]}
      light="warm"
      keyDir={[4, 12, 8]}
      span={16}
      overlay={
        <>
          <Chip at={tSirf} text="SIRF JAGAH" x={960} y={120} size={80} />
          <Chip at={tKiraye} text="KIRAYE PAR" x={960} y={220} size={80} color="#ffd24a" />
        </>
      }
    >
      <Ground c="#efe0c8" />
      <RB w={2.2} h={0.03} d={20} c="#c81e3a" p={[0, 0, 0]} rad={0.01} />
      <RB w={30} h={8} d={0.4} c="#f6e7cf" p={[0, 0, -9]} />
      {[-1, 1].map((s) => (
        <RB key={s} w={0.4} h={8} d={24} c="#f1dcc0" p={[s * 11, 0, 0]} />
      ))}
      {/* pillars */}
      {[-1, 1].map((s) =>
        [-6, -2, 2, 6].map((z) => (
          <group key={`${s}${z}`} position={[s * 6.5, 0, z]}>
            <P g={gCyl(1)} c="#fff6e8" p={[0, 2.5, 0]} s={[0.35, 5, 0.35]} o={0.03} />
            <P g={gCyl(1)} c="#f2c230" p={[0, 0.1, 0]} s={[0.5, 0.2, 0.5]} o={0.02} />
            <P g={gCyl(1)} c="#f2c230" p={[0, 5, 0]} s={[0.5, 0.25, 0.5]} o={0.02} />
          </group>
        )),
      )}
      {/* stage + empty mandap */}
      <RB w={8} h={0.6} d={3} c="#7a1f3d" p={[0, 0, -7.2]} o={0.03} />
      {[-1, 1].map((sx) => [-1, 1].map((sz) => <RB key={`${sx}${sz}`} w={0.2} h={2.6} d={0.2} c="#f2c230" p={[sx * 1.4, 0.6, -7.2 + sz * 0.9]} o={0.02} />))}
      <RB w={3.2} h={0.25} d={2.2} c="#e2683c" p={[0, 3.2, -7.2]} o={0.03} />
      <Marigold a={[-1.4, 3.15, -6.3]} b={[1.4, 3.15, -6.3]} n={12} sag={0.4} />
      {[-4, 0, 4].map((z) => [-3.3, 3.3].map((x) => <Chandelier key={`${x}${z}`} p={[x, 6.2, z - 1]} f={f} />))}
      {/* glowing floor outline = "jagah" */}
      {glow > 0
        ? (
            [
              [0, -4.5, 10, 0.12],
              [0, 4.5, 10, 0.12],
            ] as const
          )
            .map(([x, z, w, d], i) => <RB key={i} w={w * glow} h={0.05} d={d} c="#ffd24a" p={[x, 0.02, z]} m={{ e: "#ffd24a", ei: 1.4 }} rad={0.02} />)
            .concat(
              [-5, 5].map((x, i) => <RB key={"v" + i} w={0.12} h={0.05} d={9 * glow} c="#ffd24a" p={[x, 0.02, 0]} m={{ e: "#ffd24a", ei: 1.4 }} rad={0.02} />),
            )
        : null}
      <Char
        look={LOOKS.uncle}
        f={f}
        p={[0, 0, 1.8]}
        e={f > tSirf ? "proud" : "happy"}
        talk={f < tSirf}
        pose={{ armL: f > tSirf ? [0.3, 1.9] : undefined, armR: f > tSirf ? [0.3, 1.9] : undefined, jump: drop(f, tSirf, 8, 0) }}
        seed={5}
      />
      {/* big golden key on "kiraye" */}
      <group position={[0, 3.6 + Math.sin(f / 9) * 0.08, 1.8]} rotation={[0, f * 0.05, 0.3]} scale={keyS * 0.9}>
        <P g={gTorus(0.22)} c="#f2c230" p={[-0.55, 0, 0]} s={0.32} o={0.02} m={{ m: 0.8, r: 0.3 }} />
        <RB w={1.0} h={0.12} d={0.1} c="#f2c230" p={[0.2, 0, 0]} base={false} o={0.02} m={{ m: 0.8, r: 0.3 }} />
        <RB w={0.12} h={0.25} d={0.1} c="#f2c230" p={[0.55, -0.15, 0]} base={false} o={0.02} m={{ m: 0.8, r: 0.3 }} />
      </group>
    </Stage>
  );
};

// ---------------- money stage shared by S04 and S06 ----------------
const PILE_POS: V3[] = Array.from({ length: 12 }).map((_, i) => [((i % 4) - 1.5) * 0.85, 0, (Math.floor(i / 4) - 1) * 0.45] as V3);
const MoneyTable: React.FC<{ f: number }> = ({ f }) => (
  <>
    <P g={gCyl(1, 48)} c="#7a1f3d" p={[0, 0.2, 0]} s={[3.4, 0.4, 3.4]} o={0.04} />
    <P g={gCyl(1, 48)} c="#f2c230" p={[0, 0.41, 0]} s={[3.25, 0.04, 3.25]} m={{ m: 0.6, r: 0.35 }} />
    {Array.from({ length: 16 }).map((_, i) => {
      const a = (i / 16) * Math.PI * 2 + f * 0.003;
      return <P key={i} g={gSphere()} c="#fff2c4" p={[Math.cos(a) * 3.3, 0.25, Math.sin(a) * 3.3]} s={0.07} m={{ e: "#ffe08a", ei: 1.6 }} shadow={false} />;
    })}
  </>
);
/** bundles in a 4x3 pile; total bundles (n) fill columns in turn */
const Pile: React.FC<{ n: number; f: number; dropStart?: number; y?: number }> = ({ n, f, dropStart, y = 0.43 }) => (
  <group position={[0, y, 0]}>
    {Array.from({ length: n }).map((_, i) => {
      const col = i % 12, lvl = Math.floor(i / 12);
      const base = PILE_POS[col];
      const a = dropStart !== undefined ? dropStart + i * 2.4 : -100;
      const h = dropStart !== undefined ? drop(f, a, 12, 3) : 0;
      if (dropStart !== undefined && f < a) return null;
      return <Bundle key={i} p={[base[0], lvl * 0.145 + h, base[2]]} r={[0, Math.sin(i * 2.7) * 0.15, 0]} s={1} />;
    })}
  </group>
);

// ---------------- S04: 88,000 = kul kamaai ----------------
export const S04: React.FC<SceneProps> = ({ from }) => {
  const f = useCurrentFrame();
  const L = useL(from);
  const tKul = L(3, "kul"), tKamaai = L(3, "kamaai");
  const c = camAt(f, [
    { f: -30, p: [5.5, 1.6, 6.2], t: [0, 1.0, 0], fov: 38 },
    { f: 190, p: [1.6, 1.25, 5.0], t: [0, 1.45, -0.3], fov: 38 },
  ]);
  const pp = project(c, [0, 1.6, 0]);
  return (
    <Stage
      c={c}
      sky={["#3a1f4b", "#7a3a3a"]}
      light="gold"
      keyDir={[3, 9, 5]}
      span={7}
      overlay={
        <>
          <Pill at={0} text="₹88,000" x={pp.x} y={pp.y - 20} dot="#1fa463" size={48} />
          <Chip at={tKul} text="KUL KAMAAI" x={960} y={120} size={84} color="#ffd24a" />
        </>
      }
    >
      <Ground c="#4a2a3a" />
      <MoneyTable f={f} />
      <Pile n={22} f={f} dropStart={-6} />
      {Array.from({ length: 22 }).map((_, i) => (
        <Dust key={i} p={[PILE_POS[i % 12][0], 0.45, PILE_POS[i % 12][2]]} f={f} a={-6 + i * 2.4 + 12} d={16} n={5} s={0.35} c="#ffe9b0" />
      ))}
      <Char
        look={LOOKS.uncle}
        f={f}
        p={[0, 0, -2.4]}
        e={f > tKamaai ? "happy" : "proud"}
        pose={{ armL: f > tKamaai ? [0.4, 2.6] : [0.2, 0.5], armR: f > tKamaai ? [0.4, 2.6] : [0.2, 0.5], jump: f > tKamaai ? Math.abs(Math.sin((f - tKamaai) / 7)) * 0.25 * Math.max(0, 1 - (f - tKamaai) / 60) : 0 }}
        seed={5}
      />
      <Rain f={f} a={tKamaai} n={20} area={[5, 3]} top={6} />
    </Stage>
  );
};

// ---------------- S05a: staff + safai after the wedding ----------------
const Broom: React.FC = () => (
  <group rotation={[0.2, 0, 0]}>
    <P g={gCyl(1)} c="#c9a227" p={[0, -0.4, 0]} s={[0.035, 1.3, 0.035]} o={0.012} />
    <P g={gCone()} c="#e8c56a" p={[0, -1.15, 0]} r={[Math.PI, 0, 0]} s={[0.22, 0.4, 0.12]} o={0.015} />
  </group>
);
export const S05a: React.FC<SceneProps> = ({ from }) => {
  const f = useCurrentFrame();
  const L = useL(from);
  const tStaff = L(4, "staff"), tSafai = L(4, "safai"), tAath = L(4, "aath");
  const c = camAt(f, [
    { f: -30, p: [-5, 2.6, 6.6], t: [-2.4, 1.1, 0], fov: 40 },
    { f: 240, p: [1.8, 2.3, 5.8], t: [0.6, 1.1, 0], fov: 40 },
  ]);
  const sweep = f > tSafai ? Math.sin((f - tSafai) / 6) : 0;
  const staffP = project(c, [1.1, 3.0, 0.3]);
  const plates: V3[] = [[-1.5, 0.03, 1.2], [-0.4, 0.03, 1.9], [0.6, 0.03, 1.4], [2.6, 0.03, 1.8], [-2.8, 0.03, 2.1], [1.7, 0.03, 2.5]];
  return (
    <Stage
      c={c}
      sky={["#f6e7cf", "#f6e7cf"]}
      fog={["#f0dcc0", 14, 40]}
      light="day"
      keyDir={[5, 10, 6]}
      span={10}
      flash={-1}
      overlay={
        <>
          <Chip at={tStaff} text="STAFF AUR SAFAI" x={960} y={120} size={78} />
          <Pill at={tAath} text="₹8,000" x={staffP.x} y={staffP.y} dot="#c81e3a" size={46} />
        </>
      }
    >
      <Ground c="#e9d6b8" />
      <RB w={30} h={6} d={0.3} c="#f6e7cf" p={[0, 0, -4]} />
      <Marigold a={[-9, 4.6, -3.8]} b={[9, 4.6, -3.8]} n={40} sag={0.4} />
      <RoundTable p={[-3, 0, -1.6]} />
      <RoundTable p={[3.5, 0, -1.8]} />
      <Chair p={[-2, 0, -0.8]} ry={0.6} />
      <group position={[-4.2, 0.28, -0.4]} rotation={[0, 0.3, 1.4]}>
        <Chair p={[0, -0.3, 0]} />
      </group>
      {plates.map((p, i) => (
        <P key={i} g={gCyl(1)} c="#ffffff" p={p} s={[0.28, 0.03, 0.28]} o={0.015} />
      ))}
      {[[-3.6, 0.3, 1.0, "#ff4d6d"], [3.2, 0.3, 0.6, "#2e5bc9"], [4.6, 0.3, 1.6, "#f2c230"]].map(([x, y, z, col], i) => (
        <P key={i} g={gSphere()} c={col as string} p={[x as number, (y as number) + Math.abs(Math.sin(f / 30 + i)) * 0.05, z as number]} s={[0.3, 0.34, 0.3]} o={0.02} m={{ r: 0.3 }} />
      ))}
      {/* small source pile (the 88,000) */}
      <Stack n={6} p={[-3.4, 0.86, -1.6]} s={0.7} />
      {Array.from({ length: 8 }).map((_, i) => (
        <FlyNote key={i} f={f} s={tAath + i * 4} d={28} a={[-3.4, 1.6, -1.6]} b={[i % 2 ? 1.9 : 0.4, 1.4, 0.3]} arc={1.4} i={i} />
      ))}
      {/* sweeper */}
      <Char
        look={LOOKS.sweeper}
        f={f}
        p={[-0.2 + sweep * 0.08, 0, 0.6]}
        ry={0.3}
        e={f > tAath + 30 ? "happy" : "neutral"}
        pose={{ armR: [0.9 + sweep * 0.35, -0.1], armL: [0.9 + sweep * 0.35, 0.2], lean: 0.15, jump: drop(f, tStaff, 16, 1.2) }}
        rightHand={<Broom />}
        seed={7}
      />
      {f > tSafai
        ? [0, 1, 2, 3].map((k) => <Dust key={k} p={[0.6, 0, 1.4]} f={f} a={tSafai + k * 22} d={24} n={7} s={0.7} c="#d9c4a0" />)
        : null}
      {/* waiter carrying plates */}
      <Char
        look={LOOKS.waiter}
        f={f}
        p={[1.4, 0, 0.4]}
        ry={-0.4}
        e={f > tAath + 30 ? "happy" : "neutral"}
        pose={{ armR: [1.5, 0.1], armL: [1.5, -0.1], jump: drop(f, tStaff + 6, 16, 1.2) }}
        rightHand={
          <group position={[0.25, 0.05, 0.15]}>
            {[0, 1, 2, 3, 4].map((k) => (
              <P key={k} g={gCyl(1)} c="#ffffff" p={[0, k * 0.045, 0]} s={[0.3, 0.035, 0.3]} o={0.012} />
            ))}
          </group>
        }
        seed={8}
      />
    </Stage>
  );
};

// ---------------- S05b: electricity meter + AC ----------------
export const S05b: React.FC<SceneProps> = ({ from }) => {
  const f = useCurrentFrame();
  const L = useL(from);
  const tAC = L(5, "AC"), tSaat = L(5, "saat");
  const c = camAt(f, [
    { f: -20, p: [3.2, 2.4, 5.6], t: [0, 1.8, -1], fov: 40 },
    { f: tSaat, p: [2.0, 2.1, 4.6], t: [-0.1, 1.9, -1], fov: 40 },
    { f: 180, p: [1.6, 2.0, 4.1], t: [-0.3, 1.9, -1], fov: 40 },
  ]);
  const bulbsOn = f > 2;
  const spin = f * (0.25 + prog(f, tSaat, 40) * 0.6);
  const mp = project(c, [0.1, 2.3, -0.8]);
  const flicker = f < 14 ? (Math.floor(f / 3) % 2) * 1 : 1;
  return (
    <Stage
      c={c}
      sky={["#1b2450", "#24305e"]}
      light="blue"
      keyDir={[4, 8, 6]}
      span={7}
      overlay={
        <>
          <Chip at={0} text="BIJLI AUR AC" x={960} y={120} size={80} color="#9fd3f2" />
          <Pill at={tSaat} text="₹7,000" x={mp.x} y={mp.y} dot="#c81e3a" size={46} />
        </>
      }
    >
      <Ground c="#4a4f5e" />
      {/* brick wall */}
      <RB w={14} h={5} d={0.3} c="#c66a4a" p={[0, 0, -1.3]} />
      {Array.from({ length: 10 }).map((_, r) => (
        <RB key={r} w={14} h={0.03} d={0.02} c="#e8b9a0" p={[0, r * 0.5 + 0.25, -1.14]} rad={0.005} />
      ))}
      {/* meter box */}
      <RB w={1.3} h={1.6} d={0.4} c="#d8dde3" p={[-0.8, 1.2, -1.0]} o={0.035} />
      <P g={gCyl(1)} c="#bfe6ff" p={[-0.8, 2.15, -0.78]} r={[Math.PI / 2, 0, 0]} s={[0.4, 0.05, 0.4]} m={{ r: 0.1, op: 0.55 }} />
      <group position={[-0.8, 2.15, -0.8]} rotation={[0, 0, 0]}>
        <group rotation={[0, 0, spin]}>
          <RB w={0.7} h={0.06} d={0.03} c="#1b1f4b" base={false} />
          <P g={gSphere()} c="#c81e3a" p={[0.3, 0, 0.02]} s={0.05} shadow={false} />
        </group>
      </group>
      <RB w={0.8} h={0.25} d={0.05} c="#1b1f4b" p={[-0.8, 1.45, -0.78]} m={{ e: "#38ff8a", ei: 0.25 }} />
      {/* meter slot glows when notes go in */}
      <RB w={0.6} h={0.06} d={0.06} c="#2a2a2a" p={[-0.8, 2.78, -0.78]} />
      {/* cables */}
      <RB w={0.08} h={2.5} d={0.08} c="#222" p={[-0.4, 2.8, -1.05]} />
      <RB w={4} h={0.08} d={0.08} c="#222" p={[1.2, 4.0, -1.05]} />
      {/* AC units */}
      {[1.8, 3.6].map((x, i) => {
        const on = f > tAC + i * 6;
        return (
          <group key={x} position={[x, 2.9, -0.95]}>
            <RB w={1.5} h={0.55} d={0.4} c="#f7f7f7" o={0.03} base={false} />
            <RB w={1.3} h={0.06} d={0.05} c="#9aa6b2" p={[0, -0.18, 0.21]} r={[on ? -0.5 : 0, 0, 0]} base={false} />
            <P g={gSphere()} c="#38ff8a" p={[0.6, 0.15, 0.21]} s={0.03} m={{ e: on ? "#38ff8a" : "#333", ei: 1.5 }} shadow={false} />
            {on
              ? Array.from({ length: 6 }).map((_, k) => {
                  const t = ((f - tAC + k * 9) % 40) / 40;
                  return <RB key={k} w={0.9} h={0.03} d={0.03} c="#bfe6ff" p={[((k % 3) - 1) * 0.35, -0.35 - t * 1.2, 0.3 + t * 0.6]} base={false} m={{ op: 0.8 * (1 - t), e: "#bfe6ff", ei: 0.6 }} />;
                })
              : null}
          </group>
        );
      })}
      {/* outdoor compressor */}
      <group position={[2.6, 0, -0.5]}>
        <RB w={1.4} h={1.0} d={0.7} c="#e8e8e8" o={0.03} />
        <group position={[-0.2, 0.5, 0.36]} rotation={[0, 0, f > tAC ? f * 0.5 : 0]}>
          {[0, 1, 2].map((k) => (
            <RB key={k} w={0.6} h={0.12} d={0.02} c="#7f8a95" r={[0, 0, (k * Math.PI * 2) / 3]} base={false} />
          ))}
        </group>
      </group>
      {/* bulbs */}
      {[-3.5, -2.3].map((x, i) => (bulbsOn && flicker ? <Bulb key={i} p={[x, 3.6, -0.9]} c="#fff2b0" i={1.8} /> : <P key={i} g={gSphere()} c="#888" p={[x, 3.6, -0.9]} s={0.12} />))}
      {f < 20 ? <Dust p={[-0.8, 2.0, -0.6]} f={f} a={2} d={18} n={8} s={0.5} c="#fff27a" /> : null}
      {Array.from({ length: 7 }).map((_, i) => (
        <FlyNote key={i} f={f} s={tSaat + i * 4} d={24} a={[2.5, 0.6, 2.5]} b={[-0.8, 2.8, -0.78]} arc={1.2} i={i} />
      ))}
      <Char look={LOOKS.uncle} f={f} p={[-0.8, 0, 1.7]} ry={0.6} e={f > tSaat ? "worry" : "neutral"} eyeLook={[0.7, 0.3]} pose={{ armR: f > tSaat ? [2.3, -0.4] : undefined }} seed={5} />
    </Stage>
  );
};

// ---------------- S05c: maintenance + dusre kharch ----------------
export const S05c: React.FC<SceneProps> = ({ from }) => {
  const f = useCurrentFrame();
  const L = useL(from);
  const tDusre = L(6, "dusre"), tPaanch = L(6, "paanch");
  const c = camAt(f, [
    { f: -20, p: [2.4, 1.5, 5.8], t: [0.2, 1.45, 0], fov: 42 },
    { f: 200, p: [0.2, 1.7, 5.8], t: [0.3, 1.45, 0], fov: 42 },
  ]);
  const hits = [8, 26, 44, 62, 80, 98, 130, 148, 166];
  let arm = 0.6;
  let lastHit = -100;
  for (const h of hits) {
    const d = f - h;
    if (d >= -10 && d < 8) arm = d < 0 ? 0.6 + 1.6 * (1 - Math.abs(d) / 10) : 0.6 + 1.6 * (d / 8) * 0.2;
    if (d >= 0) lastHit = h;
  }
  const tb = project(c, [2.4, 1.4, 1.2]);
  return (
    <Stage
      c={c}
      sky={["#e7d2b0", "#e7d2b0"]}
      light="warm"
      keyDir={[-3, 8, 5]}
      span={7}
      flash={1}
      overlay={
        <>
          <Chip at={0} text="MAINTENANCE" x={960} y={120} size={80} />
          <Chip at={tDusre} text="DUSRE KHARCH" x={960} y={215} size={64} color="#ffd24a" />
          <Pill at={tPaanch} text="₹5,000" x={tb.x} y={tb.y} dot="#c81e3a" size={46} />
        </>
      }
    >
      <Ground c="#8f7a62" />
      <RB w={12} h={5} d={0.3} c="#d9c4a0" p={[0, 0, -2.4]} />
      {/* shelves */}
      {[0.6, 1.5, 2.4].map((y, i) => (
        <RB key={i} w={3} h={0.08} d={0.6} c="#7a5236" p={[-2.6, y, -1.9]} o={0.02} />
      ))}
      {[0, 1, 2].map((k) => (
        <P key={k} g={gCyl(1)} c={["#2e5bc9", "#e2683c", "#1fa463"][k]} p={[-3.4 + k * 0.8, 0.95, -1.9]} s={[0.25, 0.6, 0.25]} o={0.02} />
      ))}
      {/* ladder */}
      <group position={[3.2, 0, -1.6]} rotation={[-0.2, -0.3, 0]}>
        {[-0.35, 0.35].map((x) => (
          <RB key={x} w={0.08} h={3.2} d={0.08} c="#c9a227" p={[x, 0, 0]} />
        ))}
        {[0.5, 1.1, 1.7, 2.3, 2.9].map((y) => (
          <RB key={y} w={0.7} h={0.06} d={0.06} c="#c9a227" p={[0, y, 0]} />
        ))}
      </group>
      {/* broken chair being fixed */}
      <group position={[0.7, 0, 0.3]} rotation={[0, -0.4, f < 60 ? 0.12 : 0]}>
        <Chair p={[0, 0, 0]} />
      </group>
      {hits.map((h) => (
        <Dust key={h} p={[0.6, 0.6, 0.4]} f={f} a={h} d={16} n={6} s={0.4} c="#ffe28a" />
      ))}
      {/* "dusre kharch": paint bucket + bulb box pop in */}
      <group position={[-2.0, drop(f, tDusre, 14, 3), 1.4]} scale={[1, squash(f, tDusre + 14), 1]}>
        <P g={gCyl(0.9)} c="#9fd3f2" p={[0, 0.3, 0]} s={[0.3, 0.6, 0.3]} o={0.02} />
        <P g={gTorus(0.08, Math.PI)} c="#555" p={[0, 0.6, 0]} s={0.25} />
      </group>
      <group position={[-1.3, drop(f, tDusre + 10, 14, 3), 2.1]} scale={[1, squash(f, tDusre + 24), 1]}>
        <RB w={0.5} h={0.4} d={0.4} c="#f2c230" o={0.02} />
      </group>
      <Dust p={[-2.0, 0, 1.4]} f={f} a={tDusre + 14} d={20} n={8} s={0.6} />
      {/* toolbox that eats the notes */}
      <group position={[2.4, 0, 1.2]}>
        <RB w={0.9} h={0.45} d={0.45} c="#c81e3a" o={0.025} />
        <RB w={0.9} h={0.06} d={0.45} c="#a3172f" p={[0, 0.45 + (f > tPaanch ? 0.25 : 0), -0.2]} r={[f > tPaanch ? -1.0 : 0, 0, 0]} o={0.02} />
      </group>
      {Array.from({ length: 5 }).map((_, i) => (
        <FlyNote key={i} f={f} s={tPaanch + i * 5} d={24} a={[-3, 2.5, 1]} b={[2.4, 0.5, 1.2]} arc={1.3} i={i} />
      ))}
      <Char
        look={LOOKS.mech}
        f={f}
        p={[-0.6, 0, 0.0]}
        ry={1.0}
        e={f > lastHit && f < lastHit + 6 ? "angry" : "neutral"}
        pose={{ armR: [arm, 0.1], armL: [0.8, 0.2], lean: 0.2 }}
        rightHand={
          <group rotation={[Math.PI / 2, 0, 0]}>
            <P g={gCyl(1)} c="#7a5236" s={[0.04, 0.5, 0.04]} p={[0, 0.1, 0]} o={0.01} />
            <RB w={0.12} h={0.3} d={0.12} c="#5d6a77" p={[0, 0.35, 0]} r={[0, 0, Math.PI / 2]} base={false} o={0.012} />
          </group>
        }
        seed={9}
      />
    </Stage>
  );
};

// ---------------- S06: three bins + 68,000 left ----------------
export const S06: React.FC<SceneProps> = ({ from }) => {
  const f = useCurrentFrame();
  const L = useL(from);
  const tBache = L(7, "bache"), tAdsath = L(7, "adsath");
  const c = camAt(f, [
    { f: -20, p: [0.5, 8.5, 8.5], t: [0, 0.4, -0.5], fov: 40 },
    { f: 250, p: [3.0, 6.0, 7.2], t: [0.2, 0.6, -0.5], fov: 40 },
  ]);
  const n = Math.round(lerp(22, 17, prog(f, 4, tAdsath - 4, (t) => t)));
  const bins: { p: V3; c: string; label: string; k: number }[] = [
    { p: [-3.4, 0, 2.0], c: "#2e5bc9", label: "STAFF", k: 0 },
    { p: [0, 0, 3.0], c: "#9fd3f2", label: "BIJLI + AC", k: 1 },
    { p: [3.4, 0, 2.0], c: "#e2683c", label: "MAINTENANCE", k: 2 },
  ];
  const pp = project(c, [0, 1.6, 0]);
  return (
    <Stage
      c={c}
      sky={["#3a1f4b", "#7a3a3a"]}
      light="gold"
      keyDir={[2, 10, 6]}
      span={8}
      flash={-1}
      overlay={<Pill at={tAdsath} text="BACHE ₹68,000" x={pp.x} y={pp.y - 30} dot="#1fa463" size={50} />}
    >
      <Ground c="#4a2a3a" />
      <MoneyTable f={f} />
      <Pile n={n} f={f} />
      {bins.map((b) => (
        <Bin key={b.label} p={b.p} c={b.c} label={b.label} w={1.5} h={0.9} />
      ))}
      {Array.from({ length: 15 }).map((_, i) => {
        const b = bins[i % 3];
        return <FlyNote key={i} f={f} s={4 + i * 8} d={26} a={[PILE_POS[i % 12][0], 1.6, PILE_POS[i % 12][2]]} b={[b.p[0], 0.4, b.p[2]]} arc={1.6} i={i} />;
      })}
      {bins.map((b) => (
        <Stack key={b.label} n={2} p={[b.p[0], 0.08, b.p[2]]} s={0.8} frac={prog(f, 30 + b.k * 20, 60, (t) => t)} />
      ))}
      <Char
        look={LOOKS.uncle}
        f={f}
        p={[-2.4, 0, -2.0]}
        ry={0.5}
        e={f > tBache ? "happy" : "neutral"}
        pose={{ armR: f > tBache ? [1.3, 0.5] : undefined }}
        seed={5}
      />
      {f > tAdsath ? <Dust p={[0, 1.4, 0]} f={f} a={tAdsath} d={30} n={12} s={1} c="#ffe9a0" /> : null}
    </Stage>
  );
};

