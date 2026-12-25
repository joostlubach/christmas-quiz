// The 1-based slide number, as the Go To box takes it.
export function SlideNumber({ index }: { index: number }) {
  return <div className="slide-number">{index + 1}</div>;
}
