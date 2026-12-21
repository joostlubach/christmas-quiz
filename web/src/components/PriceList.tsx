import { formatPrice } from '../priceMap';

// The hotels with their real price, next to the map at the reveal.
export function PriceList({
  hotels,
  prices,
  extras,
  marks,
}: {
  hotels: { name: string }[];
  prices: number[];
  extras?: string[];
  marks?: ('right' | 'wrong' | null)[];
}) {
  const order = hotels.map((_, h) => h).sort((a, b) => prices[b] - prices[a]);
  return (
    <ol className="tally-list price-list">
      {order.map((h) => (
        <li key={h} className={marks?.[h] === 'right' ? 'correct' : marks?.[h] === 'wrong' ? 'dimmed' : ''}>
          <div className="tally-row">
            <span>
              <span className="price-bubble">{formatPrice(prices[h])}</span> {hotels[h].name}
            </span>
            {extras && <span>{extras[h]}</span>}
          </div>
        </li>
      ))}
    </ol>
  );
}
