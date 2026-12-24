# The church organ reaction: carol openings on a full organ in a big church.
# Usage: python3 tools/make-organ.py web/public/audio
import array
import math
import random
import subprocess
import sys


def main(out):
    for name, chords in TUNES.items():
        play(chords, f'{out}/organ-{name}.mp3')


def play(chords, path):
    random.seed(1)
    length = sum(beats for _, beats in chords) * BEAT
    mix = [0.0] * int(RATE * (length + 0.5))
    start = 0.0
    for (*harmony, melody), beats in chords:
        duration = beats * BEAT
        for note in harmony:
            add_pipes(mix, note, start, duration, 0.5)
        add_pipes(mix, melody, start, duration, 1.5)
        start += duration
    peak = max(map(abs, mix))
    pcm = array.array('h', (int(s / peak * 20000) for s in mix)).tobytes()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(RATE), '-ac', '1', '-i', '-',
                    '-filter_complex', CHURCH.format(fade=length + 0.5, end=length + 1.9), '-map', '[out]', '-ar', '44100', '-b:a', '160k',
                    path], input=pcm, check=True)


# One key: a pipe per stop, each slightly out of tune with the others.
def add_pipes(mix, note, start, duration, volume):
    freq = 440 * 2 ** ((note - 69) / 12)
    first, count = int(start * RATE), int((duration + RELEASE) * RATE)
    for harmonic, level in STOPS:
        pitch = freq * harmonic * (1 + random.uniform(-0.0012, 0.0012))
        if pitch > 9000:
            continue
        step, phase = 2 * math.pi * pitch / RATE, random.uniform(0, 6.28)
        attack = 0.03 / math.sqrt(harmonic)
        for i in range(count):
            t = i / RATE
            gain = min(1, t / attack, max(0, (duration + RELEASE - t) / RELEASE))
            mix[first + i] += volume * level * gain * math.sin(step * i + phase)


RATE = 32000
RELEASE = 0.05
BEAT = 0.42
# MIDI notes, the melody last, and beats.
TUNES = {
    'deck-the-halls': [
        ((41, 53, 57, 60, 65, 72), 1.5),  # Deck
        ((48, 52, 55, 60, 64, 70), 0.5),  # the
        ((41, 53, 57, 60, 65, 69), 1),  # halls
        ((48, 52, 55, 60, 64, 67), 1),  # with
        ((50, 53, 57, 60, 62, 65), 1),  # boughs
        ((48, 52, 55, 60, 64, 67), 1),  # of
        ((41, 53, 57, 60, 65, 69), 1),  # hol-
        ((41, 53, 57, 60, 65), 3),  # ly
    ],
    'o-tannenbaum': [
        ((41, 53, 57, 60), 0.5),  # O
        ((41, 53, 57, 60, 65), 0.75),  # Tan-
        ((41, 53, 57, 60, 65), 0.25),  # nen-
        ((41, 53, 57, 60, 65), 1.5),  # baum
        ((48, 52, 58, 60, 67), 0.5),  # o
        ((41, 53, 60, 65, 69), 0.75),  # Tan-
        ((41, 53, 60, 65, 69), 0.25),  # nen-
        ((41, 53, 60, 65, 69), 1.5),  # baum
        ((41, 53, 60, 65, 69), 0.5),  # wie
        ((48, 52, 60, 64, 67), 0.5),  # treu
        ((41, 53, 60, 65, 69), 0.5),  # sind
        ((43, 50, 58, 62, 70), 1),  # dei-
        ((48, 52, 55, 60, 64), 1),  # ne
        ((48, 52, 58, 60, 67), 1),  # Blaet-
        ((41, 53, 57, 60, 65), 2.5),  # ter
    ],
}
STOPS = [(0.5, 0.25), (1, 1), (2, 0.7), (3, 0.3), (4, 0.4), (5, 0.12), (6, 0.16), (8, 0.18), (12, 0.06)]
# Reverb: the dry organ through decaying stereo noise.
CHURCH = (
    'anoisesrc=d=2.6:c=pink:r=32000:a=0.5:s=1[l];anoisesrc=d=2.6:c=pink:r=32000:a=0.5:s=2[r];'
    "[l][r]join=inputs=2:channel_layout=stereo,volume='exp(-2.6*t)':eval=frame[ir];"
    '[0]apad=pad_dur=2.2,pan=stereo|c0=c0|c1=c0,asplit[dry][send];[send][ir]afir[wet];'
    '[dry][wet]amix=inputs=2:weights=1 0.45:normalize=0,afade=t=out:st={fade}:d=1.4,atrim=0:{end},'
    'loudnorm=I=-16:TP=-1.5[out]'
)

if __name__ == '__main__':
    main(sys.argv[1])
