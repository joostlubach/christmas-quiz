import { babyNames, correctTies } from './family-tree';
import { priceOptions } from './price-map';
import { rankOptions } from './room.util';
import { HostQuestionView, Question } from './types';

// The question as the big screen gets it (and phones at its results): with
// the right answer only once revealed.
export function hostQuestionView(question: Question | null, revealed: boolean): HostQuestionView | null {
  let hostQuestion: HostQuestionView | null = null;
  if (question) {
    if (question.type === 'multiple_choice') {
      hostQuestion = {
        id: question.id,
        type: 'multiple_choice',
        title: question.title,
        text: question.text,
        options: question.options,
        imageUrl: question.imageUrl,
        timeLimitSec: question.timeLimitSec,
        points: question.points,
        ...(revealed ? { correctIndex: question.correctIndex } : {}),
      };
    } else if (question.type === 'price_map') {
      hostQuestion = {
        id: question.id,
        type: 'price_map',
        title: question.title,
        text: question.text,
        mapUrl: question.mapUrl,
        aspectRatio: question.aspectRatio,
        hotels: question.hotels.map(({ price: _, ...hotel }) => hotel),
        prices: priceOptions(question.hotels),
        timeLimitSec: question.timeLimitSec,
        points: question.points,
        ...(revealed ? { correctPrices: question.hotels.map((hotel) => hotel.price) } : {}),
      };
    } else if (question.type === 'rank_order') {
      hostQuestion = {
        id: question.id,
        type: 'rank_order',
        title: question.title,
        text: question.text,
        options: rankOptions(question.items),
        topLabel: question.topLabel,
        bottomLabel: question.bottomLabel,
        timeLimitSec: question.timeLimitSec,
        points: question.points,
        ...(revealed ? { items: question.items } : {}),
      };
    } else if (question.type === 'multi_select') {
      hostQuestion = {
        id: question.id,
        type: 'multi_select',
        title: question.title,
        text: question.text,
        options: question.options,
        perHit: question.perHit,
        allCorrectBonus: question.allCorrectBonus,
        look: question.look,
        timeLimitSec: question.timeLimitSec,
        points: question.points,
        ...(revealed ? { correctIndexes: question.correctIndexes, revealOrder: question.revealOrder } : {}),
      };
    } else if (question.type === 'number_guess') {
      hostQuestion = {
        id: question.id,
        type: 'number_guess',
        title: question.title,
        text: question.text,
        maxOff: question.maxOff,
        timeLimitSec: question.timeLimitSec,
        points: question.points,
        ...(revealed ? { correctNumber: question.correctNumber } : {}),
      };
    } else if (question.type === 'route_build') {
      hostQuestion = {
        id: question.id,
        type: 'route_build',
        title: question.title,
        text: question.text,
        steps: question.steps,
        timeLimitSec: question.timeLimitSec,
        points: question.points,
        ...(revealed ? { routes: question.routes } : {}),
      };
    } else if (question.type === 'top_five') {
      hostQuestion = {
        id: question.id,
        type: 'top_five',
        title: question.title,
        text: question.text,
        round: question.round,
        rounds: question.rounds,
        timeLimitSec: question.timeLimitSec,
        points: question.points,
      };
    } else if (question.type === 'stop_clock') {
      hostQuestion = {
        id: question.id,
        type: 'stop_clock',
        title: question.title,
        text: question.text,
        targetSec: question.targetSec,
        maxEarlySec: question.maxEarlySec,
        timeLimitSec: question.timeLimitSec,
        points: question.points,
      };
    } else if (question.type === 'pour') {
      hostQuestion = {
        id: question.id,
        type: 'pour',
        title: question.title,
        text: question.text,
        glassMl: question.glassMl,
        ingredients: question.ingredients.map(({ ml: _, ...ingredient }) => ingredient),
        timeLimitSec: question.timeLimitSec,
        points: question.points,
        ...(revealed ? { recipe: question.ingredients.map(({ ml }) => ml) } : {}),
      };
    } else if (question.type === 'swipe') {
      hostQuestion = {
        id: question.id,
        type: 'swipe',
        title: question.title,
        text: question.text,
        sides: question.sides,
        cards: question.cards.map(({ name }) => name),
        timeLimitSec: question.timeLimitSec,
        points: question.points,
        ...(revealed ? { correctSides: question.cards.map(({ side }) => side) } : {}),
      };
    } else if (question.type === 'taboo') {
      hostQuestion = {
        id: question.id,
        type: 'taboo',
        title: question.title,
        text: question.text,
        maxOff: question.maxOff,
        extraNo: question.extraNo,
        round: question.round,
        rounds: question.rounds,
        timeLimitSec: question.timeLimitSec,
        points: question.points,
      };
    } else {
      hostQuestion = {
        id: question.id,
        type: 'family_tree',
        title: question.title,
        text: question.text,
        families: question.families.map(({ kids: _, ...family }) => family),
        babies: babyNames(question.families),
        timeLimitSec: question.timeLimitSec,
        points: question.points,
        ...(revealed ? { correctTies: correctTies(question.families) } : {}),
      };
    }
    // The short version: the long `text` is only for the intro, read out loud.
    hostQuestion.playerText = question.playerText;
  }
  return hostQuestion;
}
