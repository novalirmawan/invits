"""Membuat melodi contoh Invits (karya sendiri, bebas hak cipta pihak lain).

Butuh: pip install numpy lameenc
Pakai: python scripts/buat-musik-contoh.py public/musik/melodi-contoh.mp3
"""
import sys

import lameenc
import numpy as np

RATE = 44100
BEAT = 60 / 70
rng = np.random.default_rng(7)

NAMES = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def freq(note):
    midi = 12 * (int(note[-1]) + 1) + NAMES[note[0]]
    return 440 * 2 ** ((midi + 2 - 69) / 12)  # +2: dimainkan di D mayor


CHORDS = {
    "C": "C3 G3 C4 E4", "Am": "A2 E3 A3 C4", "F": "F2 C3 F3 A3",
    "G": "G2 D3 G3 B3", "Em": "E2 B2 E3 G3", "Dm": "D3 A3 D4 F4",
}
BARS = "C Am F G C Em F G Am F C G Dm G C C".split()
# (nada, panjang ketukan); "-" berarti diam. Setiap baris satu birama.
MELODY = """
E5 2 G5 1 E5 1|C5 3 D5 1|A4 2 C5 1 D5 1|D5 3 - 1
E5 1.5 G5 0.5 C6 2|B5 2 G5 2|A5 1.5 G5 0.5 F5 1 E5 1|D5 4
C5 1 E5 1 A5 2|G5 1 F5 1 C5 2|E5 2 D5 1 C5 1|D5 3 G4 1
F5 1.5 E5 0.5 D5 2|B4 1 D5 1 F5 1 D5 1|E5 2 D5 1 G4 1|C5 4
"""


def tone(f, seconds, volume, bright):
    t = np.arange(int(RATE * seconds)) / RATE
    wave = np.zeros_like(t)
    for n in range(1, 8):
        partial = f * n * np.sqrt(1 + 0.0003 * n * n)
        if partial > 9000:
            break
        wave += bright ** (n - 1) / n * np.exp(-t * (1.0 + 0.7 * n)) * np.sin(
            2 * np.pi * partial * t
        )
    wave *= np.minimum(t / 0.012, 1) * np.minimum((seconds - t) / 0.2, 1)
    return wave * volume


length = int(RATE * (len(BARS) * 4 * BEAT + 4))
mix = np.zeros((length, 2))


def add(beat, wave, pan):
    start = int(RATE * max(0, beat * BEAT + rng.normal(0, 0.006)))
    wave = wave[: length - start]
    mix[start : start + len(wave), 0] += wave * np.sqrt(1 - pan)
    mix[start : start + len(wave), 1] += wave * np.sqrt(pan)


for bar, name in enumerate(BARS):
    a, b, c, d = (freq(n) for n in CHORDS[name].split())
    last = bar == len(BARS) - 1
    pattern = [a, b, c, d] if last else [a, b, c, d, c, d, c, b]
    for i, f in enumerate(pattern):
        volume = 0.3 if i == 0 else 0.17
        add(bar * 4 + i * 0.5, tone(f, 3.5, volume, 0.45), 0.4)

for bar, line in enumerate(MELODY.strip().replace("\n", "|").split("|")):
    beat = bar * 4
    parts = line.split()
    for note, size in zip(parts[::2], parts[1::2]):
        if note != "-":
            volume = 0.34 + rng.uniform(-0.03, 0.03)
            add(beat, tone(freq(note), float(size) * BEAT + 1.8, volume, 0.6), 0.6)
        beat += float(size)
    assert beat == bar * 4 + 4, line

# Gema ruangan lembut.
t = np.arange(int(RATE * 2)) / RATE
size = 1 << (length + len(t)).bit_length()
for side in range(2):
    noise = np.convolve(rng.normal(size=len(t)), np.ones(12) / 12, "same")
    room = noise * np.exp(-t * 3.2)
    room /= np.sqrt((room**2).sum())
    wet = np.fft.irfft(np.fft.rfft(mix[:, side], size) * np.fft.rfft(room, size), size)
    mix[:, side] += 0.28 * wet[:length]

mix[-RATE:] *= np.linspace(1, 0, RATE)[:, None]
mix *= 0.6 / np.abs(mix).max()

encoder = lameenc.Encoder()
encoder.set_bit_rate(96)
encoder.set_in_sample_rate(RATE)
encoder.set_channels(2)
encoder.set_quality(2)
data = encoder.encode((mix * 32767).astype(np.int16).tobytes()) + encoder.flush()
with open(sys.argv[1], "wb") as file:
    file.write(data)
rms = 20 * np.log10(np.sqrt((mix**2).mean()))
print(f"{length / RATE:.1f} detik, {len(data) / 1024:.0f} KB, rata-rata {rms:.1f} dB")
