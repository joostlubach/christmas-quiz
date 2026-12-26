import { buildDeck } from './deck';
import { CATEGORIES } from './categories';
import { Question, SlideKind, Slide } from './types';

// Every slide in short, for the miniatures in the Go To box.
export function deckCards(questions: Question[]): DeckCard[] {
  return buildDeck(questions).map(({ kind, question: index, slide }) => {
    const question = questions[index];
    if (kind === 'act' || kind === 'act-end') {
      return { kind, question: index, title: CATEGORIES[question.category as keyof typeof CATEGORIES]?.title ?? '' };
    }
    return {
      kind,
      question: index,
      title: question.title,
      text: question.playerText ?? question.text,
      ...(slide ? { slide } : {}),
    };
  });
}

export interface DeckCard {
  kind: SlideKind;
  question: number;
  // The act's, or the question's.
  title: string;
  text?: string;
  slide?: Slide;
}
