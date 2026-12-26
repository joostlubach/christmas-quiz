import { AVATAR_KEYS, HOST_KEYS, avatarName } from './avatars';
import { POINT_FACTORS } from './point-factors';
import { scoreForAnswer } from './room.util';
import { Candidate, Question, Room } from './types';

// Who can be picked in a top_five: every guest, joined or not, then whoever the
// host added. Answers are indexes into this, so whoever joins late has to come last.
export function topFiveCandidates(room: Room): Candidate[] {
  const extras = Object.values(room.players)
    .filter(({ avatar }) => !GUESTS.some((guest) => guest.avatar === avatar))
    .sort((a, b) => a.joinedAt - b.joinedAt || a.id.localeCompare(b.id));
  return [...GUESTS, ...extras.map(({ avatar, name }) => ({ avatar, name }))];
}

// Drops doubles and unknown candidates.
export function cleanTopFive(picks: number[], candidateCount: number): number[] {
  return [...new Set(picks)].filter((i) => i >= 0 && i < candidateCount).slice(0, TOP_SIZE);
}

// Everyone's top fives added up, per candidate: 5 for a first place down to 1 for a fifth.
export function tallyTopFive(room: Room, questionId: string): number[] {
  const totals = topFiveCandidates(room).map(() => 0);
  for (const player of Object.values(room.players)) {
    player.answers[questionId]?.selection?.forEach((candidate, place) => {
      totals[candidate] += TOP_SIZE - place;
    });
  }
  return totals;
}

// The group's own top five, best one first, as indexes into the candidates.
export function groupTopFive(room: Room, questionId: string): number[] {
  const candidates = topFiveCandidates(room);
  const totals = tallyTopFive(room, questionId);
  return candidates
    .map((_, i) => i)
    .filter((i) => totals[i] > 0)
    .sort((a, b) => totals[b] - totals[a] || candidates[a].name.localeCompare(candidates[b].name))
    .slice(0, TOP_SIZE);
}

// Share of credit (0-1) for a top five: per pick, 1 in the same place as the
// group has them, 0.5 elsewhere in the group's top five.
export function alignment(picks: number[], group: number[]): number {
  if (group.length === 0) return 0;
  const credit = picks.map((pick, place) => (group[place] === pick ? 1 : group.includes(pick) ? 0.5 : 0));
  return credit.reduce<number>((sum, share) => sum + share, 0) / group.length;
}

// Points depend on everyone's answers, so they're worked out whenever the room
// is shown rather than stored with the answer.
export function scoreTopFives(room: Room): void {
  for (const question of room.questions) if (question.type === 'top_five') scoreTopFive(room, question);
}

function scoreTopFive(room: Room, question: Question): void {
  const group = groupTopFive(room, question.id);
  for (const player of Object.values(room.players)) {
    const answer = player.answers[question.id];
    if (!answer) continue;
    const share = alignment(answer.selection ?? [], group);
    const points = scoreForAnswer(Math.round(question.points * share), question.timeLimitSec, answer.answeredAtMs);
    const pointsAwarded = Math.round(points * (POINT_FACTORS[player.avatar] ?? 1));
    player.score += pointsAwarded - answer.pointsAwarded;
    player.answers[question.id] = { ...answer, pointsAwarded, correct: share === 1 };
  }
}

// Leans towards the first few candidates, so that a runthrough has clear winners.
export function randomTopFive(candidateCount: number): number[] {
  const left = Array.from({ length: candidateCount }, (_, i) => i);
  const picks: number[] = [];
  while (picks.length < TOP_SIZE && left.length > 0) {
    picks.push(...left.splice(Math.floor(Math.random() ** 2 * left.length), 1));
  }
  return picks;
}

export const TOP_SIZE = 5;
const GUESTS: Candidate[] = [...HOST_KEYS, ...AVATAR_KEYS].map((avatar) => ({ avatar, name: avatarName(avatar) }));
