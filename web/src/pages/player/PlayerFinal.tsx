import { PlayerRoomView } from '../../types';
import { t } from '../../texts';

// During the final results: the first time a player sees their total.
export function PlayerFinal({ view }: { view: PlayerRoomView }) {
  return (
    <div className="page">
      <h1 className="title">{t('player.lookUp.title')}</h1>
      <p className="subtitle label">{t('player.final.score', { score: view.score })}</p>
    </div>
  );
}
