"""Membuat lagu halaman Loading dan Login: assets/lagu-pembuka.mp3. Lagunya karya sendiri, dibuat dari nada dan derau, tanpa rekaman siapa pun.
Butuh numpy dan ffmpeg:  python3 scripts/lagu.py"""
import pathlib, subprocess
import numpy as np

SR, BPM, BARS, rng = 44100, 112, 32, np.random.default_rng(8)
BEAT = 60 / BPM; N = int(round(BARS * 4 * BEAT * SR)); hz = lambda m: 440 * 2 ** ((m - 69) / 12)
bus = {k: np.zeros((N, 2)) for k in ("dry", "wet", "pump")}

def put(where, x, beat, pan=0.0, vol=1.0):
    """Ekor yang melewati akhir lagu jatuh lagi di awal, supaya lagunya berputar tanpa sambungan."""
    i = int(round(beat * BEAT * SR)) % N; l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4); idx = (i + np.arange(len(x))) % N
    np.add.at(bus[where], (idx, 0), x * l * vol * 1.4); np.add.at(bus[where], (idx, 1), x * r * vol * 1.4)

def filt(x, lo=None, hi=None):
    f = np.fft.rfftfreq(len(x) * 2, 1 / SR); g = np.ones_like(f)
    if hi: g = g / np.sqrt(1 + (f / hi) ** 6)
    if lo: g = g / np.sqrt(1 + (lo / np.maximum(f, 1)) ** 6)
    return np.fft.irfft(np.fft.rfft(x, len(x) * 2) * g)[: len(x)]

def env(n, a, d, s, r):
    t = np.arange(n) / SR; e = np.minimum(1, t / a) * (s + (1 - s) * np.exp(-t / d)); k = int(r * SR); e[-k:] *= np.linspace(1, 0, k); return e

def saw(f, n, det=0.0):
    p = np.cumsum(np.full(n, f * 2 ** (det / 1200)) / SR) + rng.random(); out = np.zeros(n); k = 1
    while f * k < 9000 and k < 40: out += np.sin(2 * np.pi * p * k) / k; k += 1
    return out * 0.6

def ep(m, beats, vel=1.0):
    """Piano listrik: dua sinus dengan modulasi frekuensi, dan denting di awal."""
    n = int((beats * BEAT + 0.35) * SR); t = np.arange(n) / SR; f = hz(m)
    return (np.sin(2 * np.pi * f * t + 1.5 * vel * np.exp(-t / 0.35) * np.sin(2 * np.pi * f * t)) + 0.16 * np.sin(2 * np.pi * f * 7 * t) * np.exp(-t / 0.07)) * env(n, 0.004, 0.9, 0.25, 0.3) * 0.3 * vel

def lead(m, beats, vel=1.0):
    n = int((beats * BEAT + 0.08) * SR); t = np.arange(n) / SR; vib = 1 + 0.006 * np.sin(2 * np.pi * 5.4 * t) * np.clip((t - 0.18) / 0.2, 0, 1); p = 2 * np.pi * np.cumsum(hz(m) * vib) / SR
    return (np.sin(p) + 0.42 * np.sin(2 * p) + 0.3 * np.sin(3 * p) + 0.12 * np.sin(5 * p)) * env(n, 0.012, 0.35, 0.65, 0.07) * 0.24 * vel

def bass(m, beats, vel=1.0):
    n = int(beats * BEAT * SR); x = saw(hz(m), n) + 0.7 * np.sin(2 * np.pi * hz(m) * np.arange(n) / SR); return filt(x, hi=620 + 500 * vel) * env(n, 0.005, 0.25, 0.55, 0.03) * 0.5 * vel

t = np.arange(int(0.34 * SR)) / SR; KICK = np.sin(2 * np.pi * (48 * t + 26 * (1 - np.exp(-t / 0.028)) * 0.28)) * np.exp(-t / 0.13) * 0.95
t = np.arange(int(0.24 * SR)) / SR; SNARE = filt(rng.standard_normal(len(t)), 900, 9000) * np.exp(-t / 0.075) * 0.34 + np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.05) * 0.4
CLAP = filt(rng.standard_normal(len(t)), 1100, 6000) * sum(np.where(t >= d, np.exp(-(t - d) / (0.012 if d < 0.03 else 0.09)), 0) for d in (0, 0.012, 0.024, 0.036)) * 0.16
t = np.arange(int(0.05 * SR)) / SR; HAT = filt(rng.standard_normal(len(t)), 7500) * np.exp(-t / 0.013) * 0.3
t = np.arange(int(0.3 * SR)) / SR; OPEN = filt(rng.standard_normal(len(t)), 6800) * np.exp(-t / 0.09) * 0.2
t = np.arange(int(2.2 * SR)) / SR; CRASH = filt(rng.standard_normal(len(t)), 4200) * np.exp(-t / 0.6) * 0.22

