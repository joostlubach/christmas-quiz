import { HostRoomView } from '../../types';
import { QuestionText } from '../../components/QuestionText';
import { t } from '../../texts';

// The question on its own while the host reads it out; phones can't answer yet.
export function HostPrompt({ view, onStart }: { view: HostRoomView; onStart?: () => void }) {
  const question = view.question!;
  // The trace_marks photo is for drawing on, on the phones.
  const imageUrl = 'imageUrl' in question && question.type !== 'trace_marks' ? question.imageUrl : undefined;

  return (
    <div className="page">
      <div className="hint">
        {t('host.prompt.header', { number: view.currentQuestionIndex + 1, title: question.title })}
      </div>
      <h1 className="question-text prompt"><QuestionText text={question.playerText ?? question.text} /></h1>
      {imageUrl && <img className="question-image" src={imageUrl} alt="" />}
      {onStart && (
        <button className="btn btn-primary btn-lg" onClick={onStart}>
          {t('host.prompt.start')}
        </button>
      )}
    </div>
  );
}
