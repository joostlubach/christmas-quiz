import numpy as np, subprocess, sys, os
SR = 44100
# Usage: python3 tools/make-music.py web/public/audio
OUT = sys.argv[1]

def f(m): return 440.0 * 2 ** ((m - 69) / 12)

def env(n, a=0.01, d=0.08, s=0.6, r=0.05):
    t = np.arange(n) / SR
    e = np.ones(n) * s
    an = int(a * SR); dn = int(d * SR); rn = int(r * SR)
    e[:an] = np.linspace(0, 1, an) if an else e[:an]
    e[an:an + dn] = np.linspace(1, s, len(e[an:an + dn]))
    if rn and n > rn: e[-rn:] *= np.linspace(1, 0, rn)
    return e

def pulse(freq, n, duty=0.25):
    ph = (np.arange(n) * freq / SR) % 1
    return np.where(ph < duty, 1.0, -1.0) * 0.5

def tri(freq, n):
    ph = (np.arange(n) * freq / SR) % 1
    return (4 * np.abs(ph - 0.5) - 1)

def musicbox(freq, n):
    t = np.arange(n) / SR
    s = np.sin(2*np.pi*freq*t) + 0.3*np.sin(2*np.pi*2*freq*t) + 0.15*np.sin(2*np.pi*3.01*freq*t)
    return s * np.exp(-t * 3.5) * 0.6

def bell(freq, n):
    t = np.arange(n) / SR
    s = np.sin(2*np.pi*freq*t) + 0.5*np.sin(2*np.pi*2.76*freq*t) + 0.25*np.sin(2*np.pi*5.4*freq*t)
    return s * np.exp(-t * 6)

def jingle(n):
    rng = np.random.default_rng(1)
    noise = rng.standard_normal(n)
    noise = np.diff(noise, prepend=0)  # crude high-pass
    t = np.arange(n) / SR
    return noise * np.exp(-t * 30) * 0.25

def render(tracks, beats, bpm):
    spb = 60 / bpm
    total = int(beats * spb * SR)
    mix = np.zeros(total + SR)
    for notes, voice, vol in tracks:
        pos = 0.0
        for m, d in notes:
            start = int(pos * spb * SR)
            n = int(d * spb * SR)
            if m is not None:
                if voice == 'lead': s = pulse(f(m), n) * env(n, s=0.55, r=min(0.04, d*spb/3))
                elif voice == 'lead2': s = pulse(f(m), n, 0.125) * env(n, s=0.5, r=min(0.04, d*spb/3))
                elif voice == 'bass': s = tri(f(m), n) * env(n, s=0.8, r=0.03)
                elif voice == 'box': s = musicbox(f(m), int(n * 1.8))
                elif voice == 'bell': s = bell(f(m), int(SR * 1.2))
                elif voice == 'jingle': s = jingle(int(SR * 0.25))
                elif voice == 'wah':
                    tt = np.arange(n) / SR
                    vib = 1 + (0.02 * np.sin(2*np.pi*6*tt) if d >= 2 else 0)
                    ph = np.cumsum(f(m) * vib / SR) % 1
                    s = (np.where(ph < 0.4, 1.0, -1.0) * 0.5) * env(n, a=0.03, s=0.8, r=0.1)
                mix[start:start + len(s)] += s[: len(mix) - start] * vol
            pos += d
    return mix

def save(name, mix, loop):
    total = len(mix) - SR
    if loop:
        mix[:SR] += mix[total:total + SR]  # wrap tails around for a seamless loop
        mix = mix[:total]
    else:
        nz = np.nonzero(np.abs(mix) > 1e-4)[0]
        mix = mix[: nz[-1] + 1 if len(nz) else len(mix)]
    mix = mix / np.max(np.abs(mix)) * 0.8
    pcm = (mix * 32767).astype(np.int16).tobytes()
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-',
                    '-b:a', '128k', os.path.join(OUT, name)], input=pcm, check=True)

def oompah(roots, beats_per_bar=4, fifth=7):
    out = []
    for r in roots:
        if beats_per_bar == 4: out += [(r, 1), (r + fifth, 1), (r, 1), (r + fifth, 1)]
        else: out += [(r, 1), (r + 12, 1), (r + fifth + 12, 1)]
    return out

