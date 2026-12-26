import { PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from 'react';
import { formatPrice } from '../priceMap';
import { BoardTray, TRAY_SCROLL_ZONE } from './BoardTray';
import { useCountdown } from './Countdown';
import { PriceMap, PriceMapPin } from './PriceMap';
import { t } from '../texts';

// Player drags each price from the tray onto a hotel pin. Dropping on a taken
// pin swaps the two prices.
export function PriceMapBoard({
  mapUrl,
  aspectRatio,
  hotels,
  prices,
  startedAt,
  timeLimitSec,
  onSubmit,
}: {
  mapUrl: string;
  aspectRatio: number;
  hotels: PriceMapPin[];
  prices: number[];
  startedAt: number | null;
  timeLimitSec: number;
  // A price index per hotel, -1 for none.
  onSubmit: (assignment: number[]) => void;
}) {
  const [assignment, setAssignment] = useState<(number | null)[]>(() => hotels.map(() => null));
  const [drag, setDrag] = useState<DragState | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const assignmentRef = useRef(assignment);
  const submittedRef = useRef(false);
  const pointerRef = useRef({ x: 0, y: 0 });
  assignmentRef.current = assignment;

  const submit = () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitted(true);
    setDrag(null);
    onSubmit(assignmentRef.current.map((p) => p ?? -1));
  };
  useCountdown(startedAt, timeLimitSec, submit);

  const drop = (state: DragState, x: number, y: number) => {
    const target = document.elementFromPoint(x, y);
    const pinEl = target?.closest<HTMLElement>('[data-hotel-index]');
    let hotel: number | null = null;
    if (pinEl) hotel = Number(pinEl.dataset.hotelIndex);
    else if (target?.closest('[data-price-map]')) hotel = nearestHotel(x, y);
    else if (!target?.closest('[data-price-tray]')) return;
    if (hotel === state.from) return;

    setAssignment((prev) => {
      const next = [...prev];
      if (state.from !== null) next[state.from] = hotel === null ? null : prev[hotel];
      if (hotel !== null) next[hotel] = state.price;
      return next;
    });
  };

  const startDrag = (price: number, from: number | null, e: ReactPointerEvent) => {
    if (submittedRef.current) return;
    e.preventDefault();
    pointerRef.current = { x: e.clientX, y: e.clientY };
    setDrag({ price, from, x: e.clientX, y: e.clientY });
  };

  useEffect(() => {
    if (!drag) return;
    const onMove = (e: PointerEvent) => {
      pointerRef.current = { x: e.clientX, y: e.clientY };
      setDrag((prev) => prev && { ...prev, x: e.clientX, y: e.clientY });
    };
    const onUp = (e: PointerEvent) => {
      drop(drag, e.clientX, e.clientY);
      setDrag(null);
    };
    let frame = requestAnimationFrame(function autoScroll() {
      const { y } = pointerRef.current;
      if (y < EDGE_ZONE) window.scrollBy(0, -SCROLL_SPEED);
      else if (y > window.innerHeight - TRAY_SCROLL_ZONE) window.scrollBy(0, SCROLL_SPEED);
      frame = requestAnimationFrame(autoScroll);
    });
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drag?.price, drag?.from]);

  const tray = prices.map((_, i) => i).filter((i) => !assignment.includes(i));

  return (
    <div className="travel-board tray-board">
      <PriceMap
        mapUrl={mapUrl}
        aspectRatio={aspectRatio}
        hotels={hotels}
        prices={assignment.map((p) => (p === null ? null : prices[p]))}
        draggingHotel={drag?.from}
        onPricePointerDown={submitted ? undefined : (h, e) => startDrag(assignment[h]!, h, e)}
      />

      <BoardTray
        actions={
          !submitted && (
            <button className="btn btn-primary" onClick={submit}>
              {t('boards.priceMap.done')}
            </button>
          )
        }
      >
        <div className="price-tray" data-price-tray>
          {tray.length === 0 && <span className="hint">{t('boards.priceMap.allPlaced')}</span>}
          {tray.map((i) => (
            <div
              key={i}
              className={`price-bubble draggable ${drag?.price === i ? 'dragging' : ''}`}
              onPointerDown={submitted ? undefined : (e) => startDrag(i, null, e)}
            >
              {formatPrice(prices[i])}
            </div>
          ))}
        </div>
      </BoardTray>

      {drag && (
        <div className="price-bubble price-drag-ghost" style={{ left: drag.x, top: drag.y }}>
          {formatPrice(prices[drag.price])}
        </div>
      )}
    </div>
  );
}

interface DragState {
  price: number;
  // Hotel it was picked up from, or null when taken from the tray.
  from: number | null;
  x: number;
  y: number;
}

const EDGE_ZONE = 60;
const SCROLL_SPEED = 8;
const SNAP_DISTANCE = 60;

function nearestHotel(x: number, y: number): number | null {
  let best: number | null = null;
  let bestDistance = SNAP_DISTANCE;
  document.querySelectorAll<HTMLElement>('.price-bubble[data-hotel-index]').forEach((el) => {
    const rect = el.getBoundingClientRect();
    const distance = Math.hypot(rect.left + rect.width / 2 - x, rect.top + rect.height / 2 - y);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = Number(el.dataset.hotelIndex);
    }
  });
  return best;
}
