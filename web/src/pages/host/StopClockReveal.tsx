import { formatSeconds } from '../../stopClock';
import { t } from '../../texts';
import { HostGuess } from '../../types';
import './StopClockReveal.css';

// Who got closest without going over, and who stayed too long.
export function StopClockReveal({ targetSec, guesses }: { targetSec: number; guesses: HostGuess[] }) {
  const late = guesses.filter((g) => g.value > targetSec * 1000);
  const best = guesses
    .filter((g) => !late.includes(g))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  return (
    <>
      <div className="countdown big-number">{targetSec}s</div>
      {best.length > 0 && (
        <>
          <p className="hint">{t('host.reveal.closest')}</p>
          <div className="pin-map-rankings stop-clock-names">
            {best.map((g, i) => (
              <span key={g.playerId}>
                {['🥇', '🥈', '🥉'][i] ?? `${i + 1}.`} {g.name}: {formatSeconds(g.value)}
              </span>
            ))}
          </div>
        </>
      )}
      {late.length > 0 && (
        <>
          <p className="hint">{t('host.reveal.overstayed')}</p>
          <div className="pin-map-rankings stop-clock-names">
            {[...late].sort((a, b) => a.value - b.value).map((g) => (
              <span key={g.playerId}>
                {g.name}: {formatSeconds(g.value)}
              </span>
            ))}
          </div>
        </>
      )}
    </>
  );
}
