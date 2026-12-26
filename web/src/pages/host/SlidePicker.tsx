import { useEffect, useRef } from 'react';
import { t } from '../../texts';
import { DeckCard } from '../../types';
import { SlideMini } from './SlideMini';
import './SlidePicker.css';

// A button per slide, act by act, with what comes after the last act apart.
export function SlidePicker({
  cards,
  current,
  target,
  onPick,
}: {
  cards: DeckCard[];
  // Where the game is.
  current: number;
  // The number typed so far.
  target: number | null;
  onPick: (index: number) => void;
}) {
  const shown = useRef<HTMLButtonElement>(null);
  const focus = target ?? current;

  // In braces, as Chrome's scrollIntoView returns a promise, which isn't a cleanup.
  useEffect(() => {
    shown.current?.scrollIntoView({ block: 'center' });
  }, [focus, cards]);

  return (
    <div className="slide-picker">
      {sections(cards).map(({ title, start, cards }) => (
        <section key={start}>
          <h2>{title}</h2>
          <div className="slide-picker-grid">
            {cards.map((card, i) => {
              const index = start + i;
              return (
                <button
                  key={index}
                  ref={index === focus ? shown : undefined}
                  type="button"
                  className={`slide-mini ${card.kind} ${index === current ? 'current' : ''} ${index === target ? 'target' : ''}`}
                  onClick={() => onPick(index)}
                >
                  <SlideMini card={card} />
                  <span className="slide-mini-number">{index + 1}</span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

function sections(cards: DeckCard[]): Section[] {
  const result: Section[] = [];
  cards.forEach((card, index) => {
    if (card.kind === 'act') result.push({ title: card.title, start: index, cards: [] });
    else if (card.kind === 'final') result.push({ title: t('host.jump.ending'), start: index, cards: [] });
    result[result.length - 1].cards.push(card);
  });
  return result;
}

interface Section {
  title: string;
  start: number;
  cards: DeckCard[];
}
