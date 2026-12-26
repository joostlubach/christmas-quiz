import { avatarSrc } from '../../avatar';
import { QuestionText } from '../../components/QuestionText';
import { t } from '../../texts';
import { HostRoomView } from '../../types';
import { RestartQuestion } from './RestartQuestion';
import './HostTopFive.css';

// A conundrum's results: everyone's top fives added up, from number five to the winner.
export function HostTopFive({ view, onRestart }: { view: HostRoomView; onRestart: () => void }) {
  const question = view.question!;
  const top = view.topFive.map((i) => ({ ...view.candidates[i], points: view.optionCounts[i] ?? 0 }));
  const most = top[0]?.points ?? 1;

  return (
    <div className="page">
      {view.guesses.length > 0 && (
        <div className="question-restart">
          <RestartQuestion onRestart={onRestart} />
        </div>
      )}
      <h1 className="title">{t('host.topFive.revealTitle')}</h1>
      <p className="subtitle"><QuestionText text={question.playerText ?? question.text} /></p>
      {top.length === 0 && <p className="hint">{t('host.topFive.noAnswers')}</p>}
      <ol className="top-five">
        {top.map(({ avatar, name, points }, i) => (
          <li key={avatar} style={{ animationDelay: `${(top.length - 1 - i) * EVERY_S + FIRST_AFTER_S}s` }}>
            <span className="rank-number">{i + 1}</span>
            <img src={avatarSrc(avatar)} alt="" className="avatar-img" />
            <div className="top-five-bar" style={{ width: `${(points / most) * 100}%` }}>
              <b>{name}</b>
              <span>{t('host.topFive.votes', { points })}</span>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

const FIRST_AFTER_S = 0.8;
const EVERY_S = 1.5;
