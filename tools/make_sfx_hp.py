#!/usr/bin/env python3
"""Procedural NON-musical SFX for the 3D explainer (HallProfit). Writes public/sfx/hp_*.wav (48 kHz, 16-bit mono).
All sounds are synthesised here (noise, filtered clicks, inharmonic partials) - no copyrighted audio."""
import os, wave
import numpy as np

SR = 48000
rng = np.random.default_rng(7)
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "sfx")


def t(d):
    return np.arange(int(SR * d)) / SR


def env(n, a=0.003, d=0.2, curve=5.0):
    x = np.arange(n) / SR
    e = np.minimum(1, x / max(a, 1e-4)) * np.exp(-np.maximum(0, x - a) * curve / max(d, 1e-3))
    return e


def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.zeros_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc = (1 - a) * v + a * acc
        y[i] = acc
    return y


def hp(x, fc):
    return x - lp(x, fc)


def norm(x, peak=0.89):
    m = np.max(np.abs(x)) or 1
    return x / m * peak


def fade(x, ms=4):
    n = int(SR * ms / 1000)
    x[:n] *= np.linspace(0, 1, n)
    x[-n:] *= np.linspace(1, 0, n)
    return x


def write(name, x):
    x = fade(norm(x.astype(np.float64)))
    with wave.open(os.path.join(OUT, f"hp_{name}.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def coin():  # metallic clink: inharmonic partials, fast decay
    tt = t(0.45)
    x = sum(np.sin(2 * np.pi * f * tt) * a for f, a in [(3150, 1), (4720, 0.6), (6980, 0.4), (8410, 0.25)])
    return x * env(len(tt), 0.001, 0.12, 4)


def coins():  # several clinks scattered
    out = np.zeros(int(SR * 0.9))
    for k in range(7):
        c = coin() * (0.5 + 0.5 * rng.random())
        s = int(SR * (k * 0.09 + rng.random() * 0.04))
        out[s : s + len(c)] += c[: len(out) - s]
    return out


def kaching():  # register: mechanical clack + bell-like (inharmonic) ring
    tt = t(0.9)
    clack = hp(rng.standard_normal(len(tt)), 1500) * env(len(tt), 0.001, 0.03, 6)
    ring = sum(np.sin(2 * np.pi * f * tt) * a for f, a in [(2637, 1), (3951, 0.5), (5274, 0.3)])
    ring *= env(len(tt), 0.002, 0.5, 4)
    ring = np.roll(ring, int(0.06 * SR))
    return clack * 0.8 + ring


def stamp():  # rubber stamp thud on wood
    tt = t(0.35)
    body = np.sin(2 * np.pi * (140 - 80 * tt) * tt) * env(len(tt), 0.002, 0.1, 5)
    tap = lp(rng.standard_normal(len(tt)), 2500) * env(len(tt), 0.001, 0.03, 6)
    return body + tap * 0.6


def paper():  # paper rustle / flutter
    tt = t(0.5)
    n = hp(rng.standard_normal(len(tt)), 2500)
    am = 0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 23 * tt + rng.random()))
    return n * am * env(len(tt), 0.03, 0.3, 3)


def flip():  # single note flick
    tt = t(0.14)
    return hp(rng.standard_normal(len(tt)), 3000) * env(len(tt), 0.002, 0.05, 5)


def printer():  # thermal printer buzz with stepping
    tt = t(1.2)
    buzz = np.sign(np.sin(2 * np.pi * 180 * tt)) * 0.3 + lp(rng.standard_normal(len(tt)), 3000) * 0.4
    steps = (np.sin(2 * np.pi * 14 * tt) > 0).astype(float) * 0.5 + 0.5
    e = np.minimum(1, tt / 0.03) * np.minimum(1, (1.2 - tt) / 0.05)
    return lp(buzz * steps, 2500) * e


def hammer():  # hammer on wood/metal
    tt = t(0.3)
    ping = sum(np.sin(2 * np.pi * f * tt) * a for f, a in [(1800, 0.5), (2900, 0.3)]) * env(len(tt), 0.001, 0.06, 5)
    thud = np.sin(2 * np.pi * 110 * tt) * env(len(tt), 0.001, 0.08, 5)
    return ping + thud + hp(rng.standard_normal(len(tt)), 2000) * env(len(tt), 0.001, 0.01, 6) * 0.6


