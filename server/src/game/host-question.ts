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
    } else if (question.type === 'open_answer') {
      hostQuestion = {
        id: question.id,
        type: 'open_answer',
        title: question.title,
        text: question.text,
        timeLimitSec: question.timeLimitSec,
        points: question.points,
        correctAnswer: question.correctAnswer,
        answerFrom: question.answerFrom,
        rivalAnswerFrom: question.rivalAnswerFrom,
        showAnswersOf: question.showAnswersOf,
      };
    } else if (question.type === 'multi_text') {
      hostQuestion = {
        id: question.id,
        type: 'multi_text',
        title: question.title,
        text: question.text,
        boxes: question.boxes,
        timeLimitSec: question.timeLimitSec,
        points: question.points,
        ...(revealed ? { correctAnswers: question.correctAnswers } : {}),
      };
    } else if (question.type === 'menu_order') {
      hostQuestion = {
        id: question.id,
        type: 'menu_order',
        title: question.title,
        text: question.text,
        menu: question.menu,
        timeLimitSec: question.timeLimitSec,
        points: question.points,
        ...(revealed ? { correctIndexes: question.correctIndexes } : {}),
      };
    } else if (question.type === 'podium_order') {
      hostQuestion = {
        id: question.id,
        type: 'podium_order',
        title: question.title,
        text: question.text,
        groups: sortedGroups(question.correctOrder),
        groupLabels: question.groupLabels,
        timeLimitSec: question.timeLimitSec,
        points: question.points,
        ...(revealed ? { correctOrder: question.correctOrder } : {}),
      };
    } else if (question.type === 'situation_sketch') {
      hostQuestion = {
        id: question.id,
        type: 'situation_sketch',
        title: question.title,
        text: question.text,
        mapUrl: question.mapUrl,
        aspectRatio: question.aspectRatio,
        zoom: question.zoom,
        pieces: question.pieces,
        timeLimitSec: question.timeLimitSec,
        points: question.points,
        ...(revealed ? { correctPlacements: question.correctPlacements } : {}),
      };
    } else if (question.type === 'ham_cut') {
      hostQuestion = {
        id: question.id,
        type: 'ham_cut',
        title: question.title,
        text: question.text,
        imageUrl: question.imageUrl,
        timeLimitSec: question.timeLimitSec,
        points: question.points,
      };
    } else if (question.type === 'trace_marks') {
      hostQuestion = {
        id: question.id,
        type: 'trace_marks',
        title: question.title,
        text: question.text,
        imageUrl: question.imageUrl,
        aspectRatio: question.aspectRatio,
        timeLimitSec: question.timeLimitSec,
        points: question.points,
        ...(revealed ? { revealImageUrl: question.revealImageUrl } : {}),
      };
    } else if (question.type === 'travel_map') {
      hostQuestion = {
        id: question.id,
        type: 'travel_map',
        title: question.title,
        text: question.text,
        mapUrl: question.mapUrl,
        aspectRatio: question.aspectRatio,
        landmarks: question.landmarks,
        stops: question.stops,
        people: sortedPeople(question.correctGroups),
        timeLimitSec: question.timeLimitSec,
        points: question.points,
        ...(revealed ? { correctGroups: question.correctGroups } : {}),
      };
    } else if (question.type === 'money_vase') {
      hostQuestion = {
        id: question.id,
        type: 'money_vase',
        title: question.title,
        text: question.text,
        denominations: question.denominations,
        timeLimitSec: question.timeLimitSec,
        points: question.points,
        ...(revealed ? { correctCents: question.correctCents } : {}),
      };
    } else if (question.type === 'map_pin') {
      hostQuestion = {
        id: question.id,
        type: 'map_pin',
        title: question.title,
        text: question.text,
        mapUrl: question.mapUrl,
        aspectRatio: question.aspectRatio,
        mapWidthKm: question.mapWidthKm,
        fullPointsKm: question.fullPointsKm,
        zeroPointsKm: question.zeroPointsKm,
        timeLimitSec: question.timeLimitSec,
        points: question.points,
        ...(revealed ? { answer: question.answer } : {}),
      };
    } else if (question.type === 'photo_floors') {
      hostQuestion = {
        id: question.id,
        type: 'photo_floors',
        title: question.title,
        text: question.text,
        floors: question.floors,
        photoUrls: question.photos.map((photo) => photo.imageUrl),
        photoTimeSec: question.photoTimeSec,
        timeLimitSec: question.timeLimitSec,
        points: question.points,
        ...(revealed ? { correctFloors: question.photos.map((photo) => photo.floor) } : {}),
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
    } else if (question.type === 'family_tree') {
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
    } else {
      hostQuestion = {
        id: question.id,
        type: 'drag_count',
        title: question.title,
        text: question.text,
        dragLabel: question.dragLabel,
        timeLimitSec: question.timeLimitSec,
        points: question.points,
        ...(revealed ? { correctCount: question.correctCount } : {}),
      };
    }
    // The short version: the long `text` is only for the intro, read out loud.
    hostQuestion.playerText = question.playerText;
  }
  return hostQuestion;
}

export function sortedPeople(groups: string[][]): string[] {
  return groups.flat().sort();
}

export function sortedGroups(groups: string[][]): string[][] {
  return groups.map((group) => [...group].sort());
}
