import { HostRoomView } from '../../types';
import { AnimatedLeaderboard } from '../../components/AnimatedLeaderboard';
import { t } from '../../texts';

export function HostLeaderboard({ view, onNext }: { view: HostRoomView; onNext?: () => void }) {
  const isLast = view.currentQuestionIndex >= view.totalQuestions - 1;
  return (
    <div className="page">
      <h1 className="title">{t('host.leaderboard.title')}</h1>
      {view.previousLeaderboard ? (
        <AnimatedLeaderboard previous={view.previousLeaderboard} current={view.leaderboard} limit={SHOWN} />
      ) : (
        <ol className="leaderboard-list">
          {view.leaderboard.slice(0, SHOWN).map((p, i) => (
            <li key={p.id}>
              <span>#{i + 1} {p.name}</span>
              <span>{p.score}</span>
            </li>
          ))}
        </ol>
      )}
      {onNext && (
        <button className="btn btn-primary btn-lg" onClick={onNext}>
          {isLast ? t('host.leaderboard.toFinalResults') : t('host.leaderboard.toNextQuestion')}
        </button>
      )}
    </div>
  );
}

const SHOWN = 10;
