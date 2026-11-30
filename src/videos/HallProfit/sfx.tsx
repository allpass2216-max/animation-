// SFX on the same global frame clock as the picture. Every cue = a spoken-word frame (W) or a cue derived from it.
import React from "react";
import { Audio, Sequence, staticFile } from "remotion";
import { W } from "./ui";

type Cue = { at: number; s: string; v: number; len?: number };

const hp = (n: string) => `sfx/hp_${n}.wav`;
const base = (n: string) => `sfx/${n}.wav`;

export const buildCues = (cuts: number[]): Cue[] => {
  const c: Cue[] = [];
  const add = (at: number, s: string, v: number, len?: number) => c.push({ at: Math.max(0, Math.round(at)), s, v, len });
  // a whoosh on every hard cut (lands 4 f before the cut so the peak is on the cut)
  cuts.slice(1).forEach((f) => add(f - 4, base("whoosh"), 0.16));

  // S01 hook: crowd bed, footsteps, counter ticks, ka-ching on 88,000
  add(0, hp("crowd"), 0.12, W(1, "ab"));
  add(0, base("pop"), 0.2);
  for (let f = 0; f < 100; f += 18) add(f, hp("step"), 0.12);
  for (let f = 6; f < W(0, "athasi"); f += 10) add(f, base("tick"), 0.07);
  add(W(0, "papa"), base("pop"), 0.12);
  add(W(0, "booking") + 6, hp("stamp"), 0.25);
  add(W(0, "athasi"), hp("kaching"), 0.22);
  add(W(0, "diye") - 6, hp("paper"), 0.18);
  add(W(0, "diye") + 14, hp("coins"), 0.15);
  // S02
  add(W(1, "kitne"), base("pop"), 0.2);
  add(W(1, "kitne") + 2, hp("coins"), 0.16);
  // S03
  add(W(2, "sirf"), base("pop"), 0.18);
  add(W(2, "jagah"), hp("rise"), 0.08);
  add(W(2, "kiraye"), base("pop"), 0.18);
  add(W(2, "kiraye") + 2, hp("coin"), 0.18);
  // S04: bundles land, ka-ching on kamaai
  for (let i = 0; i < 22; i += 2) add(W(3, "athasi") - 6 + i * 2.4 + 12, hp("flip"), 0.13);
  add(W(3, "athasi"), base("pop"), 0.15);
  add(W(3, "kul"), base("pop"), 0.18);
  add(W(3, "kamaai"), hp("kaching"), 0.2);
  add(W(3, "kamaai") + 30, hp("coins"), 0.14);
  // S05a
  add(W(4, "staff"), base("pop"), 0.18);
  add(W(4, "staff") + 16, hp("step"), 0.18);
  add(W(4, "staff") + 22, hp("step"), 0.18);
  for (let k = 0; k < 4; k++) add(W(4, "safai") + k * 22, hp("sweep"), 0.17);
  add(W(4, "aath"), base("pop"), 0.16);
  for (let i = 0; i < 8; i += 2) add(W(4, "aath") + i * 4 + 20, hp("flip"), 0.13);
  // S05b
  add(W(5, "bijli") + 2, hp("zap"), 0.22);
  add(W(5, "bijli"), hp("hum"), 0.08, W(6, "maintenance") - W(5, "bijli"));
  add(W(5, "AC"), hp("air"), 0.12);
  add(W(5, "saat"), base("pop"), 0.16);
  for (let i = 0; i < 7; i += 2) add(W(5, "saat") + i * 4 + 18, hp("flip"), 0.13);
  // S05c: hammer on its strikes
  const m0 = W(6, "maintenance");
  [8, 26, 44, 62, 80, 98, 130, 148, 166].forEach((h) => add(m0 + h, hp("hammer"), 0.15));
  add(m0, base("pop"), 0.15);
  add(W(6, "dusre"), base("pop"), 0.15);
  add(W(6, "dusre") + 14, base("thud"), 0.18);
  add(W(6, "dusre") + 24, base("thud"), 0.15);
  add(W(6, "paanch"), base("pop"), 0.16);
  for (let i = 0; i < 5; i += 2) add(W(6, "paanch") + i * 5 + 18, hp("flip"), 0.13);
  // S06
  const y0 = W(7, "yaani");
  for (let i = 0; i < 15; i += 2) add(y0 + 4 + i * 8 + 20, hp("flip"), 0.12);
  add(W(7, "adsath"), hp("kaching"), 0.2);
  // S07 re-hook
  add(W(8, "lekin"), base("slam"), 0.26);
  add(W(8, "ruko") + 6, hp("clang"), 0.26);
  add(W(8, "pura"), hp("impact"), 0.24);
  // S08a bank
  for (let i = 0; i < 6; i++) add(W(9, "mahine") + i * 5, hp("flip"), 0.1);
  add(W(9, "rent"), base("pop"), 0.18);
  add(W(9, "rent") - 4, hp("paper"), 0.15);
  add(W(9, "loan"), base("pop"), 0.18);
  add(W(9, "loan") + 3, hp("stamp"), 0.28);
  add(W(9, "loan") + 16, hp("flip"), 0.12);
  // S08b street
  add(W(9, "marketing"), hp("engine"), 0.13, W(10, "maan") - W(9, "marketing"));
  add(W(9, "marketing"), base("pop"), 0.16);
  add(W(9, "marketing") + 30, hp("horn"), 0.1);
  add(W(9, "fixed"), base("pop"), 0.18);
  for (let i = 0; i < 16; i += 3) add(W(9, "fixed") + i * 3, hp("paper"), 0.1);
  // S09 calendar
  for (let k = 0; k < 3; k++) add(W(10, "teen") + k * 9, base("pop"), 0.2);
  // S10a towers
  for (let i = 0; i < 3; i++) add(W(11, "kul") + i * 12, hp("coins"), 0.12);
  add(W(11, "revenue"), base("pop"), 0.16);
  add(W(11, "do"), hp("impact"), 0.2);
  add(W(11, "do"), hp("kaching"), 0.16);
  // S10b printer
  add(W(12, "event"), base("pop"), 0.15);
  add(W(12, "saath") - 20, hp("printer"), 0.13);
  add(W(12, "saath"), base("pop"), 0.16);
  add(W(13, "fixed"), base("pop"), 0.16);
  add(W(13, "ek") - 20, hp("printer"), 0.13);
  add(W(13, "ek"), hp("impact"), 0.2);
  for (let i = 0; i < 8; i += 2) add(W(13, "ek") + i * 4 + 16, hp("flip"), 0.12);
  // S11 profit
  for (let f = W(14, "ab") + 4; f < W(14, "chaurasi"); f += 14) add(f, hp("coin"), 0.12);
  add(W(14, "chaurasi"), hp("kaching"), 0.22);
  add(W(14, "operating"), base("pop"), 0.18);
  add(W(14, "operating") + 20, hp("coins"), 0.16);
  // S12 per shaadi
  add(W(15, "ek"), base("pop"), 0.16);
  add(W(15, "ek") + 2, hp("coins"), 0.13);
  add(W(15, "ausatan"), base("pop"), 0.14);
  for (let i = 0; i < 3; i++) add(W(15, "athaais") + i * 2, hp("coin"), 0.15);
  // S13 twist
  add(W(16, "asli") - 4, base("thud"), 0.22);
  add(W(16, "asli"), base("slam"), 0.24);
  add(W(16, "twist"), hp("impact"), 0.22);
  // S14 own land
  add(W(17, "zameen"), hp("impact"), 0.18);
  add(W(17, "zameen"), base("pop"), 0.15);
  add(W(17, "rent") - 6, hp("paper"), 0.18);
  add(W(17, "nahi"), base("pop"), 0.18);
  add(W(17, "nahi") + 6, hp("paper"), 0.2);
  // S15 property
  add(W(18, "keemat"), base("pop"), 0.16);
  add(W(18, "keemat"), hp("rise"), 0.14);
  add(W(18, "badhe"), hp("coins"), 0.16);
  add(W(18, "badhe") + 10, hp("kaching"), 0.12);
  add(W(18, "prope"), hp("glitch"), 0.24);
  add(W(18, "prope"), hp("impact"), 0.2);
  return c.sort((a, b) => a.at - b.at);
};

export const SFX: React.FC<{ cuts: number[] }> = ({ cuts }) => (
  <>
    {buildCues(cuts).map((q, i) => (
      <Sequence key={i} from={q.at} durationInFrames={q.len} name={`sfx ${q.s}`} layout="none">
        <Audio src={staticFile(q.s)} volume={q.v} />
      </Sequence>
    ))}
  </>
);
