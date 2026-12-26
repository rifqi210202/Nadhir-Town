"""Makes the sounds of the race in public/sound: the announcer, the crowd that waits and the crowd that cheers.

No recordings are used. The words are spoken by Kokoro, a speech model with an Apache 2.0 license, and everything after that happens here.
Get the model once, then run this. It needs ffmpeg:
  curl -LO https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-int8-en-v0_19.tar.bz2 && tar xjf kokoro-int8-en-v0_19.tar.bz2
  pip install sherpa-onnx numpy
  python3 scripts/sounds/make.py path/to/kokoro-int8-en-v0_19
"""
import pathlib, subprocess, sys, tempfile
import numpy as np, sherpa_onnx as so

SR, OUT, rng = 24000, pathlib.Path(__file__).parents[2] / "public/sound", np.random.default_rng(17)
# How each word sounds. The long ones are shouts.
WORDS = """one w ˈ ʌ n
two t ˈ u ː
three θ ɹ ˈ i ː
go ɡ ˈ o ː ʊ ː
yeah j ˈ ɛ ː ə
yay j ˈ e ː ɪ ː
woo w ˈ u ː ː
woohoo w ˌ u ː h ˈ u ː ː
hey h ˈ e ː ɪ
"""
# Where each word starts in count.mp3, in seconds. The same numbers are in src/game/sound.ts.
SLOTS = {"one": 0.0, "two": 0.6, "three": 1.2, "go": 1.8}


def speaker(folder):
    d = pathlib.Path(folder); lex = tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False, encoding="utf8"); lex.write(WORDS); lex.close()
    k = so.OfflineTtsKokoroModelConfig(model=str(next(d.glob("*.onnx"))), voices=str(d / "voices.bin"), tokens=str(d / "tokens.txt"), data_dir=str(d / "espeak-ng-data"), lexicon=lex.name)
    tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=k, num_threads=3)))
    return lambda text, who, speed=1.0: trim(np.array(tts.generate(text, sid=who, speed=speed).samples, dtype=np.float32))


def trim(x, floor=0.05):
    e = np.array([np.abs(x[i:i + 120]).max() for i in range(0, len(x), 120)]); on = np.flatnonzero(e > e.max() * floor); x = x[on[0] * 120:(on[-1] + 1) * 120].copy()
    n = min(480, len(x) // 4); x[-n:] *= np.linspace(1, 0, n); return x / np.abs(x).max()


def pitch(x, k):
    """Higher and shorter for k above 1."""
    return np.interp(np.arange(0, len(x) - 1, k), np.arange(len(x)), x).astype(np.float32)


def band(x, low, high, edge=0.25):
    f = np.fft.rfftfreq(len(x), 1 / SR); up = 1 / (1 + (low / np.maximum(f, 1)) ** 4) if low else 1; return np.fft.irfft(np.fft.rfft(x) * up / (1 + (f / high) ** (1 / edge)), len(x))


def room(x, seconds, wet):
    n = int(SR * seconds); tail = rng.normal(size=n) * np.exp(-6.9 * np.arange(n) / n); tail[:int(SR * 0.012)] = 0; tail = band(tail, 200, 4200); tail /= np.sqrt((tail ** 2).sum())
    size = len(x) + n; y = np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(tail, size), size); y[:len(x)] += x / max(wet, 1e-6) * 1.0; return y * wet


def save(name, x, rate, loud):
    x = x / np.abs(x).max(); x = np.tanh(x * loud) / np.tanh(loud) * 0.89; OUT.mkdir(exist_ok=True)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-b:a", rate, str(OUT / name)], input=x.astype(np.float32).tobytes(), check=True)


