#!/usr/bin/env python3
"""HallProfit finishing + verification.
1. loudness -14 LUFS / TP <= -1 dBTP on the rendered mix (voice + SFX, no music), AAC 48 kHz, stream-copied video, +faststart
2. WAV of the final mix
3. voice-offset check: cross-correlate the final mix against the untouched voice file (must be 0 ms +- 1 frame)
4. sync checkpoints: stills before/at each key word + contact sheet of 12 stills at key words
Usage: tools/hp_finish.py out/hallprofit_raw.mp4"""
import json, os, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.join(os.path.dirname(__file__), "..")
RAW = sys.argv[1]
OUT = os.path.join(ROOT, "out", "hallprofit_final.mp4")
DL = os.path.join(ROOT, "deliver", "hallprofit")
SCR = "/tmp/claude-0/hpfin"
os.makedirs(SCR, exist_ok=True)
os.makedirs(DL, exist_ok=True)
FPS = 60


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True, check=True)


def dur(p, sel="format=duration"):
    return float(run(["ffprobe", "-v", "error", "-show_entries", sel, "-of", "csv=p=0", p]).stdout.strip().split("\n")[0].strip(","))


# 1+2 loudness
chain = run(["python3", os.path.join(ROOT, "tools", "loudness.py"), RAW, "--lufs", "-14", "--tp", "-2.0"]).stdout.strip().split("\n")[-1]
wav = os.path.join(DL, "hallprofit_mix.wav")
run(["ffmpeg", "-y", "-v", "error", "-i", RAW, "-map", "0:a:0", "-af", chain, "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", wav])
run(["ffmpeg", "-y", "-v", "error", "-i", RAW, "-i", wav, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "320k",
     "-ar", "48000", "-movflags", "+faststart", OUT])
stats = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", OUT, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
summ = stats[stats.rfind("Summary:"):]
I = [l for l in summ.split("\n") if l.strip().startswith("I:")][0].split()[1]
TP = [l for l in summ.split("\n") if l.strip().startswith("Peak:")][0].split()[1]
nfr = int(run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", OUT]).stdout.strip().strip(","))
vd = dur(OUT, "stream=duration")
ad = float(run(["ffprobe", "-v", "error", "-select_streams", "a:0", "-show_entries", "stream=duration", "-of", "csv=p=0", OUT]).stdout.strip().strip(","))
vfmt = run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=codec_name,profile,pix_fmt,width,height,r_frame_rate", "-of", "json", OUT]).stdout


# 3 voice offset (final mix vs original voice), 16 kHz mono, first 20 s
def mono16(p, extra=()):
    f = os.path.join(SCR, os.path.basename(p) + ".16k.wav")
    run(["ffmpeg", "-y", "-v", "error", "-i", p, *extra, "-ac", "1", "-ar", "16000", "-t", "20", f])
    w = wave.open(f)
    return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float)


a = mono16(os.path.join(ROOT, "voice", "hallprofit.mp3"))
b = mono16(OUT)
n = min(len(a), len(b))
A = np.fft.rfft(a[:n], 2 * n)
B = np.fft.rfft(b[:n], 2 * n)
xc = np.fft.irfft(B * np.conj(A))
lag = int(np.argmax(np.concatenate([xc[-800:], xc[:800]]))) - 800
offset_ms = lag / 16.0

# 4 checkpoints
tl = json.load(open(os.path.join(ROOT, "src", "videos", "HallProfit", "timeline.json")))
words = tl["words"]


def wf(line, w, k=1):
    h = [x for x in words if x["line"] == line and x["word"].lower() == w.lower()]
    return h[k - 1]


CHECKS = [
    (0, "athasi", "Hook counter lands on ₹88,000 + stack appears"),
    (0, "diye", "Papa slides the money to Uncle"),
    (1, "kitne", "KITNE PAISE KAMAAYE? + coins swirl"),
    (2, "kiraye", "KIRAYE PAR + golden key"),
    (3, "kul", "KUL KAMAAI chip"),
    (4, "aath", "₹8,000 pill + notes fly to staff"),
    (5, "saat", "₹7,000 pill + notes into meter"),
    (6, "paanch", "₹5,000 pill + notes into toolbox"),
    (7, "adsath", "BACHE ₹68,000"),
    (8, "ruko", "Barrier slams, red light, shake"),
    (9, "loan", "LOAN EMI chip + stamp"),
    (9, "fixed", "FIXED KHARCH chip + bills rain"),
    (10, "teen", "3 SHAADIYAN, tiles pop"),
    (11, "do", "₹2,64,000 pill"),
    (12, "saath", "₹60,000 printed"),
    (13, "ek", "₹1,20,000 printed, Uncle shocked"),
    (14, "chaurasi", "₹84,000 pill"),
    (14, "operating", "OPERATING PROFIT! + jump"),
    (15, "athaais", "₹28,000 x3"),
    (16, "asli", "ASLI TWIST + spotlight"),
    (17, "nahi", "RENT NAHI! + bill crossed"),
    (18, "keemat", "ZAMEEN KI KEEMAT"),
    (18, "prope", "PROPE— glitch freeze"),
]


