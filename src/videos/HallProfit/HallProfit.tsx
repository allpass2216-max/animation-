// HallProfit: 3D finance explainer (16:9, 60 fps). Every scene boundary and cue comes from timeline.json (global frames).
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { S01a, S01b, S02, S03, S04, S05a, S05b, S05c, S06 } from "./scenesA";
import { S07, S08a, S08b, S09, S10a, S10b } from "./scenesB";
import { S11, S12, S13, S14, S15 } from "./scenesC";
import { Chip, FPS, RunChip, W, countVal, inr } from "./ui";
import { SFX } from "./sfx";

export const HP_AUDIO_SEC = 70.844082;
export const HALLPROFIT_DURATION = Math.round((HP_AUDIO_SEC + 1.5) * FPS); // voice + 1.5 s hold on the last visual

type SceneDef = { id: string; at: number; C: React.FC<{ from: number }> };
export const SCENES: SceneDef[] = [
  { id: "S01a wedding hall exterior", at: 0, C: S01a },
  { id: "S01b booking counter", at: W(0, "marriage"), C: S01b },
  { id: "S02 uncle office", at: W(1, "ab"), C: S02 },
  { id: "S03 empty hall", at: W(2, "maan"), C: S03 },
  { id: "S04 kul kamaai", at: W(3, "athasi"), C: S04 },
  { id: "S05a staff safai", at: W(4, "ab"), C: S05a },
  { id: "S05b bijli AC", at: W(5, "bijli"), C: S05b },
  { id: "S05c maintenance", at: W(6, "maintenance"), C: S05c },
  { id: "S06 bins 68k", at: W(7, "yaani"), C: S06 },
  { id: "S07 lekin ruko", at: W(8, "lekin"), C: S07 },
  { id: "S08a bank rent EMI", at: W(9, "hall"), C: S08a },
  { id: "S08b marketing fixed", at: W(9, "marketing"), C: S08b },
  { id: "S09 3 shaadiyan", at: W(10, "maan"), C: S09 },
  { id: "S10a revenue", at: W(11, "kul"), C: S10a },
  { id: "S10b receipt", at: W(12, "event"), C: S10b },
  { id: "S11 operating profit", at: W(14, "ab"), C: S11 },
  { id: "S12 per shaadi", at: W(15, "yaani"), C: S12 },
  { id: "S13 asli twist", at: W(16, "lekin"), C: S13 },
  { id: "S14 apni zameen", at: W(17, "agar"), C: S14 },
  { id: "S15 property", at: W(18, "aur"), C: S15 },
];

/** hook title on screen from frame 0: counter rolls and lands on 88,000 when "athasi" is spoken */
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const land = W(0, "athasi");
  const end = W(1, "ab");
  if (f >= end) return null;
  const v = countVal(f, 0, land, 0, 88000);
  const landed = f >= land;
  const bump = landed ? 1 + 0.12 * Math.max(0, 1 - (f - land) / 10) : 1;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <Chip at={0} text="MARRIAGE HALL" x={540} y={300} size={86} raw />
      <Chip at={0} text="BOOKING" x={540} y={400} size={70} color="#ffd24a" raw />
      <div style={{ position: "absolute", left: 540, top: 540, transform: `translate(-50%,-50%) scale(${bump})` }}>
        <Chip at={0} text={inr(v)} x={0} y={0} size={150} color={landed ? "#7CFF9B" : "#ffd24a"} raw />
      </div>
    </AbsoluteFill>
  );
};

/** running value chip during the calculation (top-right), numbers change on their spoken words */
const Running: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = W(3, "kul"), e1 = W(8, "lekin");
  const d8 = W(4, "aath"), d7 = W(5, "saat"), d5 = W(6, "paanch"), b68 = W(7, "adsath");
  if (f >= a1 && f < e1) {
    let v = 88000;
    if (f >= d8) v = countVal(f, d8, d8 + 20, 88000, 80000);
    if (f >= d7) v = countVal(f, d7, d7 + 20, 80000, 73000);
    if (f >= d5) v = countVal(f, d5, d5 + 20, 73000, 68000);
    if (f >= b68) v = 68000;
    return <RunChip at={a1} label="EK SHAADI" value={inr(v)} color={f >= b68 ? "#1fa463" : "#c81e3a"} />;
  }
  return null;
};

export const HallProfit: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#1b1f4b" }}>
      {SCENES.map((s, i) => {
        const next = i + 1 < SCENES.length ? SCENES[i + 1].at : HALLPROFIT_DURATION;
        return (
          <Sequence key={s.id} from={s.at} durationInFrames={next - s.at} name={s.id} premountFor={0}>
            <s.C from={s.at} />
          </Sequence>
        );
      })}
      <Hook />
      <Running />
      <Audio src={staticFile("voice/hallprofit.mp3")} />
      <SFX cuts={SCENES.map((s) => s.at)} />
    </AbsoluteFill>
  );
};
