# What Joey hears in the hammock: the end of Fairy Halsema's speech as a dream,
# with "Simsalabim" repeating and drifting off. Run by make-fairy.py.
# Usage: python3 tools/make-dream.py speech.flac dream.flac
import subprocess
import sys


def main(source, target):
    parts = [voice(LINE, SLOWDOWN, 0, 0, 1, 5000, 'line')]
    at = (LINE[1] - LINE[0]) / SLOWDOWN + PAUSE
    for i in range(REPEATS):
        tempo = SLOWDOWN * 0.95 ** i
        side = 0 if i == 0 else 0.6 * (-1) ** i
        parts.append(voice(SPELL, tempo, at, side, 0.78 ** i, 5000 * 0.75 ** i, f'spell{i}'))
        at += (SPELL[1] - SPELL[0]) / tempo + GAP
    total = at + TAIL
    labels = ''.join(f'[{name}]' for name in ['line'] + [f'spell{i}' for i in range(REPEATS)])
    graph = ';'.join(parts + [
        f'{labels}amix={REPEATS + 1}:duration=longest:normalize=0,apad=whole_dur={total},asplit[dry][send]',
        # A big soft room: fading noise as its echo.
        f"aevalsrc='(random(0)*2-1)*exp(-2*t)|(random(1)*2-1)*exp(-2*t)':s={SR}:d=3.5,lowpass=f=3500[room]",
        f'[send][room]afir,volume={ROOM_VOLUME}[wet]',
        # Fixed volumes: levelling would undo the drifting off.
        '[dry]volume=0.8[near];[near][wet]amix=2:normalize=0,'
        f'atrim=0:{total},afade=t=in:d=0.4,afade=t=out:st={total - TAIL}:d={TAIL},volume=-1dB,alimiter=limit=0.8:level=0',
    ])
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', source, '-filter_complex', graph,
                    '-ar', str(SR), target], check=True)


# `side` pans from -1 (left) to 1 (right).
def voice(span, tempo, at, side, volume, lowpass, name):
    left, right = min(1, 1 - side), min(1, 1 + side)
    return (f'[0]atrim={span[0]}:{span[1]},asetpts=PTS-STARTPTS,aresample={SR},aformat=channel_layouts=mono,'
            f'afade=t=in:d=0.03,areverse,afade=t=in:d=0.05,areverse,atempo={tempo},highpass=f=180,lowpass=f={lowpass},'
            f'volume={volume},pan=stereo|c0={left}*c0|c1={right}*c0,adelay={int(at * 1000)}:all=1[{name}]')


# Where they are in the speech, in seconds.
LINE = (22.33, 24.55)  # "We doen dit keer wat anders."
SPELL = (25.85, 27.2)  # "Simsalabim!"

SR = 44100
SLOWDOWN = 0.85
REPEATS = 5
PAUSE = 0.9
GAP = 0.5
TAIL = 3
ROOM_VOLUME = 40

if __name__ == '__main__':
    main(*sys.argv[1:3])
