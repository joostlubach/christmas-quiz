import { QuestionInput } from '../../types';
import { TryResult } from './QuestionTry';

export function QuestionNavigator({
  questions,
  index,
  results,
  totalScore,
  onGoTo,
  onRestart,
}: {
  questions: QuestionInput[];
  index: number;
  results: Record<number, TryResult>;
  totalScore: number;
  onGoTo: (index: number) => void;
  onRestart: () => void;
}) {
  return (
    <div className="questions-nav">
      <button className="btn" disabled={index === 0} onClick={() => onGoTo(index - 1)}>
        ◀
      </button>
      <select value={index} onChange={(e) => onGoTo(Number(e.target.value))}>
        {questions.map((q, i) => (
          <option key={i} value={i}>
            {resultMark(results[i])} {i + 1}. {q.title}
          </option>
        ))}
      </select>
      <button className="btn" disabled={index === questions.length - 1} onClick={() => onGoTo(index + 1)}>
        ▶
      </button>
      <button className="btn btn-gold" onClick={onRestart}>
        ↻
      </button>
      <div className="questions-score">{totalScore} pts</div>
    </div>
  );
}

function resultMark(result: TryResult | undefined) {
  if (!result) return '·';
  return result.correct ? '✅' : '❌';
}
