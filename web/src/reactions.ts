import { audio } from './audio';
import { GameMode } from './gameMode';
import { ReactionKind } from './types';
import { t } from './texts';

// `modes` limits where a reaction is offered; without it, it's always there.
export const REACTIONS: {
  kind: ReactionKind;
  emoji: string;
  label: string;
  callout: string;
  modes?: GameMode[];
}[] = [
  reaction('hohoho', '🎅'),
  reaction('jingle', '🛷'),
  reaction('bells', '🔔'),
  reaction('organ', '⛪'),
  reaction('merry', '🎄', ['final']),
];

export function reactionInfo(kind: ReactionKind) {
  return REACTIONS.find((r) => r.kind === kind)!;
}

// Label and callout wording lives in texts.yaml under `reactions`.
function reaction(kind: ReactionKind, emoji: string, modes?: GameMode[]) {
  return { kind, emoji, label: t(`reactions.${kind}.label`), callout: t(`reactions.${kind}.callout`), modes };
}

// Several files are taken in turn, so the same one never plays twice in a row.
const SOUND_URLS: Record<ReactionKind, string[]> = {
  hohoho: ['/audio/hohoho-1.mp3', '/audio/hohoho-2.mp3', '/audio/hohoho-3.mp3'],
  jingle: ['/audio/sleigh-bells.mp3'],
  bells: ['/audio/church-bell-1.mp3', '/audio/church-bell-2.mp3', '/audio/church-bell-3.mp3', '/audio/church-bell-4.mp3'],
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
