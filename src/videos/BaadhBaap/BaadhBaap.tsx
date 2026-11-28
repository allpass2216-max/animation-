// BaadhBaap (HOUSE STYLE v2, emotional story, no puzzle): in a storm Babulal ties his son Chhotu to the top of the neem tree;
// neighbours laugh; at 2 AM the river embankment breaks; at dawn the village is on its roofs and Chhotu is safe on the tree.
// Only Babulal had believed the radio warning. Every cue frame comes from ./words.json. Never hard-code times.
import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Character, Cue, Expr, PoseName } from "../../lib/Character";
import {
  Camera,
  Chip,
  Grain,
  makeCue,
  Vignette,
  WordsFile,
} from "../../lib/reel";
import {
  KaraokeCaptions,
  Pill,
  ProfileCard,
  QuestionBanner,
} from "../../lib/style2";
import { CutOut, PaperDefs, PaperFibre } from "../../lib/paper";
import wordsData from "./words.json";
import {
  BigRadio,
  FloodWater,
  FloodWave,
  Gamchha,
  Ground,
  Ladder,
  Lightning,
  NeemTree,
  PaperHaHa,
  HandsTie,
  PaperHut,
  PaperPetals,
  PaperVillager,
  WindLeaves,
  Rain,
  RoofTop,
  StormSky,
} from "./paperWorld"; // layered PAPER CUT-OUT look (user picked the PaperTest style); ./world.tsx = the flat v2 look

const data = wordsData as unknown as WordsFile;
const cue = makeCue(data);
export const BAADHBAAP_DURATION =
  data.words[data.words.length - 1].endFrame + 60; // ends 2 s after the voice

const F = {
  toofani: cue(2, "toofani"),
  baap: cue(5, "baap"),
  baandh: cue(11, "baandh"),
  s2: cue(13, "Bihar"),
  babulal: cue(15, "Babulal"),
  chhotu: cue(17, "Chhotu"),
  oonchi: cue(22, "oonchi"),
  s3: cue(26, "Padosi"),
  hanse: cue(27, "hanse"),
  pagal: cue(28, "pagal"),
  latka: cue(36, "latka"),
  s4: cue(38, "Chhotu"),
  roya: cue(39, "roya"),
  papa: cue(40, "papa"),
  bab2: cue(44, "Babulal"),
  kas: cue(47, "kas"),
  s5: cue(51, "Raat"),
  bandh: cue(56, "bandh"),
  toota: cue(57, "toota"),
  paani: cue(59, "paani"),
  s6: cue(64, "Subah"),
  chhaton: cue(67, "chhaton"),
  chh3: cue(71, "Chhotu"),
  sahi: cue(74, "sahi"),
  s7: cue(76, "Radio"),
  chetavani: cue(78, "chetavani"),
  maani: cue(84, "maani"),
  bab3: cue(86, "Babulal"),
  s8: cue(88, "Jo"),
  kathor: cue(91, "kathor"),
  pyaar: cue(98, "pyaar"),
  s9: cue(101, "Maa"),
  parkhna: cue(108, "parkhna"),
  follow: cue(109, "follow"),
  handle: cue(111, "@rehanfact"),
};
const END = BAADHBAAP_DURATION;
const inRange = (f: number, a: number, b: number) => f >= a && f < b;

// ---------------- characters (ours) ----------------
type Act = {
  x: number;
  y: number;
  scale: number;
  poses: Cue<PoseName>[];
  exprs: Cue<Expr>[];
  hops?: number[];
  sweat?: Cue<boolean>[];
  look?: Cue<number>[];
  flip?: boolean;
};
const mk = (base: object) => (p: Act) => (
  <CutOut>
    <Character {...base} {...p} />
  </CutOut>
);
const Babulal = mk({
  skin: "#8D5A3B",
  shirt: "#f1f3f5",
  pants: "#c5a572",
  hair: "#1d1420",
  mustache: true,
  wrinkles: true,
  seed: 2,
});
const Chhotu = mk({
  skin: "#B97A50",
  shirt: "#fcc419",
  pants: "#1c3d7a",
  hair: "#1d1420",
  hood: "#f59f00",
  seed: 6,
});
const Pados1 = mk({
  skin: "#C68B59",
  shirt: "#4dabf7",
  pants: "#495057",
  hair: "#2b2118",
  mustache: true,
  seed: 9,
});

