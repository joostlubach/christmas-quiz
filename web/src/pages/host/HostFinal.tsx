import { HostRoomView } from '../../types';
import { Podium } from '../../components/Podium';
import { QuizTitle } from '../../components/QuizTitle';
import { Celebration } from '../../components/Celebration';
import { t } from '../../texts';

export function HostFinal({ view, onNext }: { view: HostRoomView; onNext?: () => void }) {
  const hasNext = view.deckIndex < view.deck.length - 1;
  return (
    <div className="page">
      <QuizTitle />
      <p className="subtitle">{t('host.final.subtitle')}</p>
      <Podium top={view.leaderboard.slice(0, 3)} />
      <ol className="leaderboard-list">
        {view.leaderboard.slice(3, 10).map((p, i) => (
          <li key={p.id}>
            <span>#{i + 4} {p.name}</span>
            <span>{p.score}</span>
          </li>
        ))}
      </ol>
      {onNext && hasNext && (
        <button className="btn btn-primary btn-lg" onClick={onNext}>
          {t('host.final.toPhoto')}
        </button>
      )}
      <Celebration />
    </div>
  );
}
