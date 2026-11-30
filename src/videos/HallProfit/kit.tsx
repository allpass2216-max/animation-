// HallProfit 3D kit: geometry cache, toon-outlined parts, lights, sky, chibi character rig, money + props.
import React, { useLayoutEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { FONT_FAMILY } from "../../lib/fonts";

export type V3 = [number, number, number];

// ---------- math ----------
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const eio = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const eout = (t: number) => 1 - Math.pow(1 - t, 3);
export const ein = (t: number) => t * t * t;
export const back = (t: number) => {
  const c1 = 1.9, c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
/** 0..1 progress of f between a and a+d, eased */
export const prog = (f: number, a: number, d: number, e: (t: number) => number = eio) => e(clamp((f - a) / Math.max(1, d)));
/** keyframed scalar: [[frame,value],...] eased in/out per segment */
export const kf = (f: number, keys: [number, number][], e: (t: number) => number = eio) => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [f0, v0] = keys[i], [f1, v1] = keys[i + 1];
    if (f <= f1) return lerp(v0, v1, e(clamp((f - f0) / Math.max(1, f1 - f0))));
  }
  return keys[keys.length - 1][1];
};
/** pop-in scale with overshoot that starts at frame a */
export const pop = (f: number, a: number, d = 14) => (f < a ? 0 : back(clamp((f - a) / d)));
/** bouncing drop: falls from h at frame a, lands at a+d, small bounce after */
export const drop = (f: number, a: number, d: number, h: number) => {
  if (f < a) return h;
  const t = (f - a) / d;
  if (t < 1) return h * (1 - t * t);
  const t2 = (f - a - d) / (d * 0.5);
  if (t2 < 1) return h * 0.12 * Math.sin(Math.PI * t2);
  return 0;
};
/** squash factor right after a landing at frame land */
export const squash = (f: number, land: number) => {
  const t = (f - land) / 10;
  if (t < 0 || t > 1.6) return 1;
  return 1 - 0.25 * Math.sin(Math.PI * Math.min(1, t)) * (1 - t * 0.4);
};
/** smooth value noise (sum of sines) */
export const sn = (t: number, seed = 0) =>
  Math.sin(t * 0.71 + seed * 1.3) * 0.5 + Math.sin(t * 1.37 + seed * 2.1) * 0.3 + Math.sin(t * 2.13 + seed * 0.7) * 0.2;

// ---------- camera ----------
export type CamKey = { f: number; p: V3; t: V3; fov?: number };
export type CamState = { p: V3; t: V3; fov: number };
export const VW = 1080, VH = 1920;
/** 9:16 conversion of a camera designed for 16:9: wider vertical FOV + dolly back along the view line
    so the subjects keep most of their horizontal room. k = dolly-back factor, lift = target raise (world units). */
export const vert = (c: CamState, k = 1.35, lift = 0): CamState => {
  const d = [0, 1, 2].map((i) => c.p[i] - c.t[i]);
  const t: V3 = [c.t[0], c.t[1] + lift, c.t[2]];
  return { p: [t[0] + d[0] * k, t[1] + d[1] * k, t[2] + d[2] * k], t, fov: Math.min(80, c.fov * 1.55) };
};
const cr = (p0: number, p1: number, p2: number, p3: number, t: number) => {
  const t2 = t * t, t3 = t2 * t;
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
};
/** Catmull-Rom through keys with eased time per segment + smooth noise drift + optional shake */
export const camAt = (f: number, keys: CamKey[], drift = 0.05, shake?: { at: number; amp: number }[], vk: { k?: number; lift?: number } = {}): CamState => {
  let i = 0;
  while (i < keys.length - 2 && f > keys[i + 1].f) i++;
  const k1 = keys[i], k2 = keys[Math.min(i + 1, keys.length - 1)];
  const k0 = keys[Math.max(0, i - 1)], k3 = keys[Math.min(keys.length - 1, i + 2)];
  const t = k2 === k1 ? 0 : eio(clamp((f - k1.f) / Math.max(1, k2.f - k1.f)));
  const P = [0, 1, 2].map((j) => cr(k0.p[j], k1.p[j], k2.p[j], k3.p[j], t)) as V3;
  const T = [0, 1, 2].map((j) => cr(k0.t[j], k1.t[j], k2.t[j], k3.t[j], t)) as V3;
  const fov = lerp(k1.fov ?? 40, k2.fov ?? k1.fov ?? 40, t);
  const out = (p: V3, tt: V3): CamState => vert({ p, t: tt, fov }, vk.k ?? 1.15, vk.lift ?? 0.35);
  const s = f / 60;
  let sx = sn(s * 0.6, 1) * drift, sy = sn(s * 0.5, 2) * drift * 0.7;
  if (shake) {
    for (const sh of shake) {
      const d = (f - sh.at) / 22;
      if (d >= 0 && d < 1) {
        const a = sh.amp * (1 - d) * (1 - d);
        sx += sn(f * 0.9, 5) * a;
        sy += sn(f * 1.1, 9) * a;
      }
    }
  }
  return out([P[0] + sx, P[1] + sy, P[2]], [T[0] + sx * 0.5, T[1] + sy * 0.5, T[2]]);
};

export const Cam: React.FC<{ c: CamState }> = ({ c }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  useLayoutEffect(() => {
    camera.position.set(...c.p);
    camera.fov = c.fov;
    camera.aspect = size.width / size.height;
    camera.near = 0.1;
    camera.far = 400;
    camera.lookAt(...c.t);
    camera.updateProjectionMatrix();
  });
  return null;
};
const projCam = new THREE.PerspectiveCamera(40, 9 / 16, 0.1, 400);
/** world point -> screen px (1920x1080) for overlays */
export const project = (c: CamState, p: V3, W = VW, H = VH) => {
  projCam.position.set(...c.p);
  projCam.fov = c.fov;
  projCam.aspect = W / H;
  projCam.lookAt(...c.t);
  projCam.updateProjectionMatrix();
  projCam.updateMatrixWorld();
  const v = new THREE.Vector3(...p).project(projCam);
  return { x: (v.x * 0.5 + 0.5) * W, y: (-v.y * 0.5 + 0.5) * H, behind: v.z > 1 };
};

