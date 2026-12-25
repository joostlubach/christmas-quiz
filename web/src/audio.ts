// Put an mp3 in web/public/audio/ and fill in its path; `null` plays nothing.
const SOUND_FILES: Record<'background' | 'quizMusic' | 'storyMusic' | 'standings' | 'fidatidime' | 'finalLap' | 'died' | 'coin' | 'angels', string | null> = {
  background: '/audio/driving-home.mp3', // lobby, loops
  quizMusic: '/audio/jingle-bells-instrumental.mp3', // quietly during the quiz, loops
  storyMusic: '/audio/silent-night.mp3', // quietly during the act titles and story photos, loops
  standings: '/audio/we-wish-you.mp3', // final results, once
  fidatidime: '/audio/fidatidime.mp3',
  finalLap: '/audio/sleigh-bells.mp3', // when the last three questions start
  died: '/audio/womp-womp-loud.mp3',
  coin: '/audio/ding.mp3',
  angels: '/audio/angel-choir.mp3', // when Fairy Halsema appears
};

export type SoundKey = keyof typeof SOUND_FILES;

const elements = new Map<SoundKey, HTMLAudioElement>();
const buffers = new Map<SoundKey, Promise<AudioBuffer>>();
let context: AudioContext | null = null;
let muted = localStorage.getItem('xmas_muted') === 'true';
// Music that should be playing right now, so unmuting can pick it back up.
const loops = new Set<SoundKey>();

// Browsers block music on a freshly loaded page until the first click or key press.
for (const type of ['pointerup', 'keydown']) {
  window.addEventListener(type, () => {
    if (!muted) loops.forEach((key) => getElement(key).paused && getElement(key).play().catch(() => {}));
  });
}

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
    cancelFade(key);
    el.loop = false;
    el.volume = 1;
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
      // Loading again would cut off music that's playing.
      if (elements.has(key)) continue;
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

  // Fades in looping music, or keeps it going if it already is.
  loop(key: SoundKey, volume: number) {
    loops.add(key);
    const el = getElement(key);
    el.loop = true;
    if (el.paused) el.volume = 0;
    if (!muted) el.play().catch(() => {});
    fade(key, volume);
  },

  // Fades music out; together with loop() or play() that makes a crossfade.
  stop(key: SoundKey) {
    loops.delete(key);
    const el = elements.get(key);
    if (!el) return;
    fade(key, 0, () => {
      el.pause();
      // Music that comes back later should start over, not resume.
      el.currentTime = 0;
    });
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

const FADE_MS = 2000;
const FADE_STEP_MS = 40;
const fades = new Map<SoundKey, { to: number; timer: number }>();

function fade(key: SoundKey, to: number, onDone?: () => void) {
  if (fades.get(key)?.to === to) return;
  cancelFade(key);
  const el = getElement(key);
  const from = el.volume;
  if (from === to || (to === 0 && el.paused)) {
    onDone?.();
    return;
  }
  const start = performance.now();
  const timer = window.setInterval(() => {
    const progress = Math.min(1, (performance.now() - start) / FADE_MS);
    const angle = (progress * Math.PI) / 2;
    // Equal-power curves, so the music doesn't dip halfway a crossfade.
    const eased = to > from ? Math.sin(angle) : 1 - Math.cos(angle);
    el.volume = Math.min(1, Math.max(0, from + (to - from) * eased));
    if (progress < 1) return;
    cancelFade(key);
    el.volume = to;
    onDone?.();
  }, FADE_STEP_MS);
  fades.set(key, { to, timer });
}

function cancelFade(key: SoundKey) {
  window.clearInterval(fades.get(key)?.timer);
  fades.delete(key);
}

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
