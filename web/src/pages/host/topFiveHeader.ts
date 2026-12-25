import { t } from '../../texts';
import { HostRoomView, TopFiveView } from '../../types';

export function topFiveHeader(view: HostRoomView, { round, rounds }: TopFiveView): string {
  return t('host.topFive.header', { number: view.currentQuestionIndex + 1, total: view.totalQuestions, round, rounds });
}
