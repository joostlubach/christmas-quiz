import { TallyList } from '../../components/TallyList';
import './SwipeReveal.css';

// The cards under the side they belong to, with how many got each one right.
export function SwipeReveal({
  cards,
  sides,
  correctSides,
  counts,
}: {
  cards: string[];
  sides: [string, string];
  correctSides: number[];
  counts: number[];
}) {
  const maxCount = Math.max(1, ...counts);
  return (
    <div className="tally-columns">
      {sides.map((side, s) => {
        const mine = cards.map((_, i) => i).filter((i) => correctSides[i] === s);
        return (
          <div key={side}>
            <h2 className="swipe-side">{side}</h2>
            <TallyList items={mine.map((i) => cards[i])} counts={mine.map((i) => counts[i] ?? 0)} maxCount={maxCount} />
          </div>
        );
      })}
    </div>
  );
}
