import './SwipeStamp.css';

// The side a card is being dragged to, stamped on it: solid once letting go counts.
export function SwipeStamp({
  dx,
  threshold,
  sides,
}: {
  dx: number;
  threshold: number;
  sides: [string, string];
}) {
  if (dx === 0) return null;
  return (
    <span
      className={`swipe-stamp ${dx < 0 ? 'left' : 'right'}`}
      style={{ opacity: Math.min(Math.abs(dx) / threshold, 1) }}
    >
      {dx < 0 ? sides[0] : sides[1]}
    </span>
  );
}
