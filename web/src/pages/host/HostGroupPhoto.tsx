import { useEffect, useState } from 'react';
import { groupPhotoApi } from '../../api';
import { CreditsPhotos } from '../../components/CreditsPhotos';
import { CreditsRoll } from '../../components/CreditsRoll';
import { usePolling } from '../../hooks/usePolling';
import './HostGroupPhoto.css';

// The group photo: big, then in the corner while the credits roll, then big
// again with its caption. One component for these slides, so that the photo can
// move from one to the next.
export function HostGroupPhoto({ step, caption }: { step: 'photo' | 'credits' | 'end'; caption?: string }) {
  const { data: status, error } = usePolling(groupPhotoApi.getStatus, 2000, true);
  const [version, setVersion] = useState<number>();
  const [done, setDone] = useState(false);

  // A retake leaves the old photo up until the new one is accepted.
  useEffect(() => {
    if (status?.state === 'ready') setVersion(status.version);
  }, [status]);

  useEffect(() => setDone(false), [step]);

  if (!status && !error) return null;

  const shown = status?.state === 'ready' ? status.version : version;
  const rolling = step === 'credits' && !done;
  const place = rolling ? 'in-corner' : step === 'end' ? 'with-caption' : '';
  return (
    <>
      <div className={`group-photo ${place}`}>
        <img className="story-photo" src={shown === undefined ? GROUP_PHOTO_DUMMY : groupPhotoApi.imageUrl(shown)} alt="" />
      </div>
      {rolling && (
        <>
          <CreditsPhotos />
          <CreditsRoll onDone={() => setDone(true)} />
        </>
      )}
      {step === 'end' && caption && <h1 className="title group-photo-caption">{caption}</h1>}
    </>
  );
}

export const GROUP_PHOTO_DUMMY = '/images/group-photo-dummy.jpg';
