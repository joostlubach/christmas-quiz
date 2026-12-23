import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { groupPhotoApi } from '../api';
import { t } from '../texts';
import { GroupPhotoStatus } from '../types';

// /photo: the host takes the group photo with their phone. Gemini adds
// Penny, Cheeses and Fairy Halsema, and the group photo slide shows it.
export function PhotoPage() {
  const [status, setStatus] = useState<GroupPhotoStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    groupPhotoApi.getStatus().then(setStatus, () => {});
  }, []);

  const run = async (call: () => Promise<GroupPhotoStatus>) => {
    setBusy(true);
    setError(null);
    try {
      setStatus(await call());
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const onPick = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setStatus(null);
    await run(async () => groupPhotoApi.upload(await shrink(file)));
  };

  const hasPhoto = status && status.state !== 'none';
  const failure = error ?? (status?.state === 'failed' ? status.error : null);

  return (
    <div className="page photo-page">
      <h1 className="title">{t('groupPhoto.phone.title')}</h1>
      {busy ? (
        <p className="subtitle">{t('groupPhoto.phone.generating')}</p>
      ) : (
        hasPhoto && status.state === 'ready' && <p className="subtitle">{t('groupPhoto.phone.ready')}</p>
      )}
      {failure && <p className="photo-error">{t('groupPhoto.phone.failed', { error: failure })}</p>}
      {hasPhoto && !busy && (
        <img className="photo-result" src={groupPhotoApi.imageUrl(status.version)} alt="" />
      )}

      <input ref={input} type="file" accept="image/*" capture="environment" hidden onChange={onPick} />
      <div className="btn-row">
        <button className="btn btn-primary btn-lg" disabled={busy} onClick={() => input.current?.click()}>
          {hasPhoto ? t('groupPhoto.phone.retake') : t('groupPhoto.phone.take')}
        </button>
        {hasPhoto && (
          <button className="btn btn-gold" disabled={busy} onClick={() => run(groupPhotoApi.retry)}>
            {t('groupPhoto.phone.retry')}
          </button>
        )}
      </div>
    </div>
  );
}

// Phone photos are too big to send as they are, for Vercel and for Gemini.
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not read the photo'))), 'image/jpeg', 0.88),
  );
}

const MAX_SIDE = 2048;
