import { AVATAR_KEYS, avatarName } from './avatars';
import { isCorrectOption, newToken, rankOptions, scoreForAnswer, scoreRank } from './room.util';
import { AnswerEntry } from '../storage/room-parts';
import { countCorrectPrices, priceOptions } from './price-map';
import { correctPlacement, countRightPlacements, flattenPlacement } from './family-tree';
import { scoreNumberGuess } from './number-guess';
import { scoreRoute } from './route-build';
import { randomTopFive, topFiveCandidates } from './top-five';
import { scoreStopClock } from './stop-clock';
import { scorePour } from './pour';
import { countRightSwipes } from './swipe';
import { Player, PlayerAnswer, Question, Room } from './types';

// Plays a random guest who hasn't joined yet. Null when everyone has.
export function newNpc(room: Room): Player | null {
  const taken = new Set(Object.values(room.players).map((p) => p.avatar));
  const free = AVATAR_KEYS.filter((key) => !taken.has(key));
  if (free.length === 0) return null;
  const avatar = free[Math.floor(Math.random() * free.length)];
  return {
    id: newToken(),
    token: newToken(),
    name: avatarName(avatar),
    avatar,
    score: 0,
    joinedAt: Date.now(),
    answers: {},
    npc: true,
  };
}

// Draws every NPC's answer to `question` up front. Most land within a moment
// of each other, to rehearse a room full of people answering at once.
export function planNpcAnswers(room: Room, question: Question): Record<string, PlayerAnswer> {
  const limitMs = question.timeLimitSec * 1000;
  const burstAtMs = (0.25 + Math.random() * 0.5) * limitMs;
  const plan: Record<string, PlayerAnswer> = {};
  for (const player of Object.values(room.players)) {
    if (!player.npc) continue;
    const answeredAtMs =
      Math.random() < NPC_BURST_CHANCE
        ? burstAtMs + (Math.random() - 0.5) * NPC_BURST_SPREAD_MS
        : (0.1 + Math.random() * 0.85) * limitMs;
    const at = Math.round(Math.max(500, Math.min(limitMs - 500, answeredAtMs)));
    plan[player.id] = question.type === 'top_five' ? randomTopFiveAnswer(room, at) : question.type === 'taboo' ? randomTabooAnswer(room, at) : randomAnswer(question, at);
  }
  return plan;
}

// Hands in the planned NPC answers due by `elapsedMs` -- all of them by default.
// Returns those answers, to be saved.
export function answerForNpcs(room: Room, question: Question, elapsedMs = Infinity): AnswerEntry[] {
  const entries: AnswerEntry[] = [];
  for (const [playerId, answer] of Object.entries(room.npcAnswers ?? {})) {
    const player = room.players[playerId];
    if (!player || player.answers[question.id] || answer.answeredAtMs > elapsedMs) continue;
    player.answers[question.id] = answer;
    player.score += answer.pointsAwarded;
    entries.push({ playerId: player.id, questionId: question.id, answer });
  }
  return entries;
}

function randomTopFiveAnswer(room: Room, answeredAtMs: number): PlayerAnswer {
  const selection = randomTopFive(topFiveCandidates(room).length);
  return { answeredAtMs, value: selection.length, correct: false, pointsAwarded: 0, selection };
}

function randomTabooAnswer(room: Room, answeredAtMs: number): PlayerAnswer {
  const guess = Math.floor(Math.random() * (Object.keys(room.players).length + 1));
  return { answeredAtMs, value: guess, correct: false, pointsAwarded: 0, selection: [Math.random() < 0.4 ? 1 : 0, guess] };
}