# Akor: nada bas, lalu isinya.
F, E, A, C, D, G, Gs = (41, [57, 60, 64, 67]), (40, [56, 59, 62, 66]), (45, [55, 60, 64, 67]), (36, [58, 60, 64, 67]), (38, [57, 60, 65, 69]), (43, [57, 59, 62, 65]), (43, [57, 60, 62, 65])
VERSE = [F, E, A, C, F, E, A, A]; CHORUS = [F, G, E, A, D, G, (36, [55, 59, 64, 67]), (36, [58, 60, 64, 67])]
CHORDS = VERSE + VERSE + CHORUS + CHORUS
# Melodi: (ketukan ke-, nada, panjang)
V1 = [(0, 76, .75), (.75, 77, .75), (1.5, 79, 1.5), (3.5, 76, .5), (4, 74, 1), (5, 71, .5), (5.5, 72, .5), (6, 74, 1.5), (8, 72, .75), (8.75, 74, .75), (9.5, 76, 1.5), (11.5, 72, .5), (12, 70, 1), (13.5, 72, .5), (14, 74, .5), (14.5, 76, 1)]
V2 = [(16, 77, .75), (16.75, 76, .75), (17.5, 74, 1.5), (19.5, 77, .5), (20, 76, 1), (21, 74, .5), (21.5, 71, .5), (22, 68, 1.5), (24, 69, 1), (25, 72, .5), (25.5, 76, 2), (28.5, 79, .5), (29, 81, .5), (29.5, 79, .5), (30, 76, 1.5)]
CH = [(0, 81, 1.5), (1.5, 79, .5), (2, 77, 1), (3, 76, .5), (3.5, 77, .5), (4, 79, 1.5), (5.5, 74, .5), (6, 74, 1.5), (8, 80, 1.5), (9.5, 79, .5), (10, 76, 1), (11, 74, .5), (11.5, 76, .5), (12, 72, 2.5), (15, 72, .5), (15.5, 76, .5),
      (16, 77, 1.5), (17.5, 76, .5), (18, 74, 1), (19, 72, .5), (19.5, 74, .5), (20, 79, 1.5), (21.5, 77, .5), (22, 74, 1), (23, 71, .5), (23.5, 74, .5), (24, 76, 3), (27.5, 79, .5), (28, 84, 1), (29, 82, .5), (29.5, 79, .5), (30, 76, 1.5)]
for off, notes, vel in [(32, V1 + V2, .8), (64, CH, 1), (96, CH, 1)]:
    for b, m, d in notes:
        put("wet", lead(m, d, vel), off + b, .08); 
        if off == 96: put("wet", lead(m - 12, d, .5), off + b, -.3)
for b, m, d in [n for n in V1 + V2 if n[0] % 8 < 4]: put("wet", ep(m + 12, d, .5), b, .35)

for i, (root, notes) in enumerate(CHORDS):
    b, sec = i * 4, i // 8
    for at, d, v in [(0, 1.4, 1), (1.5, .4, .7), (2.5, 1.2, .85)]:
        for k, m in enumerate(notes): put("wet", ep(m, d, v * .8), b + at, -.35 + .22 * k)
    n = int(4 * BEAT * SR); pad = sum(saw(hz(m), n, c) for m in notes for c in (-9, 8)); put("pump", filt(pad, 180, 1500 + 500 * sec) * env(n, .25, 9, 1, .25) * .045, b, .25); put("pump", filt(sum(saw(hz(m + 12), n, c) for m in notes[1:] for c in (-6, 11)), 300, 2400) * env(n, .4, 9, 1, .3) * .022, b, -.4)
    if sec > 0:
        for at, m, d, v in [(0, 0, .7, 1), (.75, 0, .2, .6), (1.5, 0, .45, .9), (2, 12, .3, .8), (2.5, 7, .45, .85), (3, 0, .4, .9), (3.5, 10 if i % 2 else 12, .4, .7)]: put("dry", bass(root + m, d, v), b + at)
    else: put("dry", bass(root, 3.6, .7), b)
    # Gemerlap: nada akor naik turun, dua oktaf di atas.
    if sec != 1:
        for q in range(16): put("wet", ep(notes[[0, 1, 2, 3, 2, 1][q % 6]] + 24, .2, .22 + .1 * (q % 4 == 0)), b + q / 4, .7 * np.sin(q + i))
    if i >= 4:
        for q in range(4):
            put("dry", KICK, b + q); put("dry", OPEN, b + q + .5, .15, .8 if sec else .4)
            if q % 2 and i >= 6: put("dry", SNARE, b + q, 0, .9); put("wet", CLAP, b + q, -.1)
        for q in range(16): put("dry", HAT, b + q / 4 + (.03 if q % 2 else 0), .3, [.8, .35, .55, .35][q % 4])
    if i % 8 == 7:
        for k, q in enumerate([2.5, 2.75, 3, 3.25, 3.5, 3.75]): put("dry", SNARE, b + q, 0, .4 + .1 * k)
    if i in (8, 16, 24): put("wet", CRASH, b, -.2)

# Bantalannya merunduk setiap kali bas drum berbunyi.
beat = (np.arange(N) / SR / BEAT) % 1; bus["pump"] *= (0.35 + 0.65 * np.clip(beat * 2.2, 0, 1) ** 1.5)[:, None]
n = int(2.0 * SR); tail = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR / 0.42)[:, None]; tail[: int(.012 * SR)] = 0; tail = np.stack([filt(tail[:, c], 250, 5200) for c in (0, 1)], 1); tail /= np.sqrt((tail ** 2).sum(0))
wet = bus["wet"] + bus["pump"] * .6; room = np.stack([np.fft.irfft(np.fft.rfft(wet[:, c]) * np.fft.rfft(tail[:, c], N), N) for c in (0, 1)], 1); echo = np.roll(bus["wet"][:, ::-1], int(.75 * BEAT * SR), 0) * .16
mix = bus["dry"] + bus["wet"] + bus["pump"] + room * .3 + echo; mix = np.tanh(mix / np.percentile(np.abs(mix), 99.6) * .95); mix *= .82 / np.abs(mix).max()
out = pathlib.Path(__file__).parents[1] / "assets/lagu-pembuka.mp3"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-b:a", "160k", str(out)], input=mix.astype("<f4").tobytes(), check=True); print(out, round(N / SR, 3), "detik")
