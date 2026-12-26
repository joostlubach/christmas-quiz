import { HostRoomView } from '../../types';
import { Collage } from '../../components/Collage';
import { JoinQrCode } from '../../components/JoinQrCode';
import { avatarSrc } from '../../avatar';
import { audio } from '../../audio';
import { api } from '../../api';
import { AddPlayer } from './AddPlayer';
import { t } from '../../texts';

export function HostLobby({
  view,
  hostToken,
  onStart,
}: {
  view: HostRoomView;
  hostToken: string;
  onStart: () => void;
}) {
  return (
    <div className="page lobby">
      <Collage />
      <div className="card lobby-join">
        <JoinQrCode />
      </div>
      <div className="card lobby-guests">
        <h2>{t('host.lobby.playersJoined', { count: view.playerCount })}</h2>
        <AddPlayer hostToken={hostToken} />
        <div className="lobby-players">
          {view.players.map((p) => (
            <div key={p.id} className="lobby-player">
              <img className="avatar-img" src={avatarSrc(p.avatar)} alt="" />
              <span>
                {p.npc && '🤖 '}
                {p.name}
              </span>
              {p.npc && (
                <button
                  className="lobby-player-remove"
                  aria-label={t('host.lobby.removeNpc', { name: p.name })}
                  onClick={() => api.removeNpc(hostToken, p.id).catch(() => {})}
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
      <button
        className="btn btn-gold btn-lg"
        disabled={view.playerCount === 0}
        onClick={() => {
          audio.stop('background');
          onStart();
        }}
      >
        {t('host.lobby.start')}
      </button>
    </div>
  );
}
