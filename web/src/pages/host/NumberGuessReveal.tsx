import { HostGuess } from '../../types';
import { t } from '../../texts';

// The right number, and whose guesses came closest.
export function NumberGuessReveal({ correctNumber, guesses }: { correctNumber: number; guesses: HostGuess[] }) {
  const closest = [...guesses]
    .sort((a, b) => Math.abs(a.value - correctNumber) - Math.abs(b.value - correctNumber))
    .slice(0, 3);

  return (
    <>
      <div className="countdown big-number">{correctNumber}</div>
      {closest.length > 0 && (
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
      )}
    </>
  );
}
