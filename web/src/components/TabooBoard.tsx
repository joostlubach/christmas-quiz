import { useRef, useState } from 'react';
import { t } from '../texts';
import { BoardTray } from './BoardTray';
import { useCountdown } from './Countdown';
import './TabooBoard.css';

// Yes or no first, which leaves the screen as soon as it's tapped; then a guess
// at how many said yes. When time runs out, a yes or no counts without a guess.
export function TabooBoard({
  playerCount,
  extraNo,
  startedAt,
  timeLimitSec,
  onSubmit,
}: {
  playerCount: number;
  extraNo?: string;
  startedAt: number | null;
  timeLimitSec: number;
  // 1 for yes or 0 for no, then the guess.
  onSubmit: (answer: number[]) => void;
}) {
  const [confessed, setConfessed] = useState(false);
  const [guess, setGuess] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const confessionRef = useRef<number | null>(null);
  const guessRef = useRef(guess);
  const submittedRef = useRef(false);
  guessRef.current = guess;

  const submit = () => {
    if (submittedRef.current || confessionRef.current === null) return;
    submittedRef.current = true;
    setSubmitted(true);
    onSubmit([confessionRef.current, guessRef.current ?? NO_GUESS]);
  };
  useCountdown(startedAt, timeLimitSec, submit);

  const confess = (answer: 0 | 1) => {
    confessionRef.current = answer;
    setConfessed(true);
  };

  const middle = Math.floor(playerCount / 2);
  const step = (by: 1 | -1) => setGuess((prev) => Math.max(0, Math.min(playerCount, (prev ?? middle) + by)));

  if (!confessed) {
    return (
      <div className="taboo-board">
        <div className="taboo-choices">
          <button className="btn" onClick={() => confess(1)}>
            {t('boards.taboo.yes')}
          </button>
          <button className="btn" onClick={() => confess(0)}>
            {t('boards.taboo.no')}
          </button>
          {extraNo && (
            <button className="btn" onClick={() => confess(0)}>
              {extraNo}
            </button>
          )}
        </div>
        <p className="hint">{t('boards.taboo.secret')}</p>
      </div>
    );
  }

  return (
    <div className="taboo-board tray-board">
      <p className="subtitle">{t('boards.taboo.guess', { total: playerCount })}</p>
      <div className="taboo-stepper">
        <button className="btn" disabled={submitted} onClick={() => step(-1)}>
          −
        </button>
        <div className="taboo-guess">{guess ?? '?'}</div>
        <button className="btn" disabled={submitted} onClick={() => step(1)}>
          +
        </button>
      </div>
      <input
        type="range"
        min={0}
        max={playerCount}
        value={guess ?? middle}
        disabled={submitted}
        // Also on a plain tap, which doesn't change a value it's already at.
        onPointerUp={(e) => setGuess(Number(e.currentTarget.value))}
        onChange={(e) => setGuess(Number(e.target.value))}
      />
      <BoardTray
        actions={
          !submitted && (
            <button className="btn btn-primary" disabled={guess === null} onClick={submit}>
              {t('boards.taboo.done')}
            </button>
          )
        }
      />
    </div>
  );
}

// The same as in server/src/game/taboo.ts.
const NO_GUESS = -1;
