import { DeckEntry, Question, Slide } from './types';

// The whole game as slides, in order: each act's title, the photos around
// each question, each question and its results, and the standings at the
// end of each act. The last of them is the final result, which only the group
// photo and the credits come after.
export function buildDeck(questions: Question[]): DeckSlide[] {
  const deck: DeckSlide[] = [];
  questions.forEach((question, index) => {
    if (index === 0 || question.category !== questions[index - 1].category) deck.push({ kind: 'act', question: index });
    for (const slide of question.story ?? []) deck.push({ kind: 'image', question: index, slide });
    deck.push({ kind: 'question', question: index }, { kind: 'results', question: index });
    const last = index === questions.length - 1;
    const after = question.storyAfter ?? [];
    const closing = last ? after.filter((slide) => slide.groupPhoto) : [];
    for (const slide of after) if (!closing.includes(slide)) deck.push({ kind: 'image', question: index, slide });
    if (last || question.category !== questions[index + 1].category) {
      deck.push({ kind: 'leaderboard', question: index, final: last });
    }
    for (const slide of closing) deck.push({ kind: 'image', question: index, slide });
  });
  return deck;
}

export type DeckSlide = DeckEntry & { slide?: Slide };
