import { CSSProperties, useEffect, useRef, useState } from 'react';
import { t } from '../texts';
import { BoardTray } from './BoardTray';
import { CocktailGlass } from './CocktailGlass';
import { useCountdown } from './Countdown';
import { OrangePeel } from './OrangePeel';
import { useDragOnto } from '../hooks/useDragOnto';
import './PourBoard.css';

// Player holds down a bottle to pour from it, until the glass is full.
// Dragging the orange peel onto the glass sends the answer.
export function PourBoard({
  ingredients,
  glassMl,
  startedAt,
  timeLimitSec,
  onSubmit,
}: {
  ingredients: { name: string; color: string }[];
  glassMl: number;
  startedAt: number | null;
  timeLimitSec: number;
  // In ml per ingredient.
  onSubmit: (poured: number[]) => void;
}) {
  const [poured, setPoured] = useState(() => ingredients.map(() => 0));
  const [pouring, setPouring] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [garnished, setGarnished] = useState(false);
  const pouredRef = useRef(poured);
  const submittedRef = useRef(false);

  const total = sum(poured);
  const full = total >= glassMl;

  const submit = () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitted(true);
    setPouring(null);
    onSubmit(pouredRef.current.map(Math.round));
  };
  useCountdown(startedAt, timeLimitSec, submit);
  const { drag, start } = useDragOnto('[data-glass]', (over) => {
    if (!over || submittedRef.current) return;
    setGarnished(true);
    submit();
  });

  useEffect(() => {
    if (pouring === null) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function pour(now) {
      const room = glassMl - sum(pouredRef.current);
      const ml = Math.min(room, (Math.max(0, now - last) / 1000) * ML_PER_SEC);
      last = now;
      pouredRef.current = pouredRef.current.map((had, i) => (i === pouring ? had + ml : had));
      setPoured(pouredRef.current);
      frame = requestAnimationFrame(pour);
    });
    const stop = () => setPouring(null);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
    window.addEventListener('blur', stop);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
      window.removeEventListener('blur', stop);
    };
  }, [pouring, glassMl]);

  return (
    <div className="pour-board tray-board">
      <div className={`pour-glass ${drag?.over ? 'hover' : ''}`} data-glass>
        <CocktailGlass poured={poured} colors={ingredients.map(({ color }) => color)} glassMl={glassMl} />
        {garnished && (
          <div className="pour-peel">
            <OrangePeel />
          </div>
        )}
      </div>
      <div className="pour-bottles">
        {ingredients.map(({ name, color }, i) => (
          <button
            key={name}
            className={`pour-bottle ${pouring === i && !full ? 'pouring' : ''}`}
            style={{ '--pour-color': color } as CSSProperties}
            disabled={submitted || full}
            onPointerDown={() => setPouring(i)}
            onContextMenu={(e) => e.preventDefault()}
          >
            {name}
          </button>
        ))}
      </div>
      {drag && !submitted && (
        <div className="pour-peel-ghost" style={{ left: drag.x, top: drag.y }}>
          <OrangePeel />
        </div>
      )}
      {!submitted && (
        <BoardTray>
          <div
            className={`pour-garnish ${total === 0 ? 'disabled' : ''} ${drag ? 'dragging' : ''}`}
            onPointerDown={total === 0 ? undefined : start}
          >
            <OrangePeel />
            {t('boards.pour.peel')}
          </div>
        </BoardTray>
      )}
    </div>
  );
}

function sum(amounts: number[]): number {
  return amounts.reduce((a, b) => a + b, 0);
}

const ML_PER_SEC = 10;