// Chhotu tied on the branch (screen coords inside the tree scene)
const BRANCH = { x: 760, y: 760 };

// ---------------- scenes ----------------
const StormTree: React.FC<{
  from: number;
  to: number;
  zoom: [number, number];
  panY?: [number, number];
  showDad?: boolean;
  dadAct?: Partial<Act>;
  kidAct?: Partial<Act>;
}> = ({ from, to, zoom, panY = [0, 0], showDad = true, dadAct, kidAct }) => (
  <Camera from={from} to={to} zoom={zoom} panY={panY}>
    <StormSky />
    <Ground />
    <NeemTree radioGlow wind={2} />
    <Ladder x={640} top={780} bottom={1720} />
    <Chhotu
      x={BRANCH.x}
      y={BRANCH.y}
      scale={0.3}
      poses={[{ f: 0, v: "hold" }]}
      exprs={[{ f: 0, v: "worried" }]}
      {...kidAct}
    />
    <Gamchha x={BRANCH.x} y={BRANCH.y - 130} s={0.45} />
    {showDad && (
      <Babulal
        x={700}
        y={1260}
        scale={0.5}
        poses={[{ f: 0, v: "hold" }]}
        exprs={[{ f: 0, v: "worried" }]}
        sweat={[{ f: 0, v: true }]}
        look={[{ f: 0, v: 1 }]}
        {...dadAct}
      />
    )}
  </Camera>
);

// ---------------- sound ----------------
type S = { f: number; s: string; v: number };
const SFX: S[] = [
  { f: 0, s: "whoosh", v: 0.2 },
  { f: 0, s: "thud", v: 0.18 },
  { f: F.toofani, s: "slam", v: 0.2 },
  { f: F.baandh, s: "click", v: 0.2 },
  { f: F.s2, s: "whoosh", v: 0.2 },
  { f: F.oonchi, s: "pop", v: 0.18 },
  { f: F.s3, s: "whoosh", v: 0.2 },
  { f: F.pagal, s: "pop", v: 0.2 },
  { f: F.s4, s: "whoosh", v: 0.2 },
  { f: F.kas, s: "pop", v: 0.18 },
  { f: F.s5, s: "whoosh", v: 0.22 },
  { f: F.s5, s: "tick", v: 0.2 },
  { f: F.toota, s: "slam", v: 0.28 },
  { f: F.paani, s: "splash", v: 0.3 },
  { f: F.s6, s: "whoosh", v: 0.2 },
  { f: F.sahi, s: "ding", v: 0.15 },
  { f: F.s7, s: "whoosh", v: 0.2 },
  { f: F.chetavani, s: "buzzer", v: 0.06 },
  { f: F.maani, s: "pop", v: 0.2 },
  { f: F.s8, s: "whoosh", v: 0.2 },
  { f: F.pyaar, s: "sparkle", v: 0.18 },
  { f: F.s9, s: "whoosh", v: 0.18 },
  { f: F.follow, s: "pop", v: 0.2 },
  { f: F.handle, s: "click", v: 0.3 },
  { f: F.handle, s: "sparkle", v: 0.15 },
];
const THUNDER = [
  6,
  22,
  40,
  F.toofani,
  58,
  F.baandh - 4,
  F.s2 + 10,
  F.s2 + 40,
  F.s2 + 80,
  F.s3 + 20,
  F.s4 + 20,
  F.s4 + 70,
  F.toota,
  F.toota + 25,
];

const speaking = new Float32Array(END + 1);
for (const l of data.lines)
  for (
    let f = Math.max(0, l.startFrame - 3);
    f <= Math.min(END, l.endFrame + 3);
    f++
  )
    speaking[f] = 1;
