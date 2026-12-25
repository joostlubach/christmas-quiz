import { Candidate, Room } from './types';

// Who can be picked in a top_five: the host, then everyone in the room.
// Answers are indexes into this, so whoever joins late has to come last.
export function topFiveCandidates(room: Room): Candidate[] {
  const players = Object.values(room.players).sort((a, b) => a.joinedAt - b.joinedAt || a.id.localeCompare(b.id));
  return [HOST, ...players.map(({ avatar, name }) => ({ avatar, name }))];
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
// Doesn't join as a player, but is one of the parents.
const HOST: Candidate = { avatar: 'joost', name: 'Joost' };