// ---------- geometry + materials ----------
const G = new Map<string, THREE.BufferGeometry>();
const geo = (key: string, make: () => THREE.BufferGeometry) => {
  let g = G.get(key);
  if (!g) {
    g = make();
    G.set(key, g);
  }
  return g;
};
export const gSphere = () => geo("s", () => new THREE.SphereGeometry(1, 32, 22));
export const gBox = () => geo("b", () => new THREE.BoxGeometry(1, 1, 1));
export const gRBox = (r = 0.08) => geo("rb" + r, () => new RoundedBoxGeometry(1, 1, 1, 3, r));
export const gCyl = (top = 1, seg = 32) => geo("c" + top + seg, () => new THREE.CylinderGeometry(top, 1, 1, seg));
export const gCap = (len: number) => geo("cap" + len, () => new THREE.CapsuleGeometry(1, len, 8, 20));
export const gTorus = (tube: number, arc = Math.PI * 2) =>
  geo("t" + tube + arc, () => new THREE.TorusGeometry(1, tube, 12, 40, arc));
export const gCone = () => geo("cone", () => new THREE.ConeGeometry(1, 1, 24));
export const gPlane = () => geo("pl", () => new THREE.PlaneGeometry(1, 1));

const M = new Map<string, THREE.Material>();
export const mat = (color: string, o: { r?: number; m?: number; e?: string; ei?: number; side?: THREE.Side; op?: number } = {}) => {
  const key = [color, o.r, o.m, o.e, o.ei, o.side, o.op].join("|");
  let m = M.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color,
      roughness: o.r ?? 0.72,
      metalness: o.m ?? 0,
      emissive: o.e ? new THREE.Color(o.e) : undefined,
      emissiveIntensity: o.ei ?? 1,
      side: o.side ?? THREE.FrontSide,
      transparent: o.op !== undefined,
      opacity: o.op ?? 1,
    });
    M.set(key, m);
  }
  return m;
};
export const INK = "#23182b";
const inkMat = () => {
  let m = M.get("__ink");
  if (!m) {
    m = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
    M.set("__ink", m);
  }
  return m;
};

type PartProps = {
  g: THREE.BufferGeometry;
  c: string | THREE.Material;
  p?: V3;
  r?: V3;
  s?: V3 | number;
  o?: number; // outline thickness in world units (0 = none)
  shadow?: boolean;
  recv?: boolean;
  m?: { r?: number; m?: number; e?: string; ei?: number; op?: number };
};
/** mesh + inverted-hull ink outline */
export const P: React.FC<PartProps> = ({ g, c, p = [0, 0, 0], r = [0, 0, 0], s = 1, o = 0, shadow = true, recv = true, m }) => {
  const sc: V3 = typeof s === "number" ? [s, s, s] : s;
  const material = typeof c === "string" ? mat(c, m) : c;
  return (
    <group position={p} rotation={r}>
      <mesh geometry={g} material={material} scale={sc} castShadow={shadow} receiveShadow={recv} />
      {o > 0 ? (
        <mesh geometry={g} material={inkMat()} scale={sc.map((v) => v + o * 2) as V3} />
      ) : null}
    </group>
  );
};
/** rounded box helper (w,h,d), positioned by its bottom centre when base=true */
export const RB: React.FC<{ w: number; h: number; d: number; c: string; p?: V3; r?: V3; o?: number; rad?: number; base?: boolean; m?: PartProps["m"] }> = ({
  w, h, d, c, p = [0, 0, 0], r, o = 0, rad = 0.08, base = true, m,
}) => <P g={gRBox(Math.min(rad, Math.min(w, h, d) / 2 - 0.001))} c={c} p={[p[0], p[1] + (base ? h / 2 : 0), p[2]]} r={r} s={[w, h, d]} o={o} m={m} />;

// ---------- text textures (signboards, notes, screens) ----------
const TX = new Map<string, THREE.CanvasTexture>();
export const textTex = (text: string, o: { bg?: string; fg?: string; w?: number; h?: number; size?: number; border?: string; weight?: number } = {}) => {
  const key = JSON.stringify([text, o]);
  let t = TX.get(key);
  if (!t) {
    const W = o.w ?? 1024, H = o.h ?? 256;
    const cv = document.createElement("canvas");
    cv.width = W;
    cv.height = H;
    const x = cv.getContext("2d")!;
    x.fillStyle = o.bg ?? "#f2c230";
    x.fillRect(0, 0, W, H);
    if (o.border) {
      x.strokeStyle = o.border;
      x.lineWidth = H * 0.08;
      x.strokeRect(H * 0.06, H * 0.06, W - H * 0.12, H - H * 0.12);
    }
    x.fillStyle = o.fg ?? "#23182b";
    x.textAlign = "center";
    x.textBaseline = "middle";
    const lines = text.split("\n");
    const size = o.size ?? H * (lines.length > 1 ? 0.36 : 0.56);
    x.font = `${o.weight ?? 800} ${size}px ${FONT_FAMILY}, sans-serif`;
    lines.forEach((l, i) => x.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * size * 1.1, W * 0.92));
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    TX.set(key, t);
  }
  return t;
};
export const Sign: React.FC<{ text: string; w: number; h: number; p: V3; r?: V3; bg?: string; fg?: string; glow?: number; border?: string }> = ({
  text, w, h, p, r, bg, fg, glow = 0, border,
}) => {
  const tex = textTex(text, { bg, fg, w: 1024, h: Math.round((1024 * h) / w), border });
  const m = useMemo(
    () => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, emissive: new THREE.Color("#ffffff"), emissiveMap: tex, emissiveIntensity: glow }),
    [tex, glow],
  );
  return (
    <group position={p} rotation={r}>
      <RB w={w + 0.08} h={h + 0.08} d={0.06} c={INK} p={[0, 0, -0.035]} base={false} rad={0.02} />
      <mesh material={m} scale={[w, h, 1]} receiveShadow>
        <planeGeometry args={[1, 1]} />
      </mesh>
    </group>
  );
};

// ---------- sky + lights ----------
export const Sky: React.FC<{ top: string; bottom: string }> = ({ top, bottom }) => {
  const m = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: { a: { value: new THREE.Color(top) }, b: { value: new THREE.Color(bottom) } },
        vertexShader: "varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
        fragmentShader:
          "uniform vec3 a; uniform vec3 b; varying vec3 vp; void main(){ float h = clamp(vp.y*1.6+0.15,0.0,1.0); gl_FragColor = vec4(mix(b,a,h),1.0); #include <colorspace_fragment>\n }",
      }),
    [top, bottom],
  );
  return <mesh material={m} scale={300} geometry={gSphere()} />;
};

