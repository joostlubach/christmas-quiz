import { useEffect } from 'react';
import { groupPhotoApi } from '../../api';
import { usePolling } from '../../hooks/usePolling';
import { preloadGroupPhoto } from '../../preloadImages';
import { t } from '../../texts';

// While the group photo is taken and made, until it's accepted at /photo.
export function HostGroupPhotoWaiting() {
  const { data: status } = usePolling(groupPhotoApi.getStatus, 2000, true);
  useEffect(() => {
    if (status?.state === 'ready') preloadGroupPhoto(status.version);
  }, [status]);

  const state = !status || status.state === 'none' ? 'waiting' : status.state === 'ready' ? 'ready' : 'generating';

  return (
    <div className="group-photo-waiting">
      <h1 className="title">{t(TITLES[state])}</h1>
      <p className="subtitle">{t(SUBTITLES[state])}</p>
    </div>
  );
}

const TITLES = {
  waiting: 'groupPhoto.host.waitingTitle',
  generating: 'groupPhoto.host.generatingTitle',
  ready: 'groupPhoto.host.readyTitle',
};

const SUBTITLES = {
  waiting: 'groupPhoto.host.waitingSubtitle',
  generating: 'groupPhoto.host.generating',
  ready: 'groupPhoto.host.readySubtitle',
};
