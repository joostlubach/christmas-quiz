import { useEffect } from 'react';
import { HostQuestionView, PlayerRoomView } from '../../types';
import { AnswerBody } from '../../components/AnswerBody';
import { RightAnswer } from '../../components/RightAnswer';
import { t } from '../../texts';

// A question's results for one player: whether they got it, their points,
// their answer and the right one.
export function PlayerReveal({ view, question }: { view: PlayerRoomView; question: HostQuestionView }) {
  const answer = view.lastResult;
  const verdict = verdictOf(view, question);
  const points = answer?.pointsAwarded ?? 0;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="page">
      <div className={`featured-answer player-verdict ${verdict === 'correct' ? 'correct' : ''}`}>
        <h1 className="featured-answer-text">{t(`player.reveal.${verdict}`)}</h1>
        <div>
          {points > 0
            ? t('player.reveal.points', { points })
            : points < 0
              ? t('player.reveal.penalty', { points })
              : t('player.reveal.noPoints')}
        </div>
        <div className="hint">{t('player.reveal.totalScore', { score: view.score })}</div>
      </div>
      {answer && (
        <>
          <h2 className="subtitle">{t('player.reveal.yourAnswer')}</h2>
          <AnswerBody question={question} answer={answer} avatar={view.avatar} />
        </>
      )}
      {(!answer || (verdict !== 'correct' && !SHOWS_RIGHT_ANSWER.includes(question.type))) && (
        <>
          <h2 className="subtitle">{t('player.reveal.rightAnswer')}</h2>
          <RightAnswer question={question} />
        </>
      )}
    </div>
  );
}

type Verdict = 'correct' | 'almost' | 'wrong' | 'noAnswer' | 'ownAnswer';

function verdictOf({ avatar, lastResult }: PlayerRoomView, question: HostQuestionView): Verdict {
  if (question.type === 'open_answer' && [question.answerFrom, question.rivalAnswerFrom].includes(avatar)) {
    return 'ownAnswer';
  }
  if (!lastResult) return 'noAnswer';
  if (lastResult.correct) return 'correct';
  return lastResult.pointsAwarded > 0 ? 'almost' : 'wrong';
}

// Types where AnswerBody already shows the right answer along with the player's.
const SHOWS_RIGHT_ANSWER: HostQuestionView['type'][] = [
  'multiple_choice',
  'multi_select',
  'price_map',
  'menu_order',
  'drag_count',
  'number_guess',
  'money_vase',
  'map_pin',
  'trace_marks',
];