export type LightKind = "day" | "warm" | "night" | "red" | "gold" | "studio" | "blue";
const LIGHTS: Record<LightKind, { amb: string; ai: number; hemiS: string; hemiG: string; key: string; ki: number; rim: string; ri: number }> = {
  day: { amb: "#ffffff", ai: 0.35, hemiS: "#cfe8ff", hemiG: "#e8cfa8", key: "#fff1dc", ki: 2.6, rim: "#bfe0ff", ri: 0.9 },
  warm: { amb: "#ffe9cc", ai: 0.4, hemiS: "#ffe2b8", hemiG: "#b98b5e", key: "#ffd59a", ki: 2.4, rim: "#ffb36b", ri: 1.0 },
  night: { amb: "#4a5aa8", ai: 0.35, hemiS: "#5a6fd0", hemiG: "#1b1f4b", key: "#9fb4ff", ki: 0.9, rim: "#ffcf7a", ri: 1.4 },
  red: { amb: "#ff8a8a", ai: 0.3, hemiS: "#ff9a9a", hemiG: "#3a1020", key: "#ff5a5a", ki: 2.0, rim: "#ff2d55", ri: 1.6 },
  gold: { amb: "#ffe8b0", ai: 0.45, hemiS: "#fff0c8", hemiG: "#c08a2a", key: "#ffd27a", ki: 2.7, rim: "#ffe9a0", ri: 1.3 },
  studio: { amb: "#ffffff", ai: 0.45, hemiS: "#e6ecff", hemiG: "#d9c7b0", key: "#ffffff", ki: 2.3, rim: "#9fd3f2", ri: 1.2 },
  blue: { amb: "#cfe0ff", ai: 0.4, hemiS: "#bcd4ff", hemiG: "#596a8a", key: "#e3ecff", ki: 1.9, rim: "#7fb0ff", ri: 1.1 },
};
export const Lights: React.FC<{ kind: LightKind; key3?: V3; span?: number; center?: V3 }> = ({ kind, key3 = [6, 10, 6], span = 14, center = [0, 0, 0] }) => {
  const L = LIGHTS[kind];
  const target = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(...center);
    return o;
  }, [center[0], center[1], center[2]]);
  return (
    <>
      <ambientLight color={L.amb} intensity={L.ai} />
      <hemisphereLight args={[L.hemiS, L.hemiG, 0.9]} />
      <primitive object={target} />
      <directionalLight
        color={L.key}
        intensity={L.ki}
        position={[center[0] + key3[0], center[1] + key3[1], center[2] + key3[2]]}
        target={target}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-radius={4}
        shadow-camera-left={-span}
        shadow-camera-right={span}
        shadow-camera-top={span}
        shadow-camera-bottom={-span}
        shadow-camera-near={0.5}
        shadow-camera-far={60}
      />
      <directionalLight color={L.rim} intensity={L.ri} position={[center[0] - 6, center[1] + 5, center[2] - 8]} />
    </>
  );
};
export const Ground: React.FC<{ c: string; size?: number; y?: number }> = ({ c, size = 200, y = 0 }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} receiveShadow material={mat(c, { r: 0.95 })}>
    <planeGeometry args={[size, size]} />
  </mesh>
);

// ---------- characters ----------
export type Look = {
  skin: string;
  top: string; // shirt / kurta colour
  bottom: string;
  hair?: "short" | "bald" | "side" | "bun" | "cap" | "puff";
  hairC?: string;
  capC?: string;
  stache?: boolean;
  beard?: boolean;
  glasses?: boolean;
  chain?: boolean;
  kurta?: boolean;
  belly?: number; // 0..1
  tie?: string;
  jacket?: string;
  bindi?: boolean;
  shoes?: string;
  apron?: string;
};
export type Expr = "neutral" | "happy" | "proud" | "shock" | "worry" | "angry" | "sad" | "think" | "smirk";
export type Pose = {
  armL?: [number, number]; // [forward raise, side raise] radians at the shoulder
  armR?: [number, number];
  walk?: number; // walk phase in radians (advances while walking), undefined = standing
  lean?: number;
  tilt?: number; // head tilt (z)
  nod?: number; // head pitch
  turn?: number; // head yaw
  jump?: number; // height
  sq?: number; // squash (1 = none)
  sit?: boolean;
};
export const LOOKS: Record<string, Look> = {
  papa: { skin: "#b9784f", top: "#f3ead2", bottom: "#e7dcc0", hair: "short", hairC: "#1d1414", stache: true, kurta: true, shoes: "#6b3e1e" },
  uncle: { skin: "#c98d62", top: "#f2c230", bottom: "#f5f0e4", hair: "side", hairC: "#241818", stache: true, chain: true, kurta: true, belly: 1, jacket: "#7a1f3d", shoes: "#3a2418" },
  sweeper: { skin: "#8a5233", top: "#2e5bc9", bottom: "#1f3f8f", hair: "cap", capC: "#2e5bc9", shoes: "#222" },
  waiter: { skin: "#a86a44", top: "#ffffff", bottom: "#23232e", hair: "short", hairC: "#151010", tie: "#c81e3a", shoes: "#111" },
  mech: { skin: "#9a5d3a", top: "#6b7f8e", bottom: "#56697a", hair: "cap", capC: "#e2683c", stache: true, shoes: "#3a2a1a" },
  clerk: { skin: "#c48b62", top: "#cfe3f7", bottom: "#3a3f4a", hair: "short", hairC: "#2a1c14", glasses: true, tie: "#1b1f4b", shoes: "#111" },
  owner: { skin: "#a8724c", top: "#ffffff", bottom: "#ffffff", hair: "bald", hairC: "#d9d9d9", stache: true, glasses: true, kurta: true, belly: 0.6, shoes: "#6b3e1e" },
  guestA: { skin: "#d39a72", top: "#c81e3a", bottom: "#c81e3a", hair: "bun", hairC: "#1a1010", bindi: true, kurta: true, shoes: "#7a1f3d" },
  guestB: { skin: "#8f5a3a", top: "#1fa463", bottom: "#f3ead2", hair: "short", hairC: "#100c0c", kurta: true, shoes: "#3a2418" },
  guestC: { skin: "#b67b55", top: "#e2683c", bottom: "#e2683c", hair: "bun", hairC: "#22140e", bindi: true, kurta: true, shoes: "#7a1f3d" },
  guestD: { skin: "#c58c63", top: "#2e5bc9", bottom: "#f5f0e4", hair: "puff", hairC: "#1b1410", kurta: true, shoes: "#222" },
};

