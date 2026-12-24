import { groupPhotoApi } from '../../api';
import { usePolling } from '../../hooks/usePolling';
import { t } from '../../texts';

// The group photo slide: waits until the photo is accepted at /photo.
export function HostGroupPhoto({ caption }: { caption?: string }) {
  const { data: status } = usePolling(groupPhotoApi.getStatus, 2000, true);

  if (status?.state !== 'ready') {
    const waiting = !status || status.state === 'none';
    return (
      <div className="group-photo-waiting">
        <h1 className="title">{t(waiting ? 'groupPhoto.host.waitingTitle' : 'groupPhoto.host.generatingTitle')}</h1>
        <p className="subtitle">{t(waiting ? 'groupPhoto.host.waitingSubtitle' : 'groupPhoto.host.generating')}</p>
      </div>
    );
  }

  return (
    <>
      <img key={status.version} className="story-photo" src={groupPhotoApi.imageUrl(status.version)} alt="" />
      {caption && <p className="story-caption">{caption}</p>}
    </>
  );
}
