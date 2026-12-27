import { PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from 'react';

// Drags one thing around with a finger or mouse. `onDrop` tells whether it was
// let go over an element matching `target`.
export function useDragOnto(target: string, onDrop: (over: boolean) => void) {
  const [drag, setDrag] = useState<Drag | null>(null);
  const onDropRef = useRef(onDrop);
  onDropRef.current = onDrop;
  const pointerId = drag?.pointerId;

  useEffect(() => {
    if (pointerId === undefined) return;
    const isOver = (e: PointerEvent) =>
      Boolean(document.elementFromPoint(e.clientX, e.clientY)?.closest(target));
    const onMove = (e: PointerEvent) => {
      if (e.pointerId === pointerId) setDrag({ pointerId, x: e.clientX, y: e.clientY, over: isOver(e) });
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      setDrag(null);
      onDropRef.current(isOver(e));
    };
    const onCancel = (e: PointerEvent) => {
      if (e.pointerId === pointerId) setDrag(null);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
    };
  }, [pointerId, target]);

  const start = (e: ReactPointerEvent) => {
    e.preventDefault();
    setDrag({ pointerId: e.pointerId, x: e.clientX, y: e.clientY, over: false });
  };

  return { drag, start };
}

interface Drag {
  pointerId: number;
  x: number;
  y: number;
  over: boolean;
}
