// Where each card was swiped, marked right or wrong.
export function SwipeResult({
  cards,
  sides,
  swipes,
  correctSides,
}: {
  cards: string[];
  sides: [string, string];
  swipes: number[];
  correctSides: number[];
}) {
  return (
    <ol className="tally-list">
      {cards.map((card, i) => {
        const right = swipes[i] === correctSides[i];
        return (
          <li key={card} className={right ? 'correct' : 'dimmed'}>
            <div className="tally-row">
              <span>{card}</span>
              <span>
                {sides[swipes[i]] ?? '–'} {right ? '✅' : '❌'}
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