const BLINKS = [37, 160, 290, 398, 530, 655, 770, 905, 1040];
const blinkAt = (f: number, seed: number) => {
  const ff = (f + seed * 97) % 1100;
  for (const b of BLINKS) {
    const d = ff - b;
    if (d >= 0 && d < 8) return 1 - Math.sin((d / 8) * Math.PI) * 0.92;
  }
  return 1;
};

const Eye: React.FC<{ x: number; open: number; look: [number, number]; e: Expr }> = ({ x, open, look, e }) => {
  const big = e === "shock" ? 1.25 : 1;
  return (
    <group position={[x, 0.06, 0.47]} scale={[big, open * big, big]}>
      <P g={gSphere()} c="#ffffff" s={[0.135, 0.16, 0.07]} o={0.018} m={{ r: 0.3 }} shadow={false} />
      <P g={gSphere()} c="#1a1220" p={[look[0] * 0.04, look[1] * 0.04 - 0.01, 0.055]} s={[0.075, 0.09, 0.035]} m={{ r: 0.2 }} shadow={false} />
      <P g={gSphere()} c="#ffffff" p={[look[0] * 0.04 + 0.03, look[1] * 0.04 + 0.035, 0.085]} s={0.022} m={{ e: "#ffffff", ei: 0.8 }} shadow={false} />
    </group>
  );
};

const Mouth: React.FC<{ e: Expr; talk: number }> = ({ e, talk }) => {
  const y = -0.2, z = 0.5;
  const open = talk > 0.05 ? talk : 0;
  if (e === "shock" || open > 0) {
    const h = e === "shock" ? 0.13 : 0.03 + open * 0.08;
    return (
      <group position={[0, y - 0.02, z]}>
        <P g={gSphere()} c="#5a1626" s={[e === "shock" ? 0.1 : 0.11, h, 0.05]} o={0.018} shadow={false} />
        <P g={gSphere()} c="#e86a7a" p={[0, -h * 0.45, 0.02]} s={[0.06, h * 0.35, 0.03]} shadow={false} />
      </group>
    );
  }
  if (e === "sad" || e === "worry" || e === "angry") {
    return <P g={gTorus(0.18, Math.PI)} c={INK} p={[0, y - 0.07, z]} r={[0, 0, 0]} s={[0.1, 0.06, 0.06]} shadow={false} />;
  }
  if (e === "think" || e === "neutral") {
    return <P g={gCap(1)} c={INK} p={[0.02, y, z]} r={[0, 0, Math.PI / 2 + (e === "think" ? 0.25 : 0)]} s={[0.022, 0.05, 0.02]} shadow={false} />;
  }
  const w = e === "happy" || e === "proud" ? 0.14 : 0.11;
  return (
    <group position={[0, y + 0.03, z]}>
      {e === "happy" || e === "proud" ? (
        <P g={gSphere()} c="#5a1626" p={[0, -0.04, -0.01]} s={[w * 0.85, 0.07, 0.04]} r={[0, 0, 0]} shadow={false} />
      ) : null}
      <P g={gTorus(0.16, Math.PI)} c={INK} r={[0, 0, Math.PI]} s={[w, e === "smirk" ? 0.05 : 0.09, 0.06]} shadow={false} />
    </group>
  );
};

const BROW: Record<Expr, [number, number]> = {
  neutral: [0, 0], happy: [0.04, 0.15], proud: [0.05, 0.25], shock: [0.12, 0.1], worry: [0.03, -0.45], angry: [-0.04, 0.5],
  sad: [0.0, -0.5], think: [0.06, -0.2], smirk: [0.04, 0.3],
};

