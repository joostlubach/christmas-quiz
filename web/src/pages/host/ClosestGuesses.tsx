import { HostGuess } from '../../types';
import { t } from '../../texts';

// Whose guesses came closest to the right number.
export function ClosestGuesses({ correctNumber, guesses }: { correctNumber: number; guesses: HostGuess[] }) {
  if (guesses.length === 0) return null;
  const closest = [...guesses]
    .sort((a, b) => Math.abs(a.value - correctNumber) - Math.abs(b.value - correctNumber))
    .slice(0, 3);

  return (
    <>
      <p className="hint">{t('host.reveal.closest')}</p>
      <div className="pin-map-rankings">
        {closest.map((g, i) => (
          <span key={g.playerId}>
            {['🥇', '🥈', '🥉'][i]} {g.name}: {g.value}
          </span>
        ))}
      </div>
    </>
  );
}
