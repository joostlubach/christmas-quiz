import { QuestionText } from '../../components/QuestionText';
import { t } from '../../texts';
import { HostRoomView } from '../../types';
import { CorrectTally } from './CorrectTally';
import { ClosestGuesses } from './ClosestGuesses';
import { RestartQuestion } from './RestartQuestion';

// A taboo's results: only how many said yes. There's no way to look up a player's answer here.
export function HostTaboo({ view, onRestart }: { view: HostRoomView; onRestart: () => void }) {
  const question = view.question!;
  const [yes = 0, no = 0] = view.optionCounts;

  return (
    <div className="page">
      {view.guesses.length > 0 && (
        <div className="question-restart">
          <RestartQuestion onRestart={onRestart} />
        </div>
      )}
      <h1 className="question-text"><QuestionText text={question.playerText ?? question.text} /></h1>
      <p className="title">{t('host.taboo.saidYes', { count: yes, total: yes + no })}</p>
      {/* Below zero is no guess. */}
      <ClosestGuesses correctNumber={yes} guesses={view.guesses.filter((g) => g.value >= 0)} />
      <CorrectTally guesses={view.guesses} partialCredit />
    </div>
  );
}
