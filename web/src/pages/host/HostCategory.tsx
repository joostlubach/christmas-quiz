import { t } from '../../texts';
import { HostRoomView } from '../../types';

// An act's title slide, or the one that ends it.
export function HostCategory({ view }: { view: HostRoomView }) {
  const { title } = view.category!;
  const ended = view.deck[view.deckIndex]?.kind === 'act-end';

  return (
    <div className="page">
      <h1 key={view.deckIndex} className="title act-title">
        {ended ? t('host.actEnd', { act: title }) : title}
      </h1>
    </div>
  );
}