export const Char: React.FC<{
  look: Look;
  f: number;
  p?: V3;
  ry?: number;
  sc?: number;
  e?: Expr;
  talk?: boolean;
  pose?: Pose;
  seed?: number;
  rightHand?: React.ReactNode;
  leftHand?: React.ReactNode;
  eyeLook?: [number, number];
}> = ({ look, f, p = [0, 0, 0], ry = 0, sc = 1, e = "neutral", talk = false, pose = {}, seed = 0, rightHand, leftHand, eyeLook = [0, 0] }) => {
  const o = 0.03;
  const breathe = Math.sin((f + seed * 31) / 38) * 0.018;
  const sway = Math.sin((f + seed * 17) / 70) * 0.03;
  const walking = pose.walk !== undefined;
  const ph = pose.walk ?? 0;
  const legA = walking ? Math.sin(ph) * 0.55 : 0;
  const bob = walking ? Math.abs(Math.sin(ph)) * 0.08 : 0;
  const belly = look.belly ?? 0;
  const bw = 0.4 + belly * 0.1;
  const sq = pose.sq ?? 1;
  const talkAmt = talk ? Math.max(0, Math.sin(f * 0.9 + seed) * 0.5 + Math.sin(f * 0.37) * 0.5) : 0;
  const armBase = (side: 1 | -1, a?: [number, number]) => {
    const swing = walking ? -Math.sin(ph) * 0.5 * side : Math.sin((f + seed * 11) / 45) * 0.04;
    return [(a ? a[0] : 0) + swing, (a ? a[1] : 0.12) * side] as [number, number];
  };
  const [lx, lz] = armBase(-1, pose.armL);
  const [rx, rz] = armBase(1, pose.armR);
  const skin = look.skin;
  const top = look.top;
  const sitDrop = pose.sit ? -0.32 : 0;
  const hairC = look.hairC ?? "#1a1010";
  return (
    <group position={[p[0], p[1] + (pose.jump ?? 0) + bob + sitDrop, p[2]]} rotation={[0, ry, 0]} scale={[sc / Math.sqrt(sq), sc * sq, sc / Math.sqrt(sq)]}>
      {/* contact shadow blob */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012 - (pose.jump ?? 0) - bob - sitDrop, 0]} material={mat("#000000", { op: 0.22 })} scale={[0.55, 0.45, 1]}>
        <circleGeometry args={[1, 24]} />
      </mesh>
      {/* legs */}
      {[-1, 1].map((s) => (
        <group key={s} position={[0.15 * s, 0.56, 0]} rotation={[pose.sit ? -1.4 : legA * s, 0, 0]}>
          <P g={gCap(1.5)} c={look.bottom} p={[0, -0.26, 0]} s={[0.14, 0.13, 0.14]} o={o} />
          <P g={gSphere()} c={look.shoes ?? "#2a1d16"} p={[0, -0.5, 0.07]} s={[0.15, 0.1, 0.22]} o={o} />
        </group>
      ))}
      {/* torso */}
      <group position={[0, 0.95 + breathe * 0.5, 0]} rotation={[pose.lean ?? 0, 0, sway * 0.3]}>
        <P g={gCap(0.5)} c={top} s={[bw, 0.36 * (1 + breathe), 0.34 + belly * 0.1]} o={o} />
        {look.kurta ? <P g={gCyl(0.75)} c={top} p={[0, -0.36, 0]} s={[bw * 1.04, 0.34, 0.36 + belly * 0.1]} o={o} /> : null}
        {look.jacket ? (
          <>
            <P g={gCap(0.5)} c={look.jacket} p={[-0.2, 0.03, 0.02]} s={[bw * 0.55, 0.34, 0.33 + belly * 0.1]} o={o} />
            <P g={gCap(0.5)} c={look.jacket} p={[0.2, 0.03, 0.02]} s={[bw * 0.55, 0.34, 0.33 + belly * 0.1]} o={o} />
          </>
        ) : null}
        {look.apron ? <RB w={0.5} h={0.6} d={0.05} c={look.apron} p={[0, -0.45, 0.33 + belly * 0.1]} o={0.02} /> : null}
        {look.tie ? (
          <P g={gRBox(0.02)} c={look.tie} p={[0, 0.05, 0.33]} r={[0.1, 0, 0]} s={[0.08, 0.38, 0.03]} o={0.015} />
        ) : null}
        {look.chain ? <P g={gTorus(0.12)} c="#ffcc33" p={[0, 0.3, 0.12]} r={[1.25, 0, 0]} s={[0.24, 0.24, 0.24]} m={{ m: 0.8, r: 0.25 }} /> : null}
        {/* arms */}
        {(
          [
            [-1, lx, lz, leftHand],
            [1, rx, rz, rightHand],
          ] as const
        ).map(([s, ax, az, hand]) => (
          <group key={s} position={[(bw + 0.06) * s, 0.22, 0]} rotation={[-ax, 0, az]}>
            <P g={gCap(1.4)} c={top} p={[0, -0.22, 0]} s={[0.11, 0.11, 0.11]} o={o} />
            <P g={gSphere()} c={skin} p={[0, -0.47, 0]} s={0.12} o={o} />
            {hand ? <group position={[0, -0.55, 0.05]}>{hand}</group> : null}
          </group>
        ))}
        {/* head */}
        <group position={[0, 0.82 + breathe * 0.3, 0]} rotation={[pose.nod ?? 0, pose.turn ?? 0, (pose.tilt ?? 0) + sway * 0.5]}>
          <P g={gSphere()} c={skin} s={[0.56, 0.54, 0.52]} o={o} m={{ r: 0.6 }} />
          {[-1, 1].map((s) => (
            <P key={s} g={gSphere()} c={skin} p={[0.54 * s, 0, 0]} s={[0.08, 0.12, 0.08]} o={0.02} />
          ))}
          {/* hair */}
          {look.hair === "short" || look.hair === "puff" ? (
            <group rotation={[-0.45, 0, 0]}>
              <P g={geo("hairS", () => new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.34))} c={hairC} s={[0.58, look.hair === "puff" ? 0.66 : 0.58, 0.56]} p={[0, 0.02, -0.02]} o={o} />
            </group>
          ) : null}
          {look.hair === "side" || look.hair === "bald" ? (
            <P g={gTorus(0.28, Math.PI * 1.3)} c={hairC} p={[0, 0.05, -0.04]} r={[Math.PI / 2, 0, -Math.PI * 0.15 - Math.PI]} s={[0.5, 0.5, 0.5]} o={0.02} />
          ) : null}
          {look.hair === "bun" ? (
            <>
              <group rotation={[-0.3, 0, 0]}>
                <P g={geo("hairS", () => new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.34))} c={hairC} s={[0.58, 0.6, 0.56]} o={o} />
              </group>
              <P g={gSphere()} c={hairC} p={[0, 0.25, -0.5]} s={0.2} o={o} />
            </>
          ) : null}
          {look.hair === "cap" ? (
            <>
              <group rotation={[-0.25, 0, 0]}>
                <P g={geo("hairS", () => new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.34))} c={look.capC ?? "#2e5bc9"} s={[0.59, 0.6, 0.57]} o={o} />
              </group>
              <P g={gCyl(1)} c={look.capC ?? "#2e5bc9"} p={[0, 0.3, 0.42]} r={[0.25, 0, 0]} s={[0.3, 0.03, 0.22]} o={0.02} />
            </>
          ) : null}
          {look.bindi ? <P g={gSphere()} c="#c81e3a" p={[0, 0.26, 0.5]} s={0.035} shadow={false} /> : null}
          {/* eyes, brows */}
          {[-1, 1].map((s) => {
            const [by, ba] = BROW[e];
            return (
              <React.Fragment key={s}>
                <Eye x={0.19 * s} open={blinkAt(f, seed) * (e === "happy" ? 0.8 : e === "angry" ? 0.75 : 1)} look={eyeLook} e={e} />
                <P g={gCap(1.6)} c={look.hairC === "#d9d9d9" ? "#9a9a9a" : INK} p={[0.19 * s, 0.27 + by, 0.47]} r={[0, 0, Math.PI / 2 - ba * s]} s={[0.03, 0.05, 0.03]} shadow={false} />
              </React.Fragment>
            );
          })}
          {look.glasses
            ? [-1, 1].map((s) => <P key={s} g={gTorus(0.12)} c="#1b1f4b" p={[0.19 * s, 0.06, 0.52]} s={[0.15, 0.15, 0.15]} m={{ m: 0.5, r: 0.3 }} />)
            : null}
          {/* nose, cheeks, mouth */}
          <P g={gSphere()} c={skin} p={[0, -0.06, 0.53]} s={[0.06, 0.05, 0.05]} o={0.015} />
          {[-1, 1].map((s) => (
            <P key={s} g={gSphere()} c="#ff8f8f" p={[0.32 * s, -0.12, 0.42]} s={[0.07, 0.04, 0.03]} m={{ op: 0.55 }} shadow={false} />
          ))}
          {look.stache ? (
            [-1, 1].map((s) => <P key={s} g={gCap(1)} c={hairC === "#d9d9d9" ? "#e8e8e8" : hairC} p={[0.08 * s, -0.12, 0.52]} r={[0, 0, (Math.PI / 2 - 0.35) * s]} s={[0.035, 0.06, 0.03]} o={0.012} />)
          ) : null}
          <Mouth e={e} talk={talkAmt} />
        </group>
      </group>
    </group>
  );
};

