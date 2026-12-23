import { countCorrectSelections } from './room.util';
import { MultiSelectQuestion } from './types';

// Scores the ticked options. `value` is what the reveal counts: right
// checkboxes, or with `perHit`, right ticks less wrong ones.
export function scoreMultiSelect(
  question: Pick<MultiSelectQuestion, 'options' | 'correctIndexes' | 'perHit' | 'allCorrectBonus' | 'points'>,
  selected: number[],
): { value: number; share: number; correct: boolean } {
  const ticked = [...new Set(selected)].filter((i) => i >= 0 && i < question.options.length);
  if (!question.perHit) {
    const total = question.options.length;
    const value = countCorrectSelections(ticked, question.correctIndexes, total);
    return { value, share: value / total, correct: value === total };
  }
  const hits = ticked.filter((i) => question.correctIndexes.includes(i)).length;
  const value = Math.max(0, hits - (ticked.length - hits));
  const correct = hits === question.correctIndexes.length && ticked.length === hits;
  const bonus = question.allCorrectBonus ?? 0;
  const points = ((question.points - bonus) * value) / question.correctIndexes.length + (correct ? bonus : 0);
  return { value, share: points / question.points, correct };
}

// Out of how many `value` counts.
export function multiSelectTotal(question: Pick<MultiSelectQuestion, 'options' | 'correctIndexes' | 'perHit'>): number {
  return question.perHit ? question.correctIndexes.length : question.options.length;
}
