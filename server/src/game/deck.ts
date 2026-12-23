import { DeckEntry, Question, Slide } from './types';

// The whole game as slides, in order: each act's title, the photos around
// each question, each question and its results, and the standings at the
// end of each act (the last of them is the final result).
export function buildDeck(questions: Question[]): DeckSlide[] {
  const deck: DeckSlide[] = [];
  questions.forEach((question, index) => {
    if (index === 0 || question.category !== questions[index - 1].category) deck.push({ kind: 'act', question: index });
    for (const slide of question.story ?? []) deck.push({ kind: 'image', question: index, slide });
    deck.push({ kind: 'question', question: index }, { kind: 'results', question: index });
    for (const slide of question.storyAfter ?? []) deck.push({ kind: 'image', question: index, slide });
    const last = index === questions.length - 1;
    if (last || question.category !== questions[index + 1].category) {
      deck.push({ kind: 'leaderboard', question: index, final: last });
    }
  });
  return deck;
}

export type DeckSlide = DeckEntry & { slide?: Slide };
