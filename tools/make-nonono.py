# Turns the "ho ho ho" reactions into "no no no" with the same intonation: hums
# an n at each vowel's own pitch and glides the vowel in from the n.
# Needs numpy. Usage: python3 tools/make-nonono.py web/public/audio
import subprocess
import sys

import numpy as np


def main(folder):
    for i in (1, 2):
        voice = np.concatenate([np.zeros(int(0.13 * SR)), load(f'{folder}/hohoho-{i}.mp3')])
        out = voice.copy()
        for onset in syllables(voice):
            add_n(voice, out, onset)
        save(out * 0.9 * abs(voice).max() / abs(out).max(), f'{folder}/nonono-{i}.mp3')


def add_n(voice, out, onset):
    n, g = int(N_SECONDS * SR), int(GLIDE_SECONDS * SR)
    t = np.arange(-n, g)
    times = np.arange(onset + int(0.012 * SR), onset + g + HOP, HOP)
    pitches = np.convolve(np.pad([pitch(voice, c) for c in times], 2, 'edge'), np.ones(5) / 5, 'valid')
    f0 = np.interp(t, times - onset, pitches) * np.where(t < 0, 1 + 0.06 * t / n, 1)
    phase = 2 * np.pi * np.cumsum(f0) / SR
    second_formant = 1700 - 750 * np.clip(t / g, 0, 1)
    hum, glide = np.zeros(len(t)), np.zeros(len(t))
    for k in range(1, 26):
        f, tone = k * f0, np.sin(k * phase) / k
        nose = 0.9 * resonance(f, 270, 90) / (1 + (f / 600) ** 2)
        nose += 0.1 * resonance(f, 1050, 150) * (f < 1300) + 0.07 * resonance(f, 2300, 250)
        hum += nose * tone
        glide += resonance(f, second_formant, 140) * (f > 900) * (f < 3300) * tone
    vowel = rms(voice[onset + g:onset + g + int(0.05 * SR)])
    hum *= 0.5 * vowel / rms(hum[:n])
    glide *= 0.35 * vowel / rms(glide[n:])
    hum *= np.interp(t, [-n, -n + 0.03 * SR, -0.004 * SR, 0.012 * SR], [0, 1, 1, 0])
    glide *= np.interp(t, [-0.004 * SR, 0.008 * SR, g * 0.5, g], [0, 1, 0.7, 0])
    # The vowel opens at once after an n, instead of breathing in like an h.
    keep = np.interp(t, [-n, -n + 0.02 * SR, -0.001 * SR, 0.006 * SR], [1, 0, 0, 1])
    out[onset - n:onset + g] = out[onset - n:onset + g] * keep + hum + glide


def syllables(voice):
    onsets, quiet = [], True
    for start in range(0, len(voice) - 2 * HOP, HOP):
        level = rms(voice[start:start + 2 * HOP])
        if quiet and level > 0.05:
            onsets.append(start)
            quiet = False
        elif not quiet and level < 0.02 and start - onsets[-1] > 0.1 * SR:
            quiet = True
    return onsets


def pitch(voice, center):
    window = np.hanning(1400)
    lag = autocorrelation(voice[center - 700:center + 700] * window)
    shape = autocorrelation(window)
    lag = lag / np.maximum(shape, shape[0] * 0.05)
    low, high = SR // 450, SR // 120
    return SR / (low + lag[low:high].argmax())


def autocorrelation(x):
    return np.fft.irfft(abs(np.fft.rfft(x, 8192)) ** 2)


def resonance(f, center, width):
    return 1 / np.sqrt((1 - (f / center) ** 2) ** 2 + (f * width / center ** 2) ** 2)


def rms(x):
    return np.sqrt((x ** 2).mean())


def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)


def save(x, path):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-',
                    '-b:a', '160k', path], input=x.astype(np.float32).tobytes(), check=True)


SR = 44100
HOP = int(0.005 * SR)
N_SECONDS, GLIDE_SECONDS = 0.095, 0.06

if __name__ == '__main__':
    main(sys.argv[1])
