import { t } from '../../texts';
import { HostRoomView, TabooView, TopFiveView } from '../../types';

// For questions that come several rounds in a row.
export function roundHeader(view: HostRoomView, { type, round, rounds }: TopFiveView | TabooView): string {
  const key = type === 'taboo' ? 'host.taboo.header' : 'host.topFive.header';
  return t(key, { number: view.currentQuestionIndex + 1, total: view.totalQuestions, round, rounds });
}
