import { PointerEvent as ReactPointerEvent, ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';
import './SortableTray.css';

// Items in a grid inside a board's tray. Drag one to move it, tap it to take it out.
export function SortableTray<T extends TrayItem>({
  items,
  locked,
  className,
  onChange,
  renderItem,
  children,
}: {
  items: T[];
  locked: boolean;
  className: string;
  onChange: (items: T[]) => void;
  renderItem: (item: T) => ReactNode;
  // Extra <li>s after the items, which can't be dragged.
  children?: ReactNode;
}) {
  const [drag, setDrag] = useState<Drag | null>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const itemsRef = useRef(items);
  const movedRef = useRef(false);
  // Where each item was drawn before a change, to slide it to its new place.
  const lastSpots = useRef(new Map<number, Spot>());
  itemsRef.current = items;

  useLayoutEffect(() => {
    const spots = new Map<number, Spot>();
    slotsOf(listRef.current, items.length).forEach((el, i) => {
      const { id } = items[i];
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
  }, [items]);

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

      const current = itemsRef.current;
      const from = current.findIndex((s) => s.id === drag.id);
      if (from === -1) return;
      const rect = list.getBoundingClientRect();
      const left = e.clientX - rect.left - drag.grabX;
      const top = e.clientY - rect.top - drag.grabY;
      const slots = slotsOf(list, current.length);
      const to = nearestSlot(slots, left, top);
      if (to !== from) {
        const next = current.filter((s) => s.id !== drag.id);
        next.splice(to, 0, current[from]);
        itemsRef.current = next;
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
    onChange(items.filter((s) => s.id !== id));
  };

  return (
    <ol className={`sortable-tray ${className}`} ref={listRef}>
      {items.map((item) => {
        const offset = drag?.id === item.id ? drag.offset : null;
        return (
          <li
            key={item.id}
            className={offset ? 'dragging' : ''}
            style={offset ? { transform: `translate(${offset.x}px, ${offset.y}px)` } : undefined}
          >
            <button disabled={locked} onPointerDown={(e) => startDrag(item.id, e)} onClick={() => remove(item.id)}>
              {renderItem(item)}
            </button>
          </li>
        );
      })}
      {children}
    </ol>
  );
}

export interface TrayItem {
  id: number;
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
  // Where in the item it was picked up.
  grabX: number;
  grabY: number;
  // Null until the finger has moved enough to be more than a tap.
  offset: Spot | null;
}

const DRAG_THRESHOLD = 6;

function slotsOf(list: HTMLElement | null, count: number): HTMLElement[] {
  return list ? (Array.from(list.children).slice(0, count) as HTMLElement[]) : [];
}

function nearestSlot(slots: HTMLElement[], left: number, top: number): number {
  const distances = slots.map((el) => Math.hypot(el.offsetLeft - left, el.offsetTop - top));
  return distances.indexOf(Math.min(...distances));
}
