import { RoomStatus } from '../../types';

// The 1-based slide number, as the Go To box takes it, and a question's part: 7a, 7b or 7c.
export function SlideNumber({ index, status }: { index: number; status: RoomStatus }) {
  return (
    <div className="slide-number">
      {index + 1}
      {PARTS[status]}
    </div>
  );
}

const PARTS: Partial<Record<RoomStatus, string>> = { intro: 'a', question: 'b', reveal: 'c' };
