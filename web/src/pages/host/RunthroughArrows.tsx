import { useEffect, useRef } from 'react';

// The runthrough's navigation: < and > in the bottom corner, or the arrow keys.
export function RunthroughArrows({ onBack, onForward }: { onBack: () => void; onForward: () => void }) {
  const handlers = useRef({ onBack, onForward });
  handlers.current = { onBack, onForward };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowLeft') handlers.current.onBack();
      else if (e.key === 'ArrowRight') handlers.current.onForward();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="runthrough-arrows">
      <button onClick={onBack} aria-label="Back">
        <Chevron points="15 5 8 12 15 19" />
      </button>
      <button onClick={onForward} aria-label="Forward">
        <Chevron points="9 5 16 12 9 19" />
      </button>
    </div>
  );
}

function Chevron({ points }: { points: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
      <polyline points={points} />
    </svg>
  );
}
