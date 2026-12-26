# What Joey hears in the hammock: the end of Fairy Halsema's speech as a dream,
# with "Simsalabim" repeating and drifting off.
# Usage: python3 tools/make-dream.py web/public/audio
# Run it again after replacing fairy-speech-2.mp3 or fairy-speech-3.mp3.
import subprocess
import sys


def main(folder):
    line, spell = f'{folder}/fairy-speech-2.mp3', f'{folder}/fairy-speech-3.mp3'
    parts = [voice(0, SLOWDOWN, 0, 0, 1, 5000, 'line')]
    at = length(line) / SLOWDOWN + PAUSE
    for i in range(REPEATS):
        tempo = SLOWDOWN * 0.95 ** i
        side = 0 if i == 0 else 0.6 * (-1) ** i
        parts.append(voice(1, tempo, at, side, 0.78 ** i, 5000 * 0.75 ** i, f'spell{i}'))
        at += length(spell) / tempo + GAP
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
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', line, '-i', spell, '-filter_complex', graph,
                    '-ar', str(SR), '-b:a', '160k', f'{folder}/fairy-dream.mp3'], check=True)


# `side` pans from -1 (left) to 1 (right).
def voice(source, tempo, at, side, volume, lowpass, name):
    left, right = min(1, 1 - side), min(1, 1 + side)
    return (f'[{source}]aresample={SR},aformat=channel_layouts=mono,'
            f'afade=t=in:d=0.03,areverse,afade=t=in:d=0.05,areverse,atempo={tempo},highpass=f=180,lowpass=f={lowpass},'
            f'volume={volume},pan=stereo|c0={left}*c0|c1={right}*c0,adelay={int(at * 1000)}:all=1[{name}]')


def length(path):
    command = ['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path]
    return float(subprocess.run(command, check=True, capture_output=True, text=True).stdout)

SR = 44100
SLOWDOWN = 0.85
REPEATS = 5
PAUSE = 0.9
GAP = 0.5
TAIL = 3
ROOM_VOLUME = 40

if __name__ == '__main__':
    main(sys.argv[1])
