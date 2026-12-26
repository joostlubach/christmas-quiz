import { customAlphabet } from 'nanoid';

const TOKEN_ALPHABET = '23456789abcdefghjkmnpqrstuvwxyz';
const generateToken = customAlphabet(TOKEN_ALPHABET, 24);

export function newToken(): string {
  return generateToken();
}

export function scoreForAnswer(points: number, timeLimitSec: number, elapsedMs: number): number {
  const timeLimitMs = timeLimitSec * 1000;
  const ratio = Math.max(0, Math.min(1, elapsedMs / timeLimitMs));
  return Math.round(points * (1 - ratio * MAX_TIME_PENALTY));
}

// The share of the points lost at the wire. The same as in web/src/scoring.ts.
const MAX_TIME_PENALTY = 0.25;

// Counts correctly-set checkboxes across all options -- leaving a wrong
// option unchecked counts as correct too.
export function countCorrectSelections(selected: number[], correctIndexes: number[], optionCount: number): number {
  let count = 0;
  for (let i = 0; i < optionCount; i++) {
    if (selected.includes(i) === correctIndexes.includes(i)) count++;
  }
  return count;
}

export function isCorrectOption(correctIndex: number | number[], option: number): boolean {
  return Array.isArray(correctIndex) ? correctIndex.includes(option) : option === correctIndex;
}

// Labels of a rank_order question as phones show them: alphabetically.
export function rankOptions(items: { label: string }[]): string[] {
  return items.map((item) => item.label).sort((a, b) => a.localeCompare(b));
}

// Share of credit (0-1) for putting the items in this order: per item, 1 in
// the right place, 0.5 one place off. `order` holds indexes into rankOptions.
export function scoreRank(order: number[], items: { label: string }[]): { share: number; exact: number } {
  const options = rankOptions(items);
  let sum = 0;
  let exact = 0;
  items.forEach((item, correctPlace) => {
    const place = order.findIndex((i) => options[i] === item.label);
    if (place === -1) return;
    const off = Math.abs(place - correctPlace);
    if (off === 0) exact++;
    sum += off === 0 ? 1 : off === 1 ? 0.5 : 0;
  });
  return { share: items.length ? sum / items.length : 0, exact };
}
