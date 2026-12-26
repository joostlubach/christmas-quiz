import { DeckEntry, Question, Slide } from './types';

// The whole game as slides, in order: each act's title, the photos around
// each question, each question, the end of each act but the last (when dinner
// goes on), and the final standings,
// which only the group photo and the credits come after.
export function buildDeck(questions: Question[]): DeckSlide[] {
  const deck: DeckSlide[] = [];
  questions.forEach((question, index) => {
    if (index === 0 || question.category !== questions[index - 1].category) deck.push({ kind: 'act', question: index });
    for (const slide of question.story ?? []) deck.push({ kind: 'image', question: index, slide });
    deck.push({ kind: 'question', question: index });
    const last = index === questions.length - 1;
    const after = question.storyAfter ?? [];
    const closing = last ? after.filter((slide) => slide.groupPhoto) : [];
    for (const slide of after) if (!closing.includes(slide)) deck.push({ kind: 'image', question: index, slide });
    if (!last && question.category !== questions[index + 1].category) deck.push({ kind: 'act-end', question: index });
    if (last) deck.push({ kind: 'final', question: index });
    for (const slide of closing) deck.push({ kind: 'image', question: index, slide });
  });
  return deck;
}

export type DeckSlide = DeckEntry & { slide?: Slide };
