import { CSSProperties, useEffect, useState } from 'react';
import { groupPhotoApi } from '../../api';
import { CreditsPhotos } from '../../components/CreditsPhotos';
import { CreditsRoll } from '../../components/CreditsRoll';
import { usePolling } from '../../hooks/usePolling';
import { RoomPlayer } from '../../types';
import './HostGroupPhoto.css';

// The group photo: big, then in the corner while the credits roll, then big
// again with its caption. One component for these slides, so that the photo can
// move from one to the next.
export function HostGroupPhoto({ step, caption, players, onCreditsDone }: Props) {
  const { data: status, error } = usePolling(groupPhotoApi.getStatus, 2000, true);
  const [version, setVersion] = useState<number>();
  const [ratio, setRatio] = useState(4 / 3);
  const [done, setDone] = useState(false);

  // A retake leaves the old photo up until the new one is accepted.
  useEffect(() => {
    if (status?.state === 'ready') setVersion(status.version);
  }, [status]);

  useEffect(() => setDone(false), [step]);

  if (!status && !error) return null;

  const shown = status?.state === 'ready' ? status.version : version;
  const rolling = step === 'credits' && !done;
  // Already there after the credits, ahead of the slide with the caption.
  const place = rolling ? 'in-corner' : step === 'photo' ? '' : 'with-caption';
  const finishCredits = () => {
    setDone(true);
    onCreditsDone();
  };
  return (
    <>
      <div className={`group-photo ${place}`} style={{ '--ratio': ratio } as CSSProperties}>
        <img
          className="story-photo"
          src={shown === undefined ? GROUP_PHOTO_DUMMY : groupPhotoApi.imageUrl(shown)}
          alt=""
          onLoad={({ currentTarget: img }) => setRatio(img.naturalWidth / img.naturalHeight)}
        />
      </div>
      {rolling && (
        <>
          <CreditsPhotos />
          <CreditsRoll players={players} onDone={finishCredits} />
        </>
      )}
      {step === 'end' && caption && <h1 className="title group-photo-caption">{caption}</h1>}
    </>
  );
}

interface Props {
  step: 'photo' | 'credits' | 'end';
  caption?: string;
  players: RoomPlayer[];
  onCreditsDone: () => void;
}

export const GROUP_PHOTO_DUMMY = '/images/group-photo-dummy.jpg';
