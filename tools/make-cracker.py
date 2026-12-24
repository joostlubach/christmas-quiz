# The Christmas cracker on the results screen.
# Needs numpy. Usage: python3 tools/make-cracker.py web/public/audio
import subprocess
import sys

import numpy as np


def main(folder):
    save(cracker(np.random.default_rng(4)), f'{folder}/christmas-cracker.mp3')


# The cardboard creaks, it snaps, and paper flutters down.
def cracker(rng):
    mix = np.zeros(int(1.9 * SR))
    # Creaking faster and louder until it gives.
    at = 0.0
    while at < SNAP - 0.02:
        pull = at / SNAP
        add(mix, at, band(rng, 0.006, 900, 5000) * decay(0.006, 0.0015) * (0.04 + 0.14 * pull ** 2))
        at += (0.035 - 0.024 * pull) * rng.uniform(0.6, 1.4)
    # The strip goes off just before the tube tears.
    add(mix, SNAP, band(rng, 0.12, 700, 14000) * decay(0.12, 0.007) * 1.0)
    add(mix, SNAP + 0.004, band(rng, 0.25, 120, 1800) * decay(0.25, 0.03) * 0.8)
    add(mix, SNAP + 0.022, band(rng, 0.15, 1500, 9000) * decay(0.15, 0.02) * 0.35)
    # The room answering, then the paper hat and the joke landing.
    for delay, level in ((0.031, 0.22), (0.053, 0.16), (0.087, 0.1)):
        add(mix, SNAP + delay, band(rng, 0.3, 300, 4000) * decay(0.3, 0.05) * level)
    for _ in range(45):
        when = SNAP + 0.12 + rng.beta(1.3, 2.5) * 1.1
        add(mix, when, band(rng, 0.02, 2500, 9000) * decay(0.02, 0.005) * rng.uniform(0.02, 0.09))
    return np.tanh(mix * 2.2)


def save(mix, path):
    mix = mix * 0.85 / abs(mix).max()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-',
                    '-b:a', '160k', path], input=mix.astype(np.float32).tobytes(), check=True)


def add(mix, at, sound):
    start = int(at * SR)
    sound = sound[:len(mix) - start]
    mix[start:start + len(sound)] += sound


# Noise between two frequencies, peaking at 1.
def band(rng, seconds, low, high):
    n = int(seconds * SR)
    spectrum = np.fft.rfft(rng.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / SR)
    noise = np.fft.irfft(spectrum / (1 + (low / np.maximum(f, 1)) ** 4) / (1 + (f / high) ** 4), n)
    return noise / abs(noise).max()


def decay(seconds, time):
    return np.exp(-np.arange(int(seconds * SR)) / SR / time)


SR = 44100
SNAP = 0.38

if __name__ == '__main__':
    main(sys.argv[1])