def grab(frame, path, w=480):
    t = frame / FPS + 0.5 / FPS
    run(["ffmpeg", "-y", "-v", "error", "-ss", f"{t:.4f}", "-i", OUT, "-frames:v", "1", "-vf", f"scale={w}:-1", path])


rows = []
pairs = []
for line, w, what in CHECKS:
    x = wf(line, w)
    fr = x["startFrame"]
    pb, pa = os.path.join(SCR, f"b{fr}.png"), os.path.join(SCR, f"a{fr}.png")
    grab(fr - 3, pb, 200)
    grab(fr + 2, pa, 200)
    # measure: biggest picture change in the window [fr-6, fr+6] must sit within +-2 frames of the word
    diffs = []
    prev = None
    for k in range(-6, 8):
        p = os.path.join(SCR, f"w{fr}_{k}.png")
        grab(fr + k, p, 160)
        im = np.asarray(Image.open(p).convert("L"), dtype=float)
        if prev is not None:
            diffs.append((float(np.mean(np.abs(im - prev))), k))
        prev = im
    best = max(diffs)[1]
    rows.append((w.upper(), x["start"], fr, fr + best, best, what))
    pairs.append((pb, pa, f"{w.upper()} {x['start']:.2f}s"))

# sync-evidence sheet (before / after each word)
cols = 4
sheet = Image.new("RGB", (cols * 420, ((len(pairs) + cols - 1) // cols) * 390), "#111")
d = ImageDraw.Draw(sheet)
for i, (pb, pa, lab) in enumerate(pairs):
    x0, y0 = (i % cols) * 420, (i // cols) * 390
    sheet.paste(Image.open(pb), (x0 + 5, y0 + 25))
    sheet.paste(Image.open(pa), (x0 + 212, y0 + 25))
    d.text((x0 + 8, y0 + 5), f"{lab}: 3 f before | 2 f after", fill="yellow")
sheet.save(os.path.join(DL, "sync_evidence.png"))

# contact sheet of 12 key words (full-ish size)
KEY = [(0, "papa"), (0, "athasi"), (1, "kitne"), (3, "kul"), (4, "safai"), (6, "paanch"), (8, "ruko"), (9, "marketing"), (11, "do"), (14, "operating"), (17, "nahi"), (18, "prope")]
cs = Image.new("RGB", (6 * 360, 2 * 665), "#111")
d = ImageDraw.Draw(cs)
for i, (l, w) in enumerate(KEY):
    x = wf(l, w)
    p = os.path.join(SCR, f"k{i}.png")
    grab(x["startFrame"] + 6, p, 360)
    cs.paste(Image.open(p), ((i % 6) * 360, (i // 6) * 665 + 22))
    d.text(((i % 6) * 360 + 8, (i // 6) * 665 + 4), f'"{w}"  {x["start"]:.2f}s  f{x["startFrame"]}', fill="yellow")
cs.save(os.path.join(DL, "contact_sheet.png"))

# report
rep = ["# HallProfit sync report", "",
       f"- Final: out/hallprofit_final.mp4, {nfr} frames @ {FPS} fps (expected {round((70.844082 + 1.5) * FPS)}), video {vd:.3f} s, audio {ad:.3f} s, "
       f"diff {abs(vd - ad) * 1000:.1f} ms",
       f"- Loudness {I} LUFS integrated, true peak {TP} dBTP. Voice offset vs the untouched voice file: {offset_ms:+.1f} ms "
       f"({offset_ms / (1000 / FPS):+.2f} frames)",
       f"- Video stream: {json.loads(vfmt)['streams'][0]}", "",
       "Visual-change frame = the frame (word-6..word+7) with the largest picture change, measured on the final MP4.",
       "Cues are keyed in code to the word's start frame; scene cuts and continuous camera motion also change the picture, "
       "so the measured peak is evidence, the code key is exact.", "",
       "| Word | Spoken (s) | Word frame | Biggest change at | Diff (f) | Visual |", "|---|---|---|---|---|---|"]
for r in rows:
    rep.append(f"| {r[0]} | {r[1]:.2f} | {r[2]} | {r[3]} | {r[4]:+d} | {r[5]} |")
open(os.path.join(DL, "sync_report.md"), "w").write("\n".join(rep) + "\n")
print("\n".join(rep))
