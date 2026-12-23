import { HostRoomView } from '../../types';
import { t } from '../../texts';

// An act's title slide.
export function HostCategory({ view, onNext }: { view: HostRoomView; onNext?: () => void }) {
  return (
    <div className="page">
      <h1 className="title act-title">{view.category!.title}</h1>
      {onNext && (
        <button className="btn btn-primary btn-lg" onClick={onNext}>
          {t('host.category.next')}
        </button>
      )}
    </div>
  );
}
