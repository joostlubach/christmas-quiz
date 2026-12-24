import { HostRoomView } from '../../types';
import { t } from '../../texts';

// Just the question's number and title, while the host reads out the long prompt; phones say "look at the screen".
export function HostIntro({ view, onStart }: { view: HostRoomView; onStart?: () => void }) {
  return (
    <div className="page">
      <div className="intro-header">
        <div className="hint">{t('host.intro.header', { number: view.currentQuestionIndex + 1 })}</div>
      </div>
      <h1 className="title">{view.question!.title}</h1>
      {onStart && (
        <button className="btn btn-primary btn-lg" onClick={onStart}>
          {t('host.intro.start')}
        </button>
      )}
    </div>
  );
}