const musicVol = (f: number) => {
  let s = 0;
  let n = 0;
  for (let k = -6; k <= 6; k++) {
    const i = f + k;
    if (i >= 0 && i <= END) {
      s += speaking[i];
      n++;
    }
  }
  const fadeOut = interpolate(f, [END - 20, END], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (0.18 - 0.08 * (s / n)) * fadeOut;
};

// ---------------- composition ----------------
export const BaadhBaap: React.FC = () => {
  const frame = useCurrentFrame();
  const night = frame < F.s6;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <PaperDefs />
      {/* 1. only the tree in a raging storm */}
      {inRange(frame, 0, F.baap) && (
        <Camera from={0} to={F.baap} zoom={[1.0, 1.12]} panY={[0, -30]}>
          <StormSky />
          <Ground />
          <NeemTree wind={3} />
        </Camera>
      )}
      {/* 2. Papa, angry, drags Chhotu out of the hut towards the tree */}
      {inRange(frame, F.baap, F.baandh) && (
        <Camera from={F.baap} to={F.baandh} zoom={[1.0, 1.05]}>
          <StormSky />
          <Ground />
          <NeemTree x={980} s={0.75} wind={3} />
          <PaperHut x={250} y={1560} openAt={F.baap} />
          <Babulal
            x={interpolate(frame, [F.baap, F.baandh], [300, 560], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}
            y={1780}
            scale={0.7}
            poses={[{ f: 0, v: "point" }]}
            exprs={[{ f: 0, v: "angry" }]}
            hops={[F.baap + 6, F.baap + 14, F.baap + 22, F.baap + 30]}
            look={[{ f: 0, v: 1 }]}
          />
          {/* Chhotu pushed along in front, his shoulder in Papa's grip, looking back crying */}
          <Chhotu
            x={interpolate(frame, [F.baap, F.baandh], [490, 750], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}
            y={1790}
            scale={0.55}
            poses={[{ f: 0, v: "shrug" }]}
            exprs={[{ f: 0, v: "cry" }]}
            look={[{ f: 0, v: -1 }]}
            hops={[F.baap + 10, F.baap + 18, F.baap + 26, F.baap + 34]}
          />
        </Camera>
      )}
      {/* 3. close-up: his hands yank the red gamchha tight */}
      {inRange(frame, F.baandh, F.babulal + 6) && (
        <Camera
          from={F.baandh}
          to={F.babulal + 6}
          zoom={[1.0, 1.08]}
          shakeAt={[F.baandh + 2, F.baandh + 14, F.baandh + 26]}
        >
          <HandsTie
            from={F.baandh}
            yanks={[F.baandh + 2, F.baandh + 14, F.baandh + 26]}
          />
        </Camera>
      )}
      {/* 4. wide: Chhotu tied high on the branch, Papa on the ladder */}
      {inRange(frame, F.babulal + 6, F.oonchi) && (
        <StormTree
          from={F.babulal + 6}
          to={F.oonchi}
          zoom={[1.3, 1.45]}
          panY={[260, 300]}
          dadAct={{
            poses: [
              { f: 0, v: "hold" },
              { f: F.chhotu, v: "point" },
            ],
            exprs: [{ f: 0, v: "angry" }],
          }}
          kidAct={{
            poses: [{ f: 0, v: "hold" }],
            exprs: [{ f: 0, v: "cry" }],
          }}
        />
      )}
      {/* 5. Papa walks away into the rain; Chhotu hangs there alone */}
      {inRange(frame, F.oonchi, F.s3) && (
        <Camera from={F.oonchi} to={F.s3} zoom={[1.0, 1.04]}>
          <StormSky />
          <Ground />
          <NeemTree radioGlow wind={2.5} />
          <Chhotu
            x={BRANCH.x}
            y={BRANCH.y}
            scale={0.3}
            poses={[{ f: 0, v: "hold" }]}
            exprs={[{ f: 0, v: "cry" }]}
            look={[{ f: 0, v: -1 }]}
          />
          <Gamchha x={BRANCH.x} y={BRANCH.y - 130} s={0.45} />
          <Babulal
            x={interpolate(frame, [F.oonchi, F.s3], [560, 60], {
              extrapolateRight: "clamp",
            })}
            y={1800}
            scale={0.6}
            flip
            poses={[{ f: 0, v: "idle" }]}
            exprs={[{ f: 0, v: "sad" }]}
            hops={[F.oonchi + 4, F.oonchi + 12, F.oonchi + 20, F.oonchi + 28]}
          />
        </Camera>
      )}
      {inRange(frame, F.s3, F.s4) && (
        <Camera from={F.s3} to={F.s4} zoom={[1.0, 1.06]}>
          <StormSky />
          <Ground />
          <NeemTree x={540} s={0.55} wind={2} />
          {/* Papa in the middle, embarrassed and angry: the village laughs at HIM */}
          <Babulal
            x={540}
            y={1560}
            scale={0.55}
            poses={[
              { f: 0, v: "idle" },
              { f: F.pagal, v: "shrug" },
            ]}
            exprs={[
              { f: 0, v: "angry" },
              { f: F.latka, v: "sad" },
            ]}
            sweat={[{ f: F.hanse, v: true }]}
            look={[
              { f: 0, v: -1 },
              { f: F.latka, v: 1 },
            ]}
          />
          <PaperVillager
            x={250}
            y={1830}
            s={0.85}
            skin="#c68b59"
            cloth="#4dabf7"
            hair="#2b2118"
            mustache
            umbrella="#1c7ed6"
            laughAt={F.hanse}
            pointAt={F.pagal}
            pointAngle={-100}
          />
          <PaperVillager
            x={830}
            y={1830}
            s={0.85}
            skin="#d9a066"
            cloth="#e64980"
            hair="#1d1420"
            sari="#c2255c"
            bindi
            umbrella="#f783ac"
            laughAt={F.hanse + 3}
            pointAt={F.pagal + 6}
            pointAngle={-100}
            phase={5}
            flip
          />
          <PaperHaHa x={120} y={900} at={F.hanse} />
          <PaperHaHa x={760} y={860} at={F.hanse + 8} c="#ff8787" />
        </Camera>
      )}
      {inRange(frame, F.s4, F.s5) && (
        <Camera from={F.s4} to={F.s5} zoom={[1.0, 1.05]}>
          <StormSky />
          <Ground />
          <NeemTree x={540} s={1.6} />
          <Chhotu
            x={600}
            y={980}
            scale={0.62}
            poses={[
              { f: 0, v: "hold" },
              { f: F.papa, v: "point" },
            ]}
            exprs={[
              { f: 0, v: "cry" },
              { f: F.bab2, v: "worried" },
            ]}
            look={[{ f: 0, v: 0 }]}
          />
          <svg
            style={{ position: "absolute", left: 0, top: 0 }}
            width={1080}
            height={1920}
          >
            <path
              d="M296 986 Q616 956 1096 896 L1096 956 Q636 1026 296 1046 Z"
              fill="#7a5c45"
            />
            <path
              d="M300 990 Q620 960 1100 900 L1100 960 Q640 1030 300 1050 Z"
              fill="#4a3423"
              filter="url(#paperShadow2)"
            />
          </svg>
          <Gamchha x={600} y={760} s={0.95} />
          <Babulal
            x={200}
            y={1330}
            scale={0.42}
            poses={[
              { f: 0, v: "idle" },
              { f: F.kas, v: "point" },
            ]}
            exprs={[
              { f: 0, v: "sad" },
              { f: F.kas, v: "smile" },
            ]}
            look={[{ f: 0, v: 1 }]}
          />
        </Camera>
      )}
      {inRange(frame, F.s5, F.s6) && (
        <Camera
          from={F.s5}
          to={F.s6}
          zoom={[1.0, 1.1]}
          shakeAt={[F.toota, F.paani]}
        >
          <StormSky />
          <Ground />
          <NeemTree x={540} s={0.55} />
          <FloodWave at={F.toota} level={1150} />
        </Camera>
      )}
      {inRange(frame, F.s6, F.s7) && (
        <Camera from={F.s6} to={F.s7} zoom={[1.0, 1.06]}>
          <StormSky day />
          <AbsoluteFill
            style={{
              opacity: interpolate(frame, [F.sahi - 6, F.sahi + 8], [1, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          >
            <StormSky dawn />
          </AbsoluteFill>
          <NeemTree x={540} s={1} night={false} />
          <FloodWater level={1250} />
          <RoofTop x={150} y={1280} />
          <RoofTop x={960} y={1300} />
          <CutOut>
            <Character
              skin="#C68B59"
              shirt="#4dabf7"
              pants="#495057"
              hair="#2b2118"
              x={150}
              y={1170}
              scale={0.24}
              poses={[{ f: 0, v: "wave" }]}
              exprs={[{ f: 0, v: "worried" }]}
            />
          </CutOut>
          <CutOut>
            <Character
              skin="#D9A066"
              shirt="#e64980"
              pants="#a61e4d"
              hair="#1d1420"
              longHair="#1d1420"
              x={960}
              y={1190}
              scale={0.24}
              poses={[{ f: 0, v: "shrug" }]}
              exprs={[{ f: 0, v: "shock" }]}
            />
          </CutOut>
          <Chhotu
            x={BRANCH.x}
            y={BRANCH.y}
            scale={0.3}
            poses={[
              { f: 0, v: "hold" },
              { f: F.sahi, v: "wave" },
            ]}
            exprs={[
              { f: 0, v: "wow" },
              { f: F.sahi, v: "grin" },
            ]}
            hops={[F.sahi]}
          />
          <Gamchha x={BRANCH.x} y={BRANCH.y - 130} s={0.45} />
        </Camera>
      )}
      {inRange(frame, F.s7, F.s8) && (
        <Camera from={F.s7} to={F.s8} zoom={[1.0, 1.06]}>
          <StormSky day />
          <Ground night={false} />
          <BigRadio x={540} y={760} />
          <Pados1
            x={230}
            y={1840}
            scale={0.7}
            poses={[{ f: 0, v: "shrug" }]}
            exprs={[{ f: 0, v: "sly" }]}
          />
          <Babulal
            x={790}
            y={1840}
            scale={0.75}
            poses={[
              { f: 0, v: "think" },
              { f: F.maani, v: "point" },
            ]}
            exprs={[
              { f: 0, v: "think" },
              { f: F.maani, v: "worried" },
            ]}
            look={[{ f: 0, v: -1 }]}
          />
        </Camera>
      )}
      {frame >= F.s8 && (
        <Camera from={F.s8} to={END} zoom={[1.0, 1.06]}>
          <StormSky day />
          <NeemTree x={540} s={0.7} night={false} />
          <PaperVillager
            x={130}
            y={1420}
            s={0.5}
            skin="#c68b59"
            cloth="#4dabf7"
            hair="#2b2118"
            mustache
            cheer
            laughAt={F.s8}
            pointAt={1e9}
          />
          <PaperVillager
            x={950}
            y={1420}
            s={0.5}
            skin="#d9a066"
            cloth="#e64980"
            hair="#1d1420"
            sari="#c2255c"
            bindi
            cheer
            laughAt={F.s8 + 3}
            pointAt={1e9}
            phase={5}
            flip
          />
          <PaperVillager
            x={560}
            y={1330}
            s={0.42}
            skin="#a8764f"
            cloth="#f1f3f5"
            hair="#e9ecef"
            pagdi="#f08c00"
            beard
            mustache
            cheer
            laughAt={F.s8 + 6}
            pointAt={1e9}
            phase={11}
          />
          <PaperPetals from={F.s8} />
          <Babulal
            x={380}
            y={1640}
            scale={0.75}
            poses={[
              { f: 0, v: "present" },
              { f: F.pyaar, v: "cheer" },
              { f: F.follow, v: "wave" },
            ]}
            exprs={[
              { f: 0, v: "smile" },
              { f: F.pyaar, v: "grin" },
            ]}
          />
          <Chhotu
            x={720}
            y={1640}
            scale={0.5}
            poses={[{ f: 0, v: "cheer" }]}
            exprs={[{ f: 0, v: "grin" }]}
            hops={[F.pyaar]}
          />
        </Camera>
      )}

      {night && <Rain amount={frame < F.s3 ? 2.2 : 1.3} />}
      {night && <WindLeaves amount={frame < F.s3 ? 1.4 : 0.6} />}
      {night && <Lightning at={THUNDER} />}
      <Vignette />
      <PaperFibre />

      {/* HOUSE STYLE v2 UI */}
      <QuestionBanner
        l1="AADHI RAAT,"
        l2="BETA PED SE BANDHA?"
        at={0}
        until={F.s2}
        y={150}
      />
      <Pill text="BABULAL" at={F.babulal} until={F.s3} bg="#e8590c" />
      <Pill text="CHHOTU" at={F.chhotu} until={F.s3} y={190} bg="#f59f00" />
      <Chip
        text="SABSE OONCHI DAAL"
        at={F.oonchi}
        until={F.s3}
        y={330}
        size={70}
      />
      <Pill text="PADOSI" at={F.s3} until={F.s4} bg="#1c7ed6" />
      <Chip
        text="PAGAL HO GAYA!"
        at={F.pagal}
        until={F.s4}
        y={330}
        size={90}
        color="#ff8787"
        slam
      />
      <Chip
        text="CHHOTU RO PADA"
        at={F.roya}
        until={F.kas}
        y={260}
        size={80}
        color="#fff"
      />
      <Chip
        text="KAS KE PAKDE RAHO"
        at={F.kas}
        until={F.s5}
        y={260}
        size={74}
        color="#fff"
        bg="#e8590c"
      />
      <Chip
        text="RAAT 2 BAJE"
        at={F.s5}
        until={F.bandh}
        y={330}
        size={96}
        color="#fff"
      />
      <Chip
        text="BANDH TOOTA!"
        at={F.bandh}
        until={F.s6}
        y={330}
        size={110}
        color="#74c0fc"
        slam
      />
      <Chip
        text="GAON CHHATON PAR"
        at={F.chhaton}
        until={F.sahi}
        y={330}
        size={80}
      />
      <Chip
        text="CHHOTU SAFE"
        at={F.sahi}
        until={F.s7}
        y={330}
        size={100}
        color="#8ce99a"
        slam
      />
      <Chip
        text="CHETAVANI SAB NE SUNI"
        at={F.chetavani}
        until={F.maani}
        y={330}
        size={64}
        color="#fff"
      />
      <Chip
        text="MAANI SIRF EK NE"
        at={F.maani}
        until={F.s8}
        x={540}
        y={330}
        size={76}
        slam
      />
      <Chip
        text="SAKHTI = PYAAR"
        at={F.kathor}
        until={F.s9}
        y={330}
        size={100}
        color="#fff"
        bg="#c92a2a"
      />
      <Chip
        text="JALDI MAT PARKHO"
        at={F.parkhna}
        until={F.follow}
        y={330}
        size={90}
      />
      <ProfileCard at={F.follow} tapAt={F.handle} y={240} />
      <KaraokeCaptions data={data} />

      <Grain />

      <Audio src={staticFile("voice/baadhbaap.wav")} volume={1} />
      {/* storm ambience: wind + rain, loud on the tree-only opening, under the voice after */}
      <Sequence durationInFrames={F.s6}>
        <Audio
          src={staticFile("sfx/wind.wav")}
          loop
          volume={(f) => (f < F.baap ? 0.32 : 0.14)}
        />
        <Audio
          src={staticFile("sfx/rain.wav")}
          loop
          volume={(f) => (f < F.baap ? 0.26 : 0.12)}
        />
      </Sequence>
      <Audio src={staticFile("music/loop.wav")} loop volume={musicVol} />
      {SFX.map((s, i) => (
        <Sequence key={i} from={s.f} durationInFrames={60}>
          <Audio src={staticFile(`sfx/${s.s}.wav`)} volume={s.v} />
        </Sequence>
      ))}
      {THUNDER.map((f, i) => (
        <Sequence key={`t${i}`} from={f} durationInFrames={60}>
          <Audio src={staticFile("sfx/thud.wav")} volume={0.16} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
