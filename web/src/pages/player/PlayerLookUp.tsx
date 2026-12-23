import { t } from '../../texts';

// Everything but answering happens on the big screen.
export function PlayerLookUp() {
  return (
    <div className="page">
      <h1 className="title">{t('player.lookUp.title')}</h1>
    </div>
  );
}
