import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import { api } from '../../api';
import { avatarSrc, isExtraPlayer } from '../../avatar';
import { squarePhoto } from '../../squarePhoto';
import { t } from '../../texts';
import { Avatar } from '../../types';

// Puts someone who isn't on the guest list among the players to pick from, or
// has an NPC join.
export function AddPlayer({ hostToken }: { hostToken: string }) {
  const [open, setOpen] = useState(false);
  const [extras, setExtras] = useState<Avatar[]>([]);
  const [name, setName] = useState('');
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const preview = useObjectUrl(photo);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const refresh = async () => setExtras((await api.getAvatars()).filter(({ key }) => isExtraPlayer(key)));

  useEffect(() => {
    if (open) run(refresh);
  }, [open]);

  const onPick = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setError(null);
    try {
      setPhoto(await squarePhoto(file));
    } catch {
      setError(t('host.lobby.addPlayer.badPhoto'));
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!photo || !name.trim() || busy) return;
    run(async () => {
      await api.addPlayer(hostToken, name.trim(), photo);
      setName('');
      setPhoto(null);
      await refresh();
    });
  };

  if (!open) {
    return (
      <div className="add-player">
        <button className="btn" onClick={() => setOpen(true)}>
          {t('host.lobby.addPlayer.open')}
        </button>
        <button className="btn" disabled={busy} onClick={() => run(() => api.addNpc(hostToken))}>
          {t('host.lobby.addNpc')}
        </button>
        {error && <p className="error-text">{error}</p>}
      </div>
    );
  }

  return (
    // Keeps the space bar on these buttons from starting the game (see HostPage).
    <form className="add-player" onSubmit={submit} onKeyDown={(e) => e.stopPropagation()}>
      <p className="hint">{t('host.lobby.addPlayer.hint')}</p>
      <div className="add-player-row">
        {preview && <img className="avatar-img" src={preview} alt="" />}
        <input
          type="text"
          autoFocus
          maxLength={24}
          placeholder={t('host.lobby.addPlayer.name')}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input ref={fileInput} type="file" accept="image/*" hidden onChange={onPick} />
        <button type="button" className="btn btn-gold" onClick={() => fileInput.current?.click()}>
          {t(photo ? 'host.lobby.addPlayer.changePhoto' : 'host.lobby.addPlayer.pickPhoto')}
        </button>
      </div>
      <div className="add-player-row">
        <button className="btn btn-primary" disabled={busy || !photo || !name.trim()}>
          {t('host.lobby.addPlayer.add')}
        </button>
        <button type="button" className="btn" onClick={() => setOpen(false)}>
          {t('host.lobby.addPlayer.close')}
        </button>
      </div>
      {error && <p className="error-text">{error}</p>}
      {extras.length > 0 && (
        <div className="add-player-row">
          {extras.map((extra) => (
            <div key={extra.key} className="add-player-extra">
              <img className="avatar-img" src={avatarSrc(extra.key)} alt="" />
              <span>{extra.name}</span>
              <button
                type="button"
                disabled={busy}
                aria-label={t('host.lobby.addPlayer.remove', { name: extra.name })}
                onClick={() =>
                  run(async () => {
                    await api.removePlayer(hostToken, extra.key);
                    await refresh();
                  })
                }
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </form>
  );
}

function useObjectUrl(blob: Blob | null): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!blob) return setUrl(null);
    const created = URL.createObjectURL(blob);
    setUrl(created);
    return () => URL.revokeObjectURL(created);
  }, [blob]);
  return url;
}
