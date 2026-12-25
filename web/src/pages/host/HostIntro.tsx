import { HostRoomView } from '../../types';
import { t } from '../../texts';
import { topFiveHeader } from './topFiveHeader';

// Just the question's number and title, while the host reads out the long prompt; phones say "look at the screen".
export function HostIntro({ view, onStart }: { view: HostRoomView; onStart?: () => void }) {
  const question = view.question!;
  return (
    <div className="page">
      <div className="intro-header">
        <div className="hint">
          {question.type === 'top_five'
            ? topFiveHeader(view, question)
            : t('host.intro.header', { number: view.currentQuestionIndex + 1 })}
        </div>
      </div>
      <h1 className="title">{question.title}</h1>
      {onStart && (
        <button className="btn btn-primary btn-lg" onClick={onStart}>
          {t('host.intro.start')}
        </button>
      )}
    </div>
  );
}
