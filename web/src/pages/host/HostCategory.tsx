import { HostRoomView } from '../../types';

// An act's title slide.
export function HostCategory({ view }: { view: HostRoomView }) {
  return (
    <div className="page">
      <h1 className="title act-title">{view.category!.title}</h1>
    </div>
  );
}