// ---------- money kit ----------
export const NOTE_GREEN = "#7fbf7a";
const noteTex = () => {
  let t = TX.get("__note");
  if (!t) {
    const cv = document.createElement("canvas");
    cv.width = 512;
    cv.height = 240;
    const x = cv.getContext("2d")!;
    const g = x.createLinearGradient(0, 0, 512, 240);
    g.addColorStop(0, "#a8d89a");
    g.addColorStop(1, "#7fbf7a");
    x.fillStyle = g;
    x.fillRect(0, 0, 512, 240);
    x.strokeStyle = "#3f7d45";
    x.lineWidth = 10;
    x.strokeRect(14, 14, 484, 212);
    x.fillStyle = "#e9f5e1";
    x.beginPath();
    x.ellipse(330, 120, 70, 70, 0, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = "#2f6b37";
    x.font = `800 120px ${FONT_FAMILY}, sans-serif`;
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillText("₹", 330, 128);
    x.fillRect(60, 70, 150, 16);
    x.fillRect(60, 110, 110, 16);
    x.fillRect(60, 150, 130, 16);
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    TX.set("__note", t);
  }
  return t;
};
const noteMat = () => {
  let m = M.get("__notemat");
  if (!m) {
    m = new THREE.MeshStandardMaterial({ map: noteTex(), roughness: 0.7, side: THREE.DoubleSide });
    M.set("__notemat", m);
  }
  return m;
};
/** single flat note (0.7 x 0.33) */
export const Note: React.FC<{ p?: V3; r?: V3; s?: number }> = ({ p = [0, 0, 0], r = [0, 0, 0], s = 1 }) => (
  <group position={p} rotation={r} scale={s}>
    <mesh material={noteMat()} rotation={[-Math.PI / 2, 0, 0]} scale={[0.7, 0.33, 1]} castShadow>
      <planeGeometry args={[1, 1]} />
    </mesh>
  </group>
);
/** a bundle of notes with a paper band */
export const Bundle: React.FC<{ p?: V3; r?: V3; s?: number }> = ({ p = [0, 0, 0], r = [0, 0, 0], s = 1 }) => (
  <group position={p} rotation={r} scale={s}>
    <RB w={0.7} h={0.14} d={0.33} c="#8fca86" rad={0.02} o={0.012} />
    <mesh material={noteMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.141, 0]} scale={[0.68, 0.31, 1]}>
      <planeGeometry args={[1, 1]} />
    </mesh>
    <RB w={0.12} h={0.15} d={0.34} c="#f3ead2" p={[-0.05, -0.005, 0]} rad={0.01} />
  </group>
);
/** stack of n bundles in a neat column */
export const Stack: React.FC<{ n: number; p?: V3; r?: V3; s?: number; frac?: number }> = ({ n, p = [0, 0, 0], r, s = 1, frac = 1 }) => {
  const k = Math.max(0, Math.round(n * frac));
  return (
    <group position={p} rotation={r} scale={s}>
      {Array.from({ length: k }).map((_, i) => (
        <Bundle key={i} p={[Math.sin(i * 2.3) * 0.02, i * 0.145, Math.cos(i * 1.7) * 0.02]} r={[0, Math.sin(i * 3.1) * 0.06, 0]} />
      ))}
    </group>
  );
};
export const GOLD = "#f2c230";
export const Coin: React.FC<{ p?: V3; r?: V3; s?: number }> = ({ p = [0, 0, 0], r = [0, 0, 0], s = 1 }) => (
  <group position={p} rotation={r} scale={s}>
    <P g={gCyl(1, 28)} c={GOLD} s={[0.2, 0.05, 0.2]} o={0.012} m={{ m: 0.75, r: 0.3 }} />
    <P g={gCyl(1, 28)} c="#ffd95a" p={[0, 0.002, 0]} s={[0.15, 0.052, 0.15]} m={{ m: 0.6, r: 0.25 }} shadow={false} />
  </group>
);
/** coin tower of height h (world units) */
export const CoinTower: React.FC<{ h: number; p?: V3; s?: number; c?: string }> = ({ h, p = [0, 0, 0], s = 1, c = GOLD }) => {
  const n = Math.max(0, Math.floor(h / 0.06));
  return (
    <group position={p} scale={s}>
      {h > 0.01 ? <P g={gCyl(1, 28)} c={c} p={[0, h / 2, 0]} s={[0.2, h, 0.2]} o={0.012} m={{ m: 0.75, r: 0.32 }} /> : null}
      {Array.from({ length: Math.min(n, 60) }).map((_, i) => (
        <P key={i} g={gTorus(0.08)} c="#c99a1a" p={[0, (i + 0.5) * (h / Math.max(1, n)), 0]} r={[Math.PI / 2, 0, 0]} s={[0.2, 0.2, 0.2]} m={{ m: 0.7, r: 0.35 }} shadow={false} />
      ))}
    </group>
  );
};
/** open-top labelled bin */
export const Bin: React.FC<{ p?: V3; c: string; w?: number; h?: number; label?: string; r?: V3 }> = ({ p = [0, 0, 0], c, w = 1.2, h = 0.8, label, r }) => (
  <group position={p} rotation={r}>
    <RB w={w} h={0.08} d={w} c={c} o={0.02} />
    {[
      [0, w / 2],
      [0, -w / 2],
    ].map(([x, z], i) => (
      <RB key={i} w={w} h={h} d={0.08} c={c} p={[x, 0, z]} o={0.02} rad={0.03} />
    ))}
    {[-1, 1].map((s) => (
      <RB key={s} w={0.08} h={h} d={w} c={c} p={[(w / 2) * s, 0, 0]} o={0.02} rad={0.03} />
    ))}
    {label ? <Sign text={label} w={w * 0.9} h={h * 0.42} p={[0, h * 0.5, w / 2 + 0.05]} bg="#ffffff" fg={INK} /> : null}
  </group>
);