// Roughly plausible, so the reveal screens look sensible too.
function randomAnswer(question: Question, answeredAtMs: number): PlayerAnswer {
  const withShare = (share: number, value: number, correct: boolean): PlayerAnswer => ({
    answeredAtMs,
    value,
    correct,
    pointsAwarded:
      share > 0 ? scoreForAnswer(Math.round(question.points * share), question.timeLimitSec, answeredAtMs) : 0,
  });

  if (question.type === 'multiple_choice') {
    const right = [question.correctIndex].flat()[0];
    const option = Math.random() < NPC_RIGHT_CHANCE ? right : Math.floor(Math.random() * question.options.length);
    const correct = isCorrectOption(question.correctIndex, option);
    return withShare(correct ? 1 : 0, option, correct);
  }
  if (question.type === 'price_map') {
    const options = priceOptions(question.hotels);
    const picks = question.hotels.map((hotel) => options.indexOf(hotel.price));
    for (let i = 0; i < picks.length - 1; i++) {
      if (Math.random() > NPC_RIGHT_CHANCE) [picks[i], picks[i + 1]] = [picks[i + 1], picks[i]];
    }
    const count = countCorrectPrices(picks, question.hotels);
    return { ...withShare(count / picks.length, count, count === picks.length), selection: picks };
  }
  if (question.type === 'rank_order') {
    // The right order, with a few neighbours swapped.
    const options = rankOptions(question.items);
    const order = question.items.map((item) => options.indexOf(item.label));
    for (let i = 0; i < order.length - 1; i++) {
      if (Math.random() > NPC_RIGHT_CHANCE) [order[i], order[i + 1]] = [order[i + 1], order[i]];
    }
    const { share, exact } = scoreRank(order, question.items);
    return { ...withShare(share, exact, exact === order.length), selection: order };
  }
  if (question.type === 'number_guess') {
    const guess = Math.max(0, question.correctNumber + Math.round((Math.random() - 0.5) * 3 * question.maxOff));
    const share = scoreNumberGuess(guess, question.correctNumber, question.maxOff);
    return withShare(share, guess, share === 1);
  }
  if (question.type === 'route_build') {
    // A right route, with a step now and then mixed up.
    const route = question.routes[Math.floor(Math.random() * question.routes.length)].map((step) =>
      Math.random() < NPC_RIGHT_CHANCE + 0.3 ? step : Math.floor(Math.random() * question.steps.length),
    );
    const { share, exact } = scoreRoute(route, question.routes);
    return { ...withShare(share, exact, share === 1), selection: route };
  }
  if (question.type === 'family_tree') {
    const right = correctPlacement(question.families);
    const mothers = [...right.mothers];
    if (Math.random() > NPC_RIGHT_CHANCE) mothers.reverse();
    const babies = right.babies.map((family) =>
      Math.random() < NPC_RIGHT_CHANCE ? family : Math.floor(Math.random() * question.families.length),
    );
    const cords = babies.map((family, b) => {
      if (mothers[right.cords[b]] === family && Math.random() < NPC_RIGHT_CHANCE) return right.cords[b];
      return Math.random() < 0.5 ? mothers.indexOf(family) : mothers.lastIndexOf(family);
    });
    const selection = flattenPlacement({ babies, cords, mothers });
    const count = countRightPlacements(selection, question.families);
    return { ...withShare(count / selection.length, count, count === selection.length), selection };
  }
  if (question.type === 'stop_clock') {
    const value = Math.round((question.targetSec + (Math.random() - 0.6) * question.maxEarlySec) * 1000);
    const { share, correct } = scoreStopClock(value, question);
    return { answeredAtMs, value, correct, pointsAwarded: Math.round(question.points * share) };
  }
  if (question.type === 'pour') {
    const selection = question.ingredients.map(({ ml }) => Math.round(ml * (0.5 + Math.random())));
    const { share, correct } = scorePour(selection, question.ingredients);
    return { ...withShare(share, Math.round(share * 100), correct), selection };
  }
  if (question.type === 'swipe') {
    const selection = question.cards.map(({ side }) => (Math.random() < NPC_RIGHT_CHANCE ? side : 1 - side));
    const count = countRightSwipes(selection, question.cards);
    return { ...withShare(count / selection.length, count, count === selection.length), selection };
  }
  const share = Math.random() < NPC_RIGHT_CHANCE ? 0.4 + Math.random() * 0.6 : Math.random() * 0.3;
  // Only multi_select gets here, and its reveal doesn't show the value.
  return withShare(share, Math.round(share * 100), share > 0.9);
}

const NPC_RIGHT_CHANCE = 0.55;
const NPC_BURST_CHANCE = 0.85;
const NPC_BURST_SPREAD_MS = 600;
