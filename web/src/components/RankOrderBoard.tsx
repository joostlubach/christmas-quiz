import { PointerEvent as ReactPointerEvent, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BoardTray, TRAY_SCROLL_ZONE } from './BoardTray';
import { useCountdown } from './Countdown';
import { t } from '../texts';

// Player drags the options into order, first place on top. They start out
// alphabetically; whatever the order is when time runs out counts.
export function RankOrderBoard({
  options,
  topLabel,
  bottomLabel,
  startedAt,
  timeLimitSec,
  onSubmit,
}: {
  options: string[];
  topLabel: string;
  bottomLabel: string;
  startedAt: number | null;
  timeLimitSec: number;
  onSubmit: (order: number[]) => void;
}) {
  const [order, setOrder] = useState<number[]>(() => options.map((_, i) => i));
  const [submitted, setSubmitted] = useState(false);
  const [drag, setDrag] = useState<{ item: number; offset: number } | null>(null);
  const orderRef = useRef(order);
  const submittedRef = useRef(false);
  const listRef = useRef<HTMLDivElement>(null);
  // Page y (clientY + scroll) where the dragged item would sit with no offset.
  const anchorRef = useRef(0);
  const pointerYRef = useRef(0);
  const dragItemRef = useRef<number | null>(null);
  // Where each item was drawn before a reorder, to slide it to its new place.
  const lastTops = useRef(new Map<number, number>());
  orderRef.current = order;

  const submit = () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    dragItemRef.current = null;
    setSubmitted(true);
    setDrag(null);
    onSubmit(orderRef.current);
  };
  useCountdown(startedAt, timeLimitSec, submit);

  // Slide the items that moved out of the way (not the dragged one).
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    list.querySelectorAll<HTMLElement>('[data-rank-item]').forEach((el) => {
      const item = Number(el.dataset.rankItem);
      const top = el.offsetTop;
      const before = lastTops.current.get(item);
      if (before !== undefined && before !== top && item !== dragItemRef.current) {
        el.animate([{ transform: `translateY(${before - top}px)` }, { transform: 'translateY(0)' }], {
          duration: 180,
          easing: 'ease-out',
        });
      }
      lastTops.current.set(item, top);
    });
  }, [order]);

  // Moves the dragged item past neighbours once the finger is over them.
  const follow = () => {
    const item = dragItemRef.current;
    const list = listRef.current;
    if (item === null || !list) return;
    const pageY = pointerYRef.current + window.scrollY;
    let offset = pageY - anchorRef.current;
    const els = list.querySelectorAll<HTMLElement>('[data-rank-item]');
    const step = els.length > 1 ? els[1].offsetTop - els[0].offsetTop : 1;
    const current = orderRef.current;
    const from = current.indexOf(item);
    const to = Math.max(0, Math.min(current.length - 1, from + Math.round(offset / step)));
    if (to !== from) {
      const next = current.filter((i) => i !== item);
      next.splice(to, 0, item);
      orderRef.current = next;
      setOrder(next);
      anchorRef.current += (to - from) * step;
      offset = pageY - anchorRef.current;
    }
    setDrag({ item, offset });
  };

  const startDrag = (item: number, e: ReactPointerEvent<HTMLElement>) => {
    if (submittedRef.current) return;
    e.preventDefault();
    dragItemRef.current = item;
    pointerYRef.current = e.clientY;
    anchorRef.current = e.clientY + window.scrollY;
    setDrag({ item, offset: 0 });
  };

  useEffect(() => {
    if (drag === null) return;
    const onMove = (e: PointerEvent) => {
      pointerYRef.current = e.clientY;
      follow();
    };
    const onUp = () => {
      dragItemRef.current = null;
      setDrag(null);
    };
    // Scroll the page while the finger is near the top or bottom edge, so
    // every place can be reached on a small screen.
    let frame = requestAnimationFrame(function autoScroll() {
      const y = pointerYRef.current;
      const speed = y < EDGE_ZONE ? -SCROLL_SPEED : y > window.innerHeight - TRAY_SCROLL_ZONE ? SCROLL_SPEED : 0;
      if (speed) {
        window.scrollBy(0, speed);
        follow();
      }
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
  }, [drag?.item]);

  return (
    <div className="multi-select-board rank-order-board tray-board">
      <div className="hint">{t('boards.rankOrder.top', { label: topLabel })}</div>
      <div className="multi-select-list rank-order-list" ref={listRef}>
        {order.map((item, place) => {
          const dragging = drag?.item === item;
          return (
            <div
              key={item}
              data-rank-item={item}
              className={`multi-select-option rank-order-item${dragging ? ' dragging' : ''}${submitted ? ' locked' : ''}`}
              style={dragging ? { transform: `translateY(${drag.offset}px)` } : undefined}
              onPointerDown={(e) => startDrag(item, e)}
            >
              <span className="rank-number">{place + 1}</span>
              <span className="rank-order-label">{options[item]}</span>
              {!submitted && <span className="rank-order-grip">☰</span>}
            </div>
          );
        })}
      </div>
      <div className="hint">{t('boards.rankOrder.bottom', { label: bottomLabel, place: options.length })}</div>

      {!submitted && (
        <BoardTray
          actions={
            <button className="btn btn-primary" onClick={submit}>
              {t('boards.rankOrder.done')}
            </button>
          }
        />
      )}
    </div>
  );
}

const EDGE_ZONE = 70;
const SCROLL_SPEED = 8;