def hum():  # electrical hum + meter whirr
    tt = t(2.4)
    x = np.sin(2 * np.pi * 100 * tt) * 0.5 + np.sin(2 * np.pi * 200 * tt) * 0.25 + lp(rng.standard_normal(len(tt)), 600) * 0.3
    return x * np.minimum(1, tt / 0.2) * np.minimum(1, (2.4 - tt) / 0.3)


def zap():  # electric spark crackle
    tt = t(0.4)
    n = rng.standard_normal(len(tt)) * (rng.random(len(tt)) > 0.93)
    return hp(n, 1500) * env(len(tt), 0.001, 0.25, 4)


def air():  # AC air blow
    tt = t(1.6)
    return lp(hp(rng.standard_normal(len(tt)), 300), 3000) * np.minimum(1, tt / 0.25) * np.minimum(1, (1.6 - tt) / 0.4)


def sweep():  # broom sweep
    tt = t(0.45)
    return lp(hp(rng.standard_normal(len(tt)), 1200), 5000) * np.sin(np.pi * tt / 0.45) ** 2


def crowd():  # murmur bed: band-limited noise with slow syllabic AM
    tt = t(4.0)
    x = np.zeros(len(tt))
    for k in range(8):
        n = lp(hp(rng.standard_normal(len(tt)), 250), 1400)
        am = 0.5 + 0.5 * np.sin(2 * np.pi * (2.5 + rng.random() * 3) * tt + rng.random() * 6) ** 2
        x += n * am
    return x * np.minimum(1, tt / 0.4) * np.minimum(1, (4.0 - tt) / 0.5)


def horn():  # auto horn: two-tone square, short (signal, not melody)
    tt = t(0.5)
    x = np.sign(np.sin(2 * np.pi * 420 * tt)) * 0.5 + np.sign(np.sin(2 * np.pi * 530 * tt)) * 0.5
    return lp(x, 2500) * np.minimum(1, tt / 0.01) * np.minimum(1, (0.5 - tt) / 0.05)


def engine():  # auto rickshaw putter
    tt = t(3.5)
    pulses = (np.sin(2 * np.pi * 22 * tt) > 0.6).astype(float)
    x = lp(pulses * rng.standard_normal(len(tt)) + pulses * 0.5, 900)
    return x * np.minimum(1, tt / 0.3) * np.minimum(1, (3.5 - tt) / 0.4)


def impact():  # low non-musical hit for reveals
    tt = t(0.9)
    body = np.sin(2 * np.pi * (70 - 30 * tt) * tt) * env(len(tt), 0.002, 0.35, 4)
    noise = lp(rng.standard_normal(len(tt)), 900) * env(len(tt), 0.001, 0.15, 5)
    return body + noise * 0.7


def clang():  # boom barrier slam (metal)
    tt = t(0.7)
    x = sum(np.sin(2 * np.pi * f * tt) * a for f, a in [(310, 1), (735, 0.6), (1490, 0.4), (2210, 0.25)])
    return x * env(len(tt), 0.001, 0.25, 4) + impact()[: len(tt)] * 0.7


def glitch():  # digital glitch: bit-crushed noise bursts
    tt = t(0.8)
    n = rng.standard_normal(len(tt))
    hold = np.repeat(n[::60], 60)[: len(tt)]
    gate = (np.sin(2 * np.pi * 9 * tt) > -0.2).astype(float)
    x = np.round(hold * 3) / 3 * gate + np.sign(np.sin(2 * np.pi * 1200 * tt)) * 0.2 * gate
    return x * np.minimum(1, (0.8 - tt) / 0.05)


def rise():  # non-melodic noise riser (filtered noise swell)
    tt = t(1.4)
    n = rng.standard_normal(len(tt))
    out = np.zeros(len(tt))
    for i in range(0, len(tt), 2400):
        fc = 300 + 5000 * (i / len(tt)) ** 2
        seg = n[i : i + 2400]
        out[i : i + 2400] = hp(seg, fc * 0.5)
    return out * (tt / 1.4) ** 2


def step():  # footstep
    tt = t(0.12)
    return lp(rng.standard_normal(len(tt)), 700) * env(len(tt), 0.002, 0.04, 5)


def main():
    os.makedirs(OUT, exist_ok=True)
    for fn in [coin, coins, kaching, stamp, paper, flip, printer, hammer, hum, zap, air, sweep, crowd, horn, engine, impact, clang, glitch, rise, step]:
        write(fn.__name__, fn())
        print("hp_" + fn.__name__ + ".wav")


if __name__ == "__main__":
    main()
