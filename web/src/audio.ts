// Put an mp3 in web/public/audio/ and fill in its path; `null` plays nothing.
const SOUND_FILES: Record<SoundKey, string | null> = {
  background: '/audio/driving-home.mp3', // lobby, loops
  quizMusic: '/audio/deck-the-halls-instrumental.mp3', // quietly during the questions, loops
  storyMusic: '/audio/silent-night.mp3', // quietly during the act titles and story photos, loops
  ending: '/audio/jingle-bells-instrumental.mp3', // final results and waiting for the group photo, loops
  credits: '/audio/all-i-want.mp3', // from the group photo on, once
  angels: '/audio/angel-choir.mp3', // when Fairy Halsema appears
  fairySpeech: '/audio/fairy-speech.mp3', // what she says, from the tail end of the angels
  fairySpell: '/audio/fairy-spell.mp3', // "Simsalabim!", on Space
  fairyDream: '/audio/fairy-dream.mp3', // the end of it all again, as Joey hears it in the hammock
};

export type SoundKey =
  | 'background'
  | 'quizMusic'
  | 'storyMusic'
  | 'ending'
  | 'credits'
  | 'angels'
  | 'fairySpeech'
  | 'fairySpell'
  | 'fairyDream';

const elements = new Map<SoundKey, HTMLAudioElement>();
let muted = localStorage.getItem('xmas_muted') === 'true';
// Music that should be playing right now, so unmuting can pick it back up.
const playing = new Set<SoundKey>();

// Browsers block music on a freshly loaded page until the first click or key press.
for (const type of ['pointerup', 'keydown']) {
  window.addEventListener(type, () => {
    if (!muted) playing.forEach((key) => getElement(key).paused && getElement(key).play().catch(() => {}));
  });
}

function getElement(key: SoundKey): HTMLAudioElement {
  let el = elements.get(key);
  if (!el) {
    el = new Audio(SOUND_FILES[key] ?? undefined);
    elements.set(key, el);
    // So that unmuting or a key press doesn't start it again.
    el.addEventListener('ended', () => playing.delete(key));
  }
  return el;
}

export const audio = {
  play(key: SoundKey, volume = 1, fadeInMs = 0) {
    if (muted) return;
    const el = getElement(key);
    cancelFade(key);
    el.loop = false;
    el.volume = fadeInMs ? 0 : volume;
    el.currentTime = 0;
    if (fadeInMs) fade(key, volume, undefined, fadeInMs);
    el.play().catch(() => {
      // Autoplay can be blocked, or the file may be missing — fail silently.
    });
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

  // Fades in looping music, or keeps it going if it already is. With a
  // `startVolume`, it comes in at that and slowly settles to `volume`.
  loop(key: SoundKey, volume: number, startVolume = volume, fadeInMs = FADE_MS) {
    startMusic(key, true);
    fade(key, startVolume, () => fade(key, volume, undefined, SETTLE_MS), fadeInMs);
  },

  // Like loop(), but silent once the music is over.
  playOnce(key: SoundKey, volume: number) {
    startMusic(key, false);
    fade(key, volume);
  },

  // Fades music out; together with loop() or play() that makes a crossfade.
  stop(key: SoundKey, fadeOutMs = FADE_MS) {
    playing.delete(key);
    const el = elements.get(key);
    if (!el) return;
    fade(key, 0, () => {
      el.pause();
      // Music that comes back later should start over, not resume.
      el.currentTime = 0;
    }, fadeOutMs);
  },

  // Calls back when the music plays past that point. Returns a cancel function.
  onReach(key: SoundKey, seconds: number, callback: () => void) {
    const el = getElement(key);
    let last = el.currentTime;
    const timer = window.setInterval(() => {
      const now = el.currentTime;
      if (last < seconds && now >= seconds) callback();
      last = now;
    }, REACH_CHECK_MS);
    return () => window.clearInterval(timer);
  },

  // Calls back once, when the sound has played to its end. Returns a cancel function.
  onEnd(key: SoundKey, callback: () => void) {
    const el = getElement(key);
    el.addEventListener('ended', callback, { once: true });
    return () => el.removeEventListener('ended', callback);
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
      playing.forEach((key) => getElement(key).play().catch(() => {}));
    }
  },

  toggleMuted() {
    audio.setMuted(!muted);
    return muted;
  },
};

function startMusic(key: SoundKey, loop: boolean) {
  playing.add(key);
  const el = getElement(key);
  el.loop = loop;
  if (el.paused) el.volume = 0;
  if (!muted) el.play().catch(() => {});
}

const REACH_CHECK_MS = 40;
const FADE_MS = 500;
// From a loop's start volume to its own.
const SETTLE_MS = 4_000;
const FADE_STEP_MS = 40;
const fades = new Map<SoundKey, { to: number; timer: number }>();

function fade(key: SoundKey, to: number, onDone?: () => void, durationMs = FADE_MS) {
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
    const progress = Math.min(1, (performance.now() - start) / durationMs);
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