def jingles(bars, per_bar=8):
    return [(0, 4 / per_bar)] * (bars * per_bar)

# Jingle Bells (chorus), C major
E, F, G, C, D = 64, 65, 67, 60, 62
jb_a = [(E,1),(E,1),(E,2),(E,1),(E,1),(E,2),(E,1),(G,1),(C,1.5),(D,.5),(E,4)]
jb1 = jb_a + [(F,1),(F,1),(F,1.5),(F,.5),(F,1),(E,1),(E,1),(E,.5),(E,.5),(E,1),(D,1),(D,1),(E,1),(D,2),(G,2)]
jb2 = jb_a + [(F,1),(F,1),(F,1),(F,1),(F,1),(E,1),(E,1),(E,.5),(E,.5),(G,1),(G,1),(F,1),(D,1),(C,4)]
jb_mel = jb1 + jb2
jb_bass = oompah([36,36,36,36,41,36,38,43, 36,36,36,36,41,36,43,36])

def jingle_bells(name, bpm, loop):
    save(name, render([(jb_mel, 'lead', 0.5), ([(m + 12, d) for m, d in jb_mel], 'bell', 0.12),
                       (jb_bass, 'bass', 0.45), (jingles(16), 'jingle', 0.6)], 64, bpm), loop)

# Deck the Halls, music box, C major
B3, Fs, A, B, C5 = 59, 66, 69, 71, 72
dh_l1 = [(G,1.5),(F,.5),(E,1),(D,1),(C,1),(D,1),(E,1),(C,1),(D,.5),(E,.5),(F,.5),(D,.5),(E,1.5),(D,.5),(C,1),(B3,1),(C,2)]
dh_fa = [(D,1.5),(E,.5),(F,1),(D,1),(E,1.5),(F,.5),(G,1),(D,1),(E,.5),(Fs,.5),(G,1),(A,.5),(B,.5),(C5,1),(B,1),(A,1),(G,2)]
dh_l4 = [(G,1.5),(F,.5),(E,1),(D,1),(C,1),(D,1),(E,1),(C,1),(A,.5),(A,.5),(A,.5),(A,.5),(G,1.5),(F,.5),(E,1),(D,1),(C,2)]
dh_mel = dh_l1 + dh_l1 + dh_fa + dh_l4
dh_bass = [(r, 2) for r in [48,48, 48,43, 43,43, 48,48]*2 + [43,43, 48,43, 50,50, 43,43] + [48,48, 48,48, 53,53, 43,48]]
save('deck-the-halls.mp3', render([([(m + 12, d) for m, d in dh_mel], 'box', 0.5), (dh_bass, 'bass', 0.25)], 64, 132), True)

# We Wish You a Merry Christmas, 3/4, G major, played once
D4, G4, A4, Fs4, E4, B4, C5_ = 62, 67, 69, 66, 64, 71, 72
ww = [(None,2),(D4,1),
      (G4,1),(G4,.5),(A4,.5),(G4,.5),(Fs4,.5),(E4,1),(E4,1),(E4,1),
      (A4,1),(A4,.5),(B4,.5),(A4,.5),(G4,.5),(Fs4,1),(D4,1),(D4,1),
      (B4,1),(B4,.5),(C5_,.5),(B4,.5),(A4,.5),(G4,1),(E4,1),(D4,.5),(D4,.5),
      (E4,1),(A4,1),(Fs4,1),(G4,3)]
ww_bass = [(None,3)] + oompah([43,48,45,50,52,48], 3) + [(50,1),(50,1),(45,1),(43,3)]
save('we-wish-you.mp3', render([(ww, 'lead2', 0.5), ([(m and m + 12, d) for m, d in ww], 'bell', 0.15), (ww_bass, 'bass', 0.45)], 30, 120), False)

jingle_bells('jingle-bells.mp3', 150, True)
jingle_bells('jingle-bells-fast.mp3', 200, False)

# Sad trombone for everyone but the winner
save('sad-trombone.mp3', render([([(55,.75),(54,.75),(53,.75),(52,3)], 'wah', 0.6)], 6, 100), False)

# Sleigh-bell ding for coins
save('ding.mp3', render([([(88,.25),(95,.5)], 'bell', 0.5), ([(0,.5)], 'jingle', 0.5)], 1, 240), False)