// ---------- environment props ----------
export const Tree: React.FC<{ p: V3; s?: number; f: number; c?: string }> = ({ p, s = 1, f, c = "#6fb35a" }) => {
  const w = Math.sin(f / 50 + p[0]) * 0.04;
  return (
    <group position={p} scale={s}>
      <P g={gCyl(0.7)} c="#7a5236" p={[0, 0.7, 0]} s={[0.18, 1.4, 0.18]} o={0.025} />
      <group rotation={[0, 0, w]} position={[0, 1.4, 0]}>
        <P g={gSphere()} c={c} p={[0, 0.6, 0]} s={0.85} o={0.03} />
        <P g={gSphere()} c={c} p={[0.5, 0.3, 0.2]} s={0.55} o={0.03} />
        <P g={gSphere()} c={c} p={[-0.5, 0.35, -0.1]} s={0.6} o={0.03} />
      </group>
    </group>
  );
};
/** hanging bulbs between two points (catenary) */
export const Lights3D: React.FC<{ a: V3; b: V3; n?: number; sag?: number; f: number; colors?: string[] }> = ({ a, b, n = 14, sag = 0.5, f, colors = ["#ffd24a", "#ff7a3d", "#ff4d6d", "#ffe9a0"] }) => (
  <group>
    {Array.from({ length: n }).map((_, i) => {
      const t = i / (n - 1);
      const x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t) - Math.sin(Math.PI * t) * sag, z = lerp(a[2], b[2], t);
      const c = colors[i % colors.length];
      const tw = 0.6 + 0.4 * Math.sin(f / 8 + i * 1.7);
      return <P key={i} g={gSphere()} c={c} p={[x, y, z]} s={0.07} m={{ e: c, ei: 1.5 * tw }} shadow={false} />;
    })}
  </group>
);
export const Marigold: React.FC<{ a: V3; b: V3; n?: number; sag?: number }> = ({ a, b, n = 16, sag = 0.35 }) => (
  <group>
    {Array.from({ length: n }).map((_, i) => {
      const t = i / (n - 1);
      return (
        <P key={i} g={gSphere()} c={i % 2 ? "#ff9f1c" : "#ffcf33"} p={[lerp(a[0], b[0], t), lerp(a[1], b[1], t) - Math.sin(Math.PI * t) * sag, lerp(a[2], b[2], t)]} s={0.11} o={0.012} />
      );
    })}
  </group>
);
export const Chair: React.FC<{ p: V3; ry?: number; c?: string; cover?: string }> = ({ p, ry = 0, c = "#c9a227", cover = "#fff6e8" }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <RB w={0.55} h={0.1} d={0.55} c={cover} p={[0, 0.48, 0]} o={0.02} />
    <RB w={0.55} h={0.65} d={0.1} c={cover} p={[0, 0.55, -0.24]} o={0.02} />
    {[-1, 1].map((sx) => [-1, 1].map((sz) => <RB key={sx + "" + sz} w={0.06} h={0.48} d={0.06} c={c} p={[0.22 * sx, 0, 0.22 * sz]} />))}
  </group>
);
export const RoundTable: React.FC<{ p: V3; c?: string; cloth?: string }> = ({ p, cloth = "#fff6e8" }) => (
  <group position={p}>
    <P g={gCyl(1)} c={cloth} p={[0, 0.42, 0]} s={[0.8, 0.84, 0.8]} o={0.025} />
    <P g={gCyl(1)} c="#ffffff" p={[0, 0.86, 0]} s={[0.85, 0.05, 0.85]} o={0.02} />
    <P g={gCyl(0.6)} c="#ff9f1c" p={[0, 1.0, 0]} s={[0.12, 0.25, 0.12]} o={0.015} />
  </group>
);
export const Fan: React.FC<{ p: V3; f: number; speed?: number }> = ({ p, f, speed = 0.4 }) => (
  <group position={p}>
    <P g={gCyl(1)} c="#e8e8e8" p={[0, 0.25, 0]} s={[0.03, 0.5, 0.03]} />
    <P g={gCyl(1)} c="#ffffff" s={[0.14, 0.1, 0.14]} o={0.015} />
    <group rotation={[0, f * speed, 0]}>
      {[0, 1, 2].map((i) => (
        <RB key={i} w={0.9} h={0.02} d={0.16} c="#f5f5f5" p={[0.5 * Math.cos((i * 2 * Math.PI) / 3), -0.02, 0.5 * Math.sin((i * 2 * Math.PI) / 3)]} r={[0, (-i * 2 * Math.PI) / 3, 0.08]} o={0.012} base={false} />
      ))}
    </group>
  </group>
);
export const Bulb: React.FC<{ p: V3; c?: string; i?: number }> = ({ p, c = "#ffe9a0", i = 2 }) => (
  <>
    <P g={gSphere()} c={c} p={p} s={0.12} m={{ e: c, ei: i }} shadow={false} />
    <pointLight position={p} color={c} intensity={i * 1.6} distance={7} decay={2} />
  </>
);
/** 2-storey hall building facade (+x right, faces +z) */
export const HallBuilding: React.FC<{ p?: V3; f: number; night?: boolean; sign?: string; w?: number }> = ({ p = [0, 0, 0], f, night = false, sign = "MARRIAGE HALL", w = 10 }) => {
  const winC = night ? "#ffd88a" : "#9fd3f2";
  return (
    <group position={p}>
      <RB w={w} h={4.2} d={5} c="#f6e7cf" o={0.04} rad={0.1} />
      <RB w={w + 0.5} h={0.35} d={5.5} c="#e2683c" p={[0, 4.2, 0]} o={0.04} />
      {/* domes */}
      {[-1, 0, 1].map((s) => (
        <group key={s} position={[s * (w * 0.33), 4.55, 1.2]}>
          <P g={gSphere()} c={s === 0 ? "#f2c230" : "#e2683c"} s={[0.7, 0.75, 0.7]} o={0.035} />
          <P g={gCone()} c="#f2c230" p={[0, 0.95, 0]} s={[0.12, 0.45, 0.12]} o={0.02} />
        </group>
      ))}
      {/* arch gate */}
      <RB w={2.4} h={2.6} d={0.3} c="#e8d2ae" p={[0, 0, 2.55]} o={0.03} />
      <RB w={1.7} h={2.1} d={0.32} c={night ? "#ffcf7a" : "#7a1f3d"} p={[0, 0, 2.6]} m={night ? { e: "#ffb347", ei: 0.6 } : undefined} />
      {/* windows */}
      {[-1, 1].map((s) =>
        [0, 1].map((row) =>
          [0, 1].map((col) => (
            <RB key={`${s}${row}${col}`} w={0.9} h={1.0} d={0.1} c={winC} p={[s * (2.2 + col * 1.5), 0.6 + row * 1.8, 2.52]} o={0.025} m={night ? { e: "#ffc46b", ei: 0.8 } : { r: 0.2 }} />
          )),
        ),
      )}
      <Sign text={sign} w={4.4} h={0.8} p={[0, 3.35, 2.62]} bg="#7a1f3d" fg="#ffd24a" glow={night ? 0.5 : 0.15} border="#ffd24a" />
      <Marigold a={[-w / 2, 4.1, 2.62]} b={[w / 2, 4.1, 2.62]} n={30} sag={0.5} />
      <Lights3D a={[-w / 2, 3.9, 2.7]} b={[w / 2, 3.9, 2.7]} n={34} sag={0.9} f={f} />
    </group>
  );
};
export const Car: React.FC<{ p: V3; ry?: number; c?: string; f: number; moving?: boolean }> = ({ p, ry = 0, c = "#c81e3a", f, moving }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <RB w={2.2} h={0.6} d={1.1} c={c} p={[0, 0.25, 0]} o={0.03} rad={0.15} />
    <RB w={1.3} h={0.5} d={1.0} c={c} p={[-0.1, 0.82, 0]} o={0.03} rad={0.15} />
    <RB w={1.1} h={0.38} d={1.02} c="#bfe6ff" p={[-0.1, 0.87, 0]} rad={0.1} m={{ r: 0.15 }} />
    {[-0.7, 0.7].map((x) =>
      [-0.55, 0.55].map((z) => (
        <group key={`${x}${z}`} position={[x, 0.25, z]} rotation={[Math.PI / 2, moving ? -f * 0.3 : 0, 0]}>
          <P g={gCyl(1)} c="#1b1b22" s={[0.25, 0.18, 0.25]} o={0.02} />
        </group>
      )),
    )}
    <P g={gSphere()} c="#fff6c2" p={[1.1, 0.4, 0.35]} s={0.08} m={{ e: "#fff6c2", ei: 1 }} shadow={false} />
    <P g={gSphere()} c="#fff6c2" p={[1.1, 0.4, -0.35]} s={0.08} m={{ e: "#fff6c2", ei: 1 }} shadow={false} />
  </group>
);
export const Scooter: React.FC<{ p: V3; ry?: number; c?: string }> = ({ p, ry = 0, c = "#2e5bc9" }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <RB w={1.1} h={0.35} d={0.35} c={c} p={[0, 0.25, 0]} o={0.025} rad={0.12} />
    <RB w={0.15} h={0.6} d={0.3} c={c} p={[0.45, 0.3, 0]} o={0.025} />
    <P g={gCyl(1)} c="#1b1b22" p={[0.5, 1, 0]} r={[Math.PI / 2, 0, 0]} s={[0.04, 0.6, 0.04]} />
    {[-0.4, 0.5].map((x) => (
      <P key={x} g={gCyl(1)} c="#1b1b22" p={[x, 0.18, 0]} r={[Math.PI / 2, 0, 0]} s={[0.18, 0.12, 0.18]} o={0.02} />
    ))}
  </group>
);
/** soft dust puff: particles expanding from a point between frames a..a+d */
export const Dust: React.FC<{ p: V3; f: number; a: number; d?: number; n?: number; c?: string; s?: number }> = ({ p, f, a, d = 30, n = 9, c = "#e8d6bb", s = 1 }) => {
  const t = (f - a) / d;
  if (t < 0 || t > 1) return null;
  return (
    <group position={p} scale={s}>
      {Array.from({ length: n }).map((_, i) => {
        const ang = (i / n) * Math.PI * 2 + i;
        const r = eout(t) * (0.5 + (i % 3) * 0.2);
        return <P key={i} g={gSphere()} c={c} p={[Math.cos(ang) * r, 0.1 + eout(t) * 0.3 * ((i % 2) + 0.5), Math.sin(ang) * r]} s={0.12 * (1 - t) + 0.02} m={{ op: 0.7 * (1 - t) }} shadow={false} />;
      })}
    </group>
  );
};
/** world-space confetti/coin rain */
export const Rain: React.FC<{ f: number; a: number; n?: number; area?: [number, number]; top?: number; kind?: "coin" | "note" | "spark"; center?: V3 }> = ({ f, a, n = 24, area = [6, 4], top = 7, kind = "coin", center = [0, 0, 0] }) => {
  if (f < a) return null;
  return (
    <group position={center}>
      {Array.from({ length: n }).map((_, i) => {
        const delay = (i * 7) % 40;
        const t = (f - a - delay) / 60;
        if (t < 0) return null;
        const x = ((i * 37) % 100) / 100 - 0.5, z = ((i * 61) % 100) / 100 - 0.5;
        const y = Math.max(0.05, top - t * t * top * 1.3);
        const rot: V3 = [f * 0.1 + i, f * 0.07 + i, 0];
        return kind === "note" ? (
          <Note key={i} p={[x * area[0] + Math.sin(f / 10 + i) * 0.3, y, z * area[1]]} r={[Math.sin(f / 9 + i) * 0.8, f * 0.05 + i, Math.cos(f / 11 + i) * 0.6]} s={0.8} />
        ) : (
          <Coin key={i} p={[x * area[0], y, z * area[1]]} r={y > 0.06 ? rot : [0, i, 0]} s={0.9} />
        );
      })}
    </group>
  );
};
