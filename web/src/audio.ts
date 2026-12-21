// Music is off for now: put an mp3 in web/public/audio/ and fill in its path
// to turn a piece back on. `null` plays nothing.
const SOUND_FILES: Record<'background' | 'quizMusic' | 'standings' | 'fidatidime' | 'finalLap' | 'died' | 'coin', string | null> = {
  background: null, // lobby, loops
  quizMusic: null, // quietly during the quiz, loops
  standings: null, // final results, once
  fidatidime: '/audio/fidatidime.mp3',
  finalLap: null, // when the last three questions start
  died: '/audio/sad-trombone.mp3',
  coin: '/audio/ding.mp3',
};

export type SoundKey = keyof typeof SOUND_FILES;

const elements = new Map<SoundKey, HTMLAudioElement>();
const buffers = new Map<SoundKey, Promise<AudioBuffer>>();
let context: AudioContext | null = null;
let muted = localStorage.getItem('xmas_muted') === 'true';
// Music that should be playing right now, so unmuting can pick it back up.
const loops = new Set<SoundKey>();

function getElement(key: SoundKey): HTMLAudioElement {
  let el = elements.get(key);
  if (!el) {
    el = new Audio(SOUND_FILES[key] ?? undefined);
    elements.set(key, el);
  }
  return el;
}

export const audio = {
  play(key: SoundKey) {
    if (muted) return;
    const el = getElement(key);
    el.loop = false;
    el.currentTime = 0;
    el.play().catch(() => {
      // Autoplay can be blocked, or the file may be missing — fail silently.
    });
  },

  // Fires a fresh, independent instance so rapid repeats (e.g. dragging many
  // tokens in quick succession) overlap instead of cutting each other off.
  // Goes through Web Audio: mobile browsers often refuse fresh <audio> elements.
  playOverlapping(key: SoundKey) {
    if (muted) return;
    try {
      const ctx = audioContext();
      loadBuffer(key)
        .then((buffer) => {
          const source = ctx.createBufferSource();
          source.buffer = buffer;
          source.connect(ctx.destination);
          source.start();
        })
        .catch(() => {});
    } catch {
      // No Web Audio -- stay silent.
    }
  },

  // Starts downloading sounds that go through play() or loop(), so they start
  // right away when their moment comes.
  preloadMusic(...keys: SoundKey[]) {
    for (const key of keys) {
      const el = getElement(key);
      el.preload = 'auto';
      el.load();
    }
  },

  // Fetches and decodes a sound for playOverlapping ahead of time, so its first play isn't late.
  preload(key: SoundKey) {
    try {
      loadBuffer(key).catch(() => {});
    } catch {
      // No Web Audio.
    }
  },

  // Starts looping music, or keeps it going if it already is.
  loop(key: SoundKey, volume: number) {
    loops.add(key);
    const el = getElement(key);
    el.loop = true;
    el.volume = volume;
    if (!muted) el.play().catch(() => {});
  },

  stop(key: SoundKey) {
    loops.delete(key);
    const el = elements.get(key);
    if (!el) return;
    el.pause();
    // Music that comes back later should start over, not resume.
    el.currentTime = 0;
  },

  isMuted() {
    return muted;
  },

  setMuted(value: boolean) {
    muted = value;
    localStorage.setItem('xmas_muted', String(value));
    if (value) {
      elements.forEach((el) => el.pause());
    } else {
      loops.forEach((key) => getElement(key).play().catch(() => {}));
    }
  },

  toggleMuted() {
    audio.setMuted(!muted);
    return muted;
  },
};

// Shared Web Audio context. Resuming only works during a user gesture, so
// callers from gesture handlers unlock it for everyone.
export function audioContext(): AudioContext {
  if (!context) {
    // iOS plays Web Audio like a ringtone, silenced by the mute switch, unless
    // the page says it's media. <audio> elements play either way.
    const session = (navigator as { audioSession?: { type: string } }).audioSession;
    if (session) session.type = 'playback';
    context = new AudioContext();
  }
  // Not just 'suspended': iOS also has 'interrupted' (a call, Siri, locking the phone).
  if (context.state !== 'running') context.resume().catch(() => {});
  return context;
}

function loadBuffer(key: SoundKey): Promise<AudioBuffer> {
  let buffer = buffers.get(key);
  if (!buffer) {
    const ctx = audioContext();
    const url = SOUND_FILES[key];
    if (!url) return Promise.reject(new Error('No sound'));
    buffer = fetch(url)
      .then((response) => response.arrayBuffer())
      .then((data) => ctx.decodeAudioData(data));
    buffer.catch(() => buffers.delete(key));
    buffers.set(key, buffer);
  }
  return buffer;
}
