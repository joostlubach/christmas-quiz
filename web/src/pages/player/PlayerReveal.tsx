import { useEffect } from 'react';
import { HostQuestionView, PlayerRoomView } from '../../types';
import { OwnAnswer } from '../../components/OwnAnswer';
import { t } from '../../texts';

// A question's results for one player: whether they got it, their points
// and their answer. The right one is on the big screen.
export function PlayerReveal({ view, question }: { view: PlayerRoomView; question: HostQuestionView }) {
  const answer = view.lastResult;
  const verdict = verdictOf(view);
  const points = answer?.pointsAwarded ?? 0;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="page">
      <h1 className={`title ${verdict === 'correct' ? 'correct' : ''}`}>{t(`player.reveal.${verdict}`)}</h1>
      <p className="subtitle label">
        {points > 0 ? t('player.reveal.points', { points }) : t('player.reveal.noPoints')}
      </p>
      {answer && (
        <>
          <h2 className="hint">{t('player.reveal.yourAnswer')}</h2>
          <OwnAnswer question={question} answer={answer} />
        </>
      )}
    </div>
  );
}

type Verdict = 'correct' | 'almost' | 'wrong' | 'noAnswer';

function verdictOf({ lastResult }: PlayerRoomView): Verdict {
  if (!lastResult) return 'noAnswer';
  if (lastResult.correct) return 'correct';
  return lastResult.pointsAwarded > 0 ? 'almost' : 'wrong';
}
