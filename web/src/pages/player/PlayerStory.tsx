import { t } from '../../texts';

export function PlayerStory() {
  return (
    <div className="page">
      <h1 className="title">{t('player.story.title')}</h1>
      <p className="subtitle">{t('player.story.subtitle')}</p>
    </div>
  );
}