def announcer(say):
    """A man with a microphone at the side of the track: loud, a little rough, and it comes back from the stands."""
    out = np.zeros(int(SR * 3.4))
    for word, at in SLOTS.items():
        x = pitch(say(word + "!", 5, 0.62 if word == "go" else 0.95), 1.1); longest = int(SR * (1.0 if word == "go" else 0.42))
        if word == "go": x = trim(x, 0.45)                                  # it hums before the g, and the word has to hit the green light
        if len(x) > longest: x = x[:longest].copy(); x[-1200:] *= np.linspace(1, 0, 1200)
        x = band(np.pad(x, (0, 2400)), 220, 5200); x = np.tanh(x / np.abs(x).max() * 3.2)
        for late, much in ((0, 1), (0.085, 0.22), (0.17, 0.1)) if word == "go" else ((0, 1), (0.06, 0.12)):
            i = int(SR * (at + late)); out[i:i + len(x)] += x[:len(out) - i] * much * (1.15 if word == "go" else 0.95)
    return out


def people(say):
    calls = [(t, s) for t, s in (("yeah!", 0.75), ("woo!", 0.6), ("woohoo!", 0.8), ("yay!", 0.7), ("hey!", 0.9), ("go!", 0.7))]
    return [say(t, who, s) for who in range(11) for t, s in calls]


def crowd(voices, seconds, count, when, far):
    """Many voices, none of them quite the same, at times drawn by `when`."""
    out = np.zeros(int(SR * (seconds + 2)))
    for _ in range(count):
        x = pitch(voices[rng.integers(len(voices))], rng.uniform(0.8, 1.45)); i = int(SR * when()); x = x[:max(0, len(out) - i)]; out[i:i + len(x)] += x * rng.uniform(0.15, 1) ** far
    return out


def hiss(n, low, high, wobble):
    x = band(rng.normal(size=n), low, high); slow = band(rng.normal(size=n), 0, wobble); return x / x.std() * (1 + 0.35 * slow / slow.std())


def claps(seconds, count, when):
    out = np.zeros(int(SR * (seconds + 2)))
    for _ in range(count):
        n = int(SR * 0.03); x = rng.normal(size=n) * np.exp(-np.arange(n) / (SR * rng.uniform(0.003, 0.007))); i = int(SR * when()); x = x[:max(0, len(out) - i)]; out[i:i + len(x)] += x * rng.uniform(0.2, 1)
    return band(out, 700, 4500)


def cheer(voices):
    """Everybody at once when the light turns green, then less and less."""
    seconds = 5.0; start = lambda: abs(rng.normal(0, 0.25)) if rng.random() < 0.45 else rng.beta(1.1, 2.6) * 4.0
    x = crowd(voices, seconds, 420, start, 1.6); x /= x.std(); t = np.arange(len(x)) / SR; rise = np.minimum(1, t / 0.18) * np.exp(-np.maximum(0, t - 1.4) / 1.5)
    y = room(x + 0.45 * hiss(len(x), 350, 3000, 3) * rise + 0.5 * (lambda c: c / c.std())(claps(seconds, 900, lambda: rng.beta(1.2, 2) * 4.6)) * rise, 1.1, 0.5)[:int(SR * seconds)]
    t = np.arange(len(y)) / SR; return y * np.minimum(1, t / 0.05) * np.clip((seconds - t) / 1.6, 0, 1) ** 1.3


def waiting(voices):
    """The stands before the start. It goes around, so the end is laid over the beginning."""
    seconds, over = 6.0, 1.0; whole = seconds + over; x = crowd(voices, whole, 170, lambda: rng.uniform(-0.0, whole), 2.4); x = band(x, 150, 2200); x /= x.std()
    y = room(x * 0.7 + 0.8 * hiss(len(x), 180, 1400, 2), 1.2, 0.6); y = y[int(SR * 0.0):int(SR * whole)]; n = int(SR * over); up = np.sqrt(np.linspace(0, 1, n)); body = y[n:].copy(); body[-n:] = body[-n:] * up[::-1] + y[:n] * up; return body


if __name__ == "__main__":
    say = speaker(sys.argv[1]); voices = people(say)
    save("count.mp3", announcer(say), "64k", 1.4); save("cheer.mp3", cheer(voices), "64k", 1.5); save("crowd.mp3", waiting(voices), "48k", 1.2)
