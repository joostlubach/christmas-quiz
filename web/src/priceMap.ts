// Mirrors server/src/game/price-map.ts.
export function priceOptions(hotels: { price: number }[]): number[] {
  return hotels.map((hotel) => hotel.price).sort((a, b) => a - b);
}

export function countCorrectPrices(assignment: number[], hotels: { price: number }[]): number {
  const options = priceOptions(hotels);
  return hotels.filter((hotel, h) => options[assignment[h]] === hotel.price).length;
}

export function formatPrice(euros: number): string {
  return `€${euros.toLocaleString('en-US')}`;
}
