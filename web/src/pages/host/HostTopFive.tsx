import { avatarSrc } from '../../avatar';
import { QuestionText } from '../../components/QuestionText';
import { t } from '../../texts';
import { HostRoomView } from '../../types';
import './HostTopFive.css';

// A conundrum's results: everyone's top fives added up, from number five to the winner.
export function HostTopFive({ view, onNext }: { view: HostRoomView; onNext?: () => void }) {
  const question = view.question!;
  const top = view.candidates
    .map((candidate, i) => ({ ...candidate, points: view.optionCounts[i] ?? 0 }))
    .filter(({ points }) => points > 0)
    .sort((a, b) => b.points - a.points || a.name.localeCompare(b.name))
    .slice(0, 5);
  const most = top[0]?.points ?? 1;

  return (
    <div className="page">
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
              <span>{t('host.topFive.points', { points })}</span>
            </div>
          </li>
        ))}
      </ol>
      {onNext && (
        <button className="btn btn-primary btn-lg" onClick={onNext}>
          {view.afterReveal === 'intro' ? t('host.topFive.next') : t('host.reveal.toStory')}
        </button>
      )}
    </div>
  );
}

const FIRST_AFTER_S = 0.8;
const EVERY_S = 1.5;
