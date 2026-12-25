import { avatarSrc } from '../../avatar';
import { t } from '../../texts';
import { PlayerRoomView } from '../../types';
import './PlayerTopFive.css';

// During a conundrum's results: the player's own top five. Everyone's together is on the big screen.
export function PlayerTopFive({ view }: { view: PlayerRoomView }) {
  const picks = view.lastResult?.selection ?? [];
  return (
    <div className="page">
      <h1 className="title">{t('player.lookUp.title')}</h1>
      <h2 className="subtitle">{t(picks.length > 0 ? 'player.topFive.yours' : 'player.topFive.none')}</h2>
      <ol className="tally-list own-top-five">
        {picks.map((pick, place) => (
          <li key={pick}>
            <span className="rank-number">{place + 1}</span>
            <img src={avatarSrc(view.candidates[pick].avatar)} alt="" className="avatar-img" />
            {view.candidates[pick].name}
          </li>
        ))}
      </ol>
    </div>
  );
}
