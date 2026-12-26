import { POINT_FACTORS } from './point-factors';
import { scoreNumberGuess } from './number-guess';
import { scoreForAnswer } from './room.util';
import { PlayerAnswer, Room, TabooQuestion } from './types';

// Points depend on how many said yes, so like a top five's they're worked out
// whenever the room is shown. Not while it's being answered: the points on the
// first phones would give the count away.
export function scoreTaboos(room: Room): void {
  room.questions.forEach((question, i) => {
    if (question.type !== 'taboo') return;
    if (i === room.currentQuestionIndex && room.status === 'question' && room.questionStartedAt !== null) return;
    scoreTaboo(room, question);
  });
}

function scoreTaboo(room: Room, question: TabooQuestion): void {
  const [yes] = tallyTaboo(room, question.id);
  for (const player of Object.values(room.players)) {
    const answer = player.answers[question.id];
    if (!answer) continue;
    const share = answer.value === NO_GUESS ? 0 : scoreNumberGuess(answer.value, yes, question.maxOff);
    const points = scoreForAnswer(Math.round(question.points * share), question.timeLimitSec, answer.answeredAtMs);
    const pointsAwarded = Math.round(points * (POINT_FACTORS[player.avatar] ?? 1));
    player.score += pointsAwarded - answer.pointsAwarded;
    player.answers[question.id] = { ...answer, pointsAwarded, correct: share === 1 };
  }
}

// How many said yes, and how many said no.
export function tallyTaboo(room: Room, questionId: string): [number, number] {
  const confessions = Object.values(room.players).flatMap((p) => p.answers[questionId]?.selection?.[0] ?? []);
  const yes = confessions.filter((c) => c === 1).length;
  return [yes, confessions.length - yes];
}

// The answer without what they confessed to, which is never shown to anyone.
export function withoutConfession({ selection: _, ...answer }: PlayerAnswer): PlayerAnswer {
  return answer;
}

// Confessed, but ran out of time to guess.
export const NO_GUESS = -1;
