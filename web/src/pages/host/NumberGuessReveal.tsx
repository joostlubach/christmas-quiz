import { HostGuess } from '../../types';
import { ClosestGuesses } from './ClosestGuesses';

// The right number, and whose guesses came closest.
export function NumberGuessReveal({ correctNumber, guesses }: { correctNumber: number; guesses: HostGuess[] }) {
  return (
    <>
      <div className="countdown big-number">{correctNumber}</div>
      <ClosestGuesses correctNumber={correctNumber} guesses={guesses} />
    </>
  );
}
