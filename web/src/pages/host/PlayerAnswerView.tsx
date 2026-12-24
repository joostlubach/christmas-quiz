import { HostPlayerAnswer, HostQuestionView } from '../../types';
import { avatarSrc } from '../../avatar';
import { AnswerBody } from '../../components/AnswerBody';
import { t } from '../../texts';

// One player's answer at the reveal, drawn the way they gave it.
export function PlayerAnswerView({ question, player }: { question: HostQuestionView; player: HostPlayerAnswer }) {
  const answer = player.answer;

  return (
    <>
      <div className={`featured-answer ${answer?.correct ? 'correct' : ''}`}>
        <img className="avatar-img" src={avatarSrc(player.avatar)} alt="" />
        <div>
          <div className="featured-answer-text">
            {answer ? t('host.reveal.answerOf', { name: player.name }) : t('host.reveal.noAnswerFrom', { name: player.name })}
          </div>
          {answer && <div className="hint">{t('host.reveal.pointsEarned', { points: answer.pointsAwarded })}</div>}
        </div>
      </div>
      {answer && <AnswerBody question={question} answer={answer} avatar={player.avatar} large />}
    </>
  );
}
