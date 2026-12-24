import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { groupPhotoApi } from '../api';
import { Spinner } from '../components/Spinner';
import { usePolling } from '../hooks/usePolling';
import { t } from '../texts';
import { GroupPhotoStatus } from '../types';

// /photo: the host takes the group photo with their phone, Gemini adds Penny,
// Cheeses and Fairy Halsema, and once accepted here it's on the big screen.
export function PhotoPage() {
  const [status, setStatus] = useState<GroupPhotoStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const finishedInput = useRef<HTMLInputElement>(null);

  // Picks up the result even if the phone went to sleep during the upload.
  const { data: polled } = usePolling(groupPhotoApi.getStatus, 2000, !busy);
  useEffect(() => {
    if (polled) setStatus(polled);
  }, [polled]);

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

  const onPick = async (event: ChangeEvent<HTMLInputElement>, upload: (photo: Blob) => Promise<GroupPhotoStatus>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) await run(async () => upload(await shrink(file)));
  };

  const state = status?.state ?? 'none';
  const generating = busy || state === 'generating';
  const failure = error ?? status?.error;

  return (
    <div className="page photo-page">
      <h1 className="title">{t('groupPhoto.phone.title')}</h1>
      {generating ? (
        <>
          <p className="subtitle">{t('groupPhoto.phone.generating')}</p>
          <Spinner />
        </>
      ) : (
        <>
          {failure && <p className="photo-error">{t('groupPhoto.phone.failed', { error: failure })}</p>}
          {state === 'review' && <p className="subtitle">{t('groupPhoto.phone.review')}</p>}
          {state === 'ready' && <p className="subtitle">{t('groupPhoto.phone.ready')}</p>}
          {status && state !== 'none' && (
            <img className="photo-result" src={groupPhotoApi.imageUrl(status.version)} alt="" />
          )}
          <div className="photo-buttons">
            {(state === 'review' || state === 'failed') && (
              <button className="btn btn-primary btn-lg" onClick={() => run(groupPhotoApi.accept)}>
                {t(state === 'review' ? 'groupPhoto.phone.accept' : 'groupPhoto.phone.acceptOriginal')}
              </button>
            )}
            {state !== 'none' && (
              <button className="btn btn-gold btn-lg" onClick={() => run(groupPhotoApi.retry)}>
                {t('groupPhoto.phone.retry')}
              </button>
            )}
            <button className="btn btn-lg" onClick={() => input.current?.click()}>
              {t(state === 'none' ? 'groupPhoto.phone.take' : 'groupPhoto.phone.retake')}
            </button>
            <button className="link-button" onClick={() => finishedInput.current?.click()}>
              {t('groupPhoto.phone.useFinished')}
            </button>
          </div>
        </>
      )}

      <input ref={input} type="file" accept="image/*" capture="environment" hidden onChange={(e) => onPick(e, groupPhotoApi.upload)} />
      <input ref={finishedInput} type="file" accept="image/*" hidden onChange={(e) => onPick(e, groupPhotoApi.uploadResult)} />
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
