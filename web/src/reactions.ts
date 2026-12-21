import { audio } from './audio';
import { ReactionKind } from './types';
import { t } from './texts';

export type ReactionPhase = 'lobby' | 'game' | 'final';

// `phases` limits where a reaction is offered; without it, it's always there.
export const REACTIONS: {
  kind: ReactionKind;
  emoji: string;
  label: string;
  callout: string;
  phases?: ReactionPhase[];
}[] = [
  reaction('sleigh', '🛷', ['lobby']),
  reaction('hohoho', '🎅'),
  reaction('jingle', '🔔', ['lobby']),
  reaction('snow', '❄️', ['game', 'final']),
  reaction('humbug', '😤', ['game', 'final']),
  reaction('elf', '🧝'),
  reaction('merry', '🎄', ['final']),
];

export function reactionInfo(kind: ReactionKind) {
  return REACTIONS.find((r) => r.kind === kind)!;
}

// Label and callout wording lives in texts.yaml under `reactions`.
function reaction(kind: ReactionKind, emoji: string, phases?: ReactionPhase[]) {
  return { kind, emoji, label: t(`reactions.${kind}.label`), callout: t(`reactions.${kind}.callout`), phases };
}

// Each reaction is spoken by the big screen's voice, unless it has sound files
// here: drop an mp3 in web/public/audio/ and list it to use that instead.
// Several files are taken in turn, so the same one never plays twice in a row.
const SOUND_URLS: Partial<Record<ReactionKind, string[]>> = {};

// What the voice says, and how: pitch 0-2 (1 is normal), rate 0.1-10 (1 is normal).
const VOICES: Record<ReactionKind, { say: string[]; pitch: number; rate: number }> = {
  hohoho: { say: ['Ho ho ho!', 'Ho! Ho! Ho! Merry Christmas!'], pitch: 0.1, rate: 0.7 },
  sleigh: { say: ['On Dasher! On Dancer! Let\'s go!'], pitch: 1, rate: 1.2 },
  jingle: { say: ['Jingle bells, jingle bells, jingle all the way!'], pitch: 1.4, rate: 1.1 },
  snow: { say: ['Let it snow! Let it snow! Let it snow!'], pitch: 1.2, rate: 1 },
  humbug: { say: ['Bah! Humbug!', 'Oh, humbug!'], pitch: 0.4, rate: 0.8 },
  elf: { say: ['Hee hee hee!', 'Tinkle tinkle, toys toys toys!'], pitch: 2, rate: 1.6 },
  merry: { say: ['Merry Christmas, everyone!'], pitch: 1, rate: 1 },
};

export function playReaction(kind: ReactionKind) {
  if (audio.isMuted()) return;
  const turn = turns.get(kind) ?? 0;
  turns.set(kind, turn + 1);

  const urls = SOUND_URLS[kind];
  if (urls?.length) {
    const el = soundElement(urls[turn % urls.length]);
    // Still playing for an earlier reaction: overlap with a copy rather than cut it off.
    const player = el.paused || el.ended ? el : (el.cloneNode() as HTMLAudioElement);
    player.currentTime = 0;
    player.play().catch(() => {});
    return;
  }

  if (!('speechSynthesis' in window)) return;
  const voice = VOICES[kind];
  const utterance = new SpeechSynthesisUtterance(voice.say[turn % voice.say.length]);
  utterance.pitch = voice.pitch;
  utterance.rate = voice.rate;
  utterance.lang = 'en-US';
  window.speechSynthesis.speak(utterance);
}

// Called when the big screen opens, so reactions sound the moment they come in.
export function preloadReactionSounds() {
  Object.values(SOUND_URLS).flat().forEach(soundElement);
  // Some browsers load their voices lazily.
  if ('speechSynthesis' in window) window.speechSynthesis.getVoices();
}

const turns = new Map<ReactionKind, number>();
const elements = new Map<string, HTMLAudioElement>();

function soundElement(url: string): HTMLAudioElement {
  let el = elements.get(url);
  if (!el) {
    el = new Audio(url);
    el.preload = 'auto';
    elements.set(url, el);
  }
  return el;
}
