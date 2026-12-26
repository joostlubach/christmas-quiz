import { PointerEvent as ReactPointerEvent, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { RouteStepIcon } from './RouteStepIcon';

// The route so far, as icons. Drag one to move it, tap it to take it out.
export function RouteTray({
  steps,
  route,
  locked,
  onChange,
}: {
  steps: string[];
  route: TrayStep[];
  locked: boolean;
  onChange: (route: TrayStep[]) => void;
}) {
  const [drag, setDrag] = useState<Drag | null>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const routeRef = useRef(route);
  const movedRef = useRef(false);
  // Where each step was drawn before a change, to slide it to its new place.
  const lastSpots = useRef(new Map<number, Spot>());
  routeRef.current = route;

  useLayoutEffect(() => {
    const spots = new Map<number, Spot>();
    slotsOf(listRef.current).forEach((el, i) => {
      const { id } = route[i];
      const spot = { x: el.offsetLeft, y: el.offsetTop };
      const before = lastSpots.current.get(id);
      if (before && (before.x !== spot.x || before.y !== spot.y) && id !== drag?.id) {
        el.animate(
          [{ transform: `translate(${before.x - spot.x}px, ${before.y - spot.y}px)` }, { transform: 'none' }],
          { duration: 180, easing: 'ease-out' },
        );
      }
      spots.set(id, spot);
    });
    lastSpots.current = spots;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route]);

  const startDrag = (id: number, e: ReactPointerEvent<HTMLElement>) => {
    movedRef.current = false;
    if (locked || drag || e.button !== 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setDrag({
      id,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      grabX: e.clientX - rect.left,
      grabY: e.clientY - rect.top,
      offset: null,
    });
  };

  useEffect(() => {
    if (!drag) return;
    const onMove = (e: PointerEvent) => {
      const list = listRef.current;
      if (e.pointerId !== drag.pointerId || !list) return;
      if (!movedRef.current && Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) < DRAG_THRESHOLD) return;
      movedRef.current = true;

      const current = routeRef.current;
      const from = current.findIndex((s) => s.id === drag.id);
      if (from === -1) return;
      const rect = list.getBoundingClientRect();
      const left = e.clientX - rect.left - drag.grabX;
      const top = e.clientY - rect.top - drag.grabY;
      const slots = slotsOf(list);
      const to = nearestSlot(slots, left, top);
      if (to !== from) {
        const next = current.filter((s) => s.id !== drag.id);
        next.splice(to, 0, current[from]);
        routeRef.current = next;
        onChange(next);
      }
      setDrag({ ...drag, offset: { x: left - slots[to].offsetLeft, y: top - slots[to].offsetTop } });
    };
    const onEnd = (e: PointerEvent) => {
      if (e.pointerId === drag.pointerId) setDrag(null);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
    };
  }, [drag, onChange]);

  // Time can run out mid-drag.
  useEffect(() => {
    if (locked) setDrag(null);
  }, [locked]);

  const remove = (id: number) => {
    // A drag ends in a click too.
    if (locked || movedRef.current) return;
    onChange(route.filter((s) => s.id !== id));
  };

  return (
    <ol className="route-tray-list" ref={listRef}>
      {route.map(({ id, step }) => {
        const offset = drag?.id === id ? drag.offset : null;
        return (
          <li
            key={id}
            className={offset ? 'dragging' : ''}
            style={offset ? { transform: `translate(${offset.x}px, ${offset.y}px)` } : undefined}
          >
            <button disabled={locked} onPointerDown={(e) => startDrag(id, e)} onClick={() => remove(id)}>
              <RouteStepIcon step={steps[step]} />
            </button>
          </li>
        );
      })}
    </ol>
  );
}

export interface TrayStep {
  // Tells apart steps that are used more than once.
  id: number;
  step: number;
}

interface Spot {
  x: number;
  y: number;
}

interface Drag {
  id: number;
  pointerId: number;
  startX: number;
  startY: number;
  // Where in the icon it was picked up.
  grabX: number;
  grabY: number;
  // Null until the finger has moved enough to be more than a tap.
  offset: Spot | null;
}

const DRAG_THRESHOLD = 6;

function slotsOf(list: HTMLElement | null): HTMLElement[] {
  return list ? (Array.from(list.children) as HTMLElement[]) : [];
}

function nearestSlot(slots: HTMLElement[], left: number, top: number): number {
  const distances = slots.map((el) => Math.hypot(el.offsetLeft - left, el.offsetTop - top));
  return distances.indexOf(Math.min(...distances));
}
