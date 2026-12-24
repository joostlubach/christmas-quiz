import { useState } from 'react';
import { api } from '../../api';
import { avatarSrc } from '../../avatar';
import { usePolling } from '../../hooks/usePolling';
import { t } from '../../texts';

export function PlayerJoin({
  onJoined,
}: {
  onJoined: (playerId: string, playerToken: string) => void;
}) {
  // Polled, for players the host adds in the meantime.
  const { data: avatars, error: loadError } = usePolling(api.getAvatars, 3000, true);
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const join = async () => {
    const avatar = avatars?.find(({ key }) => key === selected);
    if (!avatar) {
      setError(t('player.join.pickAvatarFirst'));
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { playerId, playerToken } = await api.joinRoom(avatar.name, avatar.key);
      onJoined(playerId, playerToken);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page join-page">
      <h1 className="title">{t('player.join.title')}</h1>
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {!avatars ? (
          <p className="hint">{t('common.loading')}</p>
        ) : (
          <div className="avatar-grid">
            {avatars.map(({ key, name }) => (
              <button
                key={key}
                className={`avatar-option ${selected === key ? 'selected' : ''}`}
                onClick={() => setSelected(key)}
              >
                <img src={avatarSrc(key)} alt="" className="avatar-img" />
                <span>{name}</span>
              </button>
            ))}
          </div>
        )}
        <button className="btn btn-gold btn-lg" disabled={loading || !selected} onClick={join}>
          {t('player.join.join')}
        </button>
        {!avatars && loadError && <p className="error-text">{loadError.message}</p>}
        {error && <p className="error-text">{error}</p>}
      </div>
    </div>
  );
}
