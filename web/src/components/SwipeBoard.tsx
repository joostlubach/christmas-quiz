import { PointerEvent, useRef, useState } from 'react';
import { BoardTray } from './BoardTray';
import { useCountdown } from './Countdown';
import { SwipeStamp } from './SwipeStamp';
import './SwipeBoard.css';

// One card at a time, swiped (or sent with a button) left or right. Sent after
// the last card, or with whatever has been swiped when time runs out.
export function SwipeBoard({
  cards,
  sides,
  startedAt,
  timeLimitSec,
  onSubmit,
}: {
  cards: string[];
  sides: [string, string];
  startedAt: number | null;
  timeLimitSec: number;
  // Per card: 0 for left, 1 for right.
  onSubmit: (swipes: number[]) => void;
}) {
  const [swipes, setSwipes] = useState<number[]>([]);
  const [dx, setDx] = useState(0);
  const swipesRef = useRef(swipes);
  const fromX = useRef<number | null>(null);
  const submittedRef = useRef(false);

  const submit = () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    onSubmit(swipesRef.current);
  };
  useCountdown(startedAt, timeLimitSec, submit);

  const swipe = (side: 0 | 1) => {
    if (submittedRef.current || swipesRef.current.length >= cards.length) return;
    swipesRef.current = [...swipesRef.current, side];
    setSwipes(swipesRef.current);
    if (swipesRef.current.length === cards.length) submit();
  };

  const release = (e: PointerEvent) => {
    if (fromX.current === null) return;
    const moved = e.clientX - fromX.current;
    fromX.current = null;
    setDx(0);
    if (e.type === 'pointerup' && Math.abs(moved) >= SWIPE_PX) swipe(moved < 0 ? 0 : 1);
  };

  const card = cards[swipes.length];
  const leaning = dx <= -SWIPE_PX ? 'left' : dx >= SWIPE_PX ? 'right' : '';

  return (
    <div className="swipe-board tray-board">
      <p className="hint">
        {Math.min(swipes.length + 1, cards.length)} / {cards.length}
      </p>
      {card && (
        <div
          key={card}
          className={`swipe-card ${leaning}`}
          style={{ transform: `translateX(${dx}px) rotate(${dx / 15}deg)` }}
          onPointerDown={(e) => {
            fromX.current = e.clientX;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => fromX.current !== null && setDx(e.clientX - fromX.current)}
          onPointerUp={release}
          onPointerCancel={release}
        >
          {card}
          <SwipeStamp dx={dx} threshold={SWIPE_PX} sides={sides} />
        </div>
      )}
      <BoardTray
        actions={
          card && (
            <>
              <button className="btn" onClick={() => swipe(0)}>
                {sides[0]}
              </button>
              <button className="btn btn-primary" onClick={() => swipe(1)}>
                {sides[1]}
              </button>
            </>
          )
        }
      />
    </div>
  );
}

const SWIPE_PX = 70;
