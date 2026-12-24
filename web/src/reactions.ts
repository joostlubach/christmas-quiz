import { audio } from './audio';
import { ReactionKind, RoomStatus } from './types';
import { t } from './texts';

// `offered` limits when a reaction is there to pick; without it, that's always.
export const REACTIONS: {
  kind: ReactionKind;
  emoji: string;
  label: string;
  callout: string;
  offered?: (status: RoomStatus) => boolean;
}[] = [
  reaction('hohoho', '🎅', (status) => status !== 'reveal'),
  reaction('nonono', '🎅', (status) => status === 'reveal'),
  reaction('jingle', '🛷', (status) => status !== 'reveal'),
  reaction('cracker', '🧨', (status) => status === 'reveal'),
  reaction('bells', '🔔', (status) => status !== 'reveal'),
  reaction('rocket', '🚀', (status) => status === 'reveal'),
  reaction('organ', '⛪', (status) => status !== 'reveal'),
  reaction('snowball', '⛄', (status) => status === 'reveal'),
  reaction('merry', '🎄', (status) => status === 'ended'),
];

// The server ignores reactions on other screens too.
export function canReact(status: RoomStatus): boolean {
  return status === 'lobby' || status === 'reveal';
}

export function reactionInfo(kind: ReactionKind) {
  return REACTIONS.find((r) => r.kind === kind)!;
}

// Label and callout wording lives in texts.yaml under `reactions`.
function reaction(kind: ReactionKind, emoji: string, offered?: (status: RoomStatus) => boolean) {
  return { kind, emoji, label: t(`reactions.${kind}.label`), callout: t(`reactions.${kind}.callout`), offered };
}

// Several files are taken in turn, so the same one never plays twice in a row.
const SOUND_URLS: Record<ReactionKind, string[]> = {
  hohoho: ['/audio/hohoho-1.mp3', '/audio/hohoho-2.mp3', '/audio/hohoho-3.mp3'],
  nonono: ['/audio/nonono-1.mp3', '/audio/nonono-2.mp3'],
  jingle: ['/audio/sleigh-bells.mp3'],
  cracker: ['/audio/christmas-cracker.mp3'],
  bells: ['/audio/church-bell-1.mp3', '/audio/church-bell-2.mp3', '/audio/church-bell-3.mp3', '/audio/church-bell-4.mp3'],
  rocket: ['/audio/rocket.mp3'],
  snowball: ['/audio/snowball-1.mp3', '/audio/snowball-2.mp3', '/audio/snowball-3.mp3'],
  organ: ['/audio/organ-deck-the-halls.mp3', '/audio/organ-o-tannenbaum.mp3'],
  merry: ['/audio/merry-christmas.mp3'],
};

export function playReaction(kind: ReactionKind) {
  if (audio.isMuted()) return;
  const turn = turns.get(kind) ?? 0;
  turns.set(kind, turn + 1);

  const urls = SOUND_URLS[kind];
  const el = soundElement(urls[turn % urls.length]);
  // Still playing for an earlier reaction: overlap with a copy rather than cut it off.
  const player = el.paused || el.ended ? el : (el.cloneNode() as HTMLAudioElement);
  player.currentTime = 0;
  player.play().catch(() => {});
}

// Called when the big screen opens, so reactions sound the moment they come in.
export function preloadReactionSounds() {
  Object.values(SOUND_URLS).flat().forEach(soundElement);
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
