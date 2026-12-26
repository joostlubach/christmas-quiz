import { avatarSrc } from '../../avatar';
import { t } from '../../texts';
import { PlayerRoomView } from '../../types';
import './PlayerTopFive.css';

// During a conundrum's results: the player's own top five, and their points
// for how close it is to everyone's together, which is on the big screen.
export function PlayerTopFive({ view }: { view: PlayerRoomView }) {
  const picks = view.lastResult?.selection ?? [];
  const points = view.lastResult?.pointsAwarded ?? 0;
  return (
    <div className="page">
      <h1 className="title">{t('player.lookUp.title')}</h1>
      <h2 className="subtitle label">{t(picks.length > 0 ? 'player.topFive.yours' : 'player.topFive.none')}</h2>
      <ol className="tally-list own-top-five">
        {picks.map((pick, place) => (
          <li key={pick}>
            <span className="rank-number">{place + 1}</span>
            <img src={avatarSrc(view.candidates[pick].avatar)} alt="" className="avatar-img" />
            {view.candidates[pick].name}
            <span className="own-top-five-mark after-reveal">
              {view.topFive[place] === pick ? '✅' : view.topFive.includes(pick) ? '👌' : '❌'}
            </span>
          </li>
        ))}
      </ol>
      {picks.length > 0 && (
        <div className="featured-answer player-verdict after-reveal">
          <h2 className="featured-answer-text">
            {points > 0 ? t('player.reveal.points', { points }) : t('player.reveal.noPoints')}
          </h2>
          <div className="hint">{t('player.topFive.legend')}</div>
        </div>
      )}
    </div>
  );
}
