import { groupPhotoApi } from '../../api';
import { usePolling } from '../../hooks/usePolling';
import { t } from '../../texts';

// The group photo slide: waits for the photo from /photo, shows the
// original while Gemini works on it, then Gemini's version.
export function HostGroupPhoto({ caption }: { caption?: string }) {
  const { data: status } = usePolling(groupPhotoApi.getStatus, 2000, true);

  if (!status || status.state === 'none') {
    return (
      <div className="group-photo-waiting">
        <h1 className="title">{t('groupPhoto.host.waitingTitle')}</h1>
        <p className="subtitle">{t('groupPhoto.host.waitingSubtitle')}</p>
      </div>
    );
  }

  const generating = status.state === 'generating';
  return (
    <>
      <div className="group-photo-frame">
        <img
          key={status.version}
          className={`story-photo ${generating ? 'developing' : ''}`}
          src={groupPhotoApi.imageUrl(status.version)}
          alt=""
        />
        {generating && <div className="group-photo-magic">{t('groupPhoto.host.generating')}</div>}
      </div>
      {caption && <p className="story-caption">{caption}</p>}
    </>
  );
}
