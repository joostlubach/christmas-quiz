import { t } from '../../texts';

// Top right on a question that has answers.
export function RestartQuestion({ onRestart }: { onRestart: () => void }) {
  return (
    <button className="btn btn-gold" onClick={onRestart}>
      {t('host.question.restart')}
    </button>
  );
}
