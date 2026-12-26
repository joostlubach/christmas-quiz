import { FormEvent, useRef, useState } from 'react';
import { BoardTray } from './BoardTray';
import { useCountdown } from './Countdown';
import { t } from '../texts';

// A number typed in. Whatever has been typed is sent when time runs out.
export function NumberGuessBoard({
  startedAt,
  timeLimitSec,
  onSubmit,
}: {
  startedAt: number | null;
  timeLimitSec: number;
  onSubmit: (guess: number) => void;
}) {
  const [text, setText] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const textRef = useRef(text);
  const submittedRef = useRef(false);
  textRef.current = text;

  const submit = () => {
    const guess = parseGuess(textRef.current);
    if (submittedRef.current || guess === null) return;
    submittedRef.current = true;
    setSubmitted(true);
    onSubmit(guess);
  };
  useCountdown(startedAt, timeLimitSec, submit);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    submit();
  };

  return (
    <form className="open-answer tray-board" onSubmit={handleSubmit}>
      <input
        className="number-guess-input"
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        maxLength={7}
        autoComplete="off"
        placeholder={t('boards.numberGuess.placeholder')}
        value={text}
        disabled={submitted}
        onChange={(e) => setText(e.target.value.replace(/\D/g, ''))}
      />
      <BoardTray
        actions={
          <button className="btn btn-primary" disabled={submitted || parseGuess(text) === null}>
            {t('boards.numberGuess.done')}
          </button>
        }
      />
    </form>
  );
}

function parseGuess(text: string): number | null {
  return /^\d+$/.test(text) ? Number(text) : null;
}
