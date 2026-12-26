# Fairy Halsema's speech, step by step from the original recording. Every step
# is kept in tools/fairy; the last three go to the app as well.
# Usage: python3 tools/make-fairy.py web/public/audio
import subprocess
import sys
from pathlib import Path


def main(folder):
    clean(STEPS / '0-original.m4a', STEPS / '1-clean.flac')
    match(STEPS / '1-clean.flac', STEPS / '2-matched.flac')
    outside(STEPS / '2-matched.flac', STEPS / '3-outside.flac', SPEECH, LEAD_IN)
    outside(STEPS / '2-matched.flac', STEPS / '3-outside-spell.flac', SPELL, SPELL_LEAD_IN)
    subprocess.run([sys.executable, HERE / 'make-dream.py', STEPS / '2-matched.flac', STEPS / '4-dream.flac'], check=True)
    ffmpeg('-i', STEPS / '3-outside.flac', *MP3, f'{folder}/fairy-speech.mp3')
    ffmpeg('-i', STEPS / '3-outside-spell.flac', *MP3, f'{folder}/fairy-spell.mp3')
    ffmpeg('-i', STEPS / '4-dream.flac', *MP3, f'{folder}/fairy-dream.mp3')


# Less noise and rumble, an even volume, and only the first Simsalabim.
def clean(source, target):
    ffmpeg('-i', source, '-af',
           'atrim=0.45:24.4,asetpts=PTS-STARTPTS,highpass=f=80,afftdn=nr=10:nf=-45,'
           'acompressor=threshold=-20dB:ratio=2.5:attack=8:release=150,'
           'loudnorm=I=-17:TP=-2,aresample=44100,'
           'afade=t=in:d=0.03,areverse,afade=t=in:d=0.06,areverse', '-ac', '1', target)


# The speed of the reference clips. They're lower as well, but the pitch stays.
def match(source, target):
    ffmpeg('-i', source, '-af', f'atempo={SPEED}', target)


# Across the street: thinner, over the faint sounds of the city.
def outside(source, target, span, lead_in):
    start, end = span[0], span[1] or length(source)
    total = lead_in + end - start + LEAD_OUT
    ffmpeg('-i', source, '-i', STEPS / 'street.flac', '-filter_complex',
           f'[0]atrim={start}:{end},asetpts=PTS-STARTPTS,highpass=f=220,equalizer=f=300:t=q:w=1:g=-3,equalizer=f=1800:t=q:w=0.9:g=3,lowpass=f=5000,'
           f'volume=1dB,adelay={int(lead_in * 1000)},apad=whole_dur={total}[voice];'
           f'[1]atrim=0:{total},highpass=f=90,volume={STREET_DB}dB,'
           f'afade=t=in:d={lead_in},afade=t=out:st={total - LEAD_OUT}:d={LEAD_OUT}[street];'
           f'[voice][street]amix=2:normalize=0,atrim=0:{total},alimiter=limit=0.84:level=0', '-ar', '44100', target)


def ffmpeg(*args):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *map(str, args)], check=True)


def length(path):
    command = ['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path]
    return float(subprocess.run(command, check=True, capture_output=True, text=True).stdout)


HERE = Path(__file__).parent
STEPS = HERE / 'fairy'
MP3 = ['-ar', '44100', '-b:a', '160k']

SPEED = 0.88
# Where they are in 2-matched.flac, in seconds. The spell waits for Space.
SPEECH = (0, 25)
SPELL = (25.75, None)  # "Simsalabim!"
LEAD_IN = 1
SPELL_LEAD_IN = 0.1
LEAD_OUT = 3
STREET_DB = 0

if __name__ == '__main__':
    main(sys.argv[1])
