import { PointerEvent } from 'react';
import { formatPrice } from '../priceMap';

// A Booking.com-style map with a price pin per hotel. No names: knowing which
// pin is which hotel is part of the question. Each pin is a drop target
// (`data-hotel-index`) for PriceMapBoard.
export function PriceMap({
  mapUrl,
  aspectRatio,
  hotels,
  prices,
  large,
  marks,
  notes,
  draggingHotel,
  onPricePointerDown,
}: {
  mapUrl: string;
  aspectRatio: number;
  hotels: PriceMapPin[];
  // The price shown on each hotel's pin, if any.
  prices: (number | null)[];
  large?: boolean;
  marks?: ('right' | 'wrong' | null)[];
  notes?: (string | null)[];
  draggingHotel?: number | null;
  onPricePointerDown?: (hotel: number, e: PointerEvent) => void;
}) {
  return (
    <div
      className={`price-map ${large ? 'large' : ''}`}
      style={{
        aspectRatio: String(aspectRatio),
        width: `min(100%, calc(var(--map-height, ${large ? 70 : 58}vh) * ${aspectRatio}))`,
        backgroundImage: `url(${mapUrl})`,
      }}
      data-price-map
    >
      {hotels.map((hotel, h) => {
        const price = prices[h];
        return (
          <div key={hotel.name} className="price-pin" style={{ left: `${hotel.x * 100}%`, top: `${hotel.y * 100}%` }}>
            <div
              data-hotel-index={h}
              className={[
                'price-bubble',
                price === null ? 'empty' : '',
                marks?.[h] ?? '',
                onPricePointerDown && price !== null ? 'draggable' : '',
                draggingHotel === h ? 'dragging' : '',
              ].join(' ')}
              onPointerDown={onPricePointerDown && price !== null ? (e) => onPricePointerDown(h, e) : undefined}
            >
              {price === null ? '€ ?' : formatPrice(price)}
            </div>
            {notes?.[h] && <div className="price-pin-name">{notes[h]}</div>}
          </div>
        );
      })}
      <span className="price-map-credit">© OpenStreetMap contributors</span>
    </div>
  );
}

export interface PriceMapPin {
  name: string;
  x: number;
  y: number;
}
