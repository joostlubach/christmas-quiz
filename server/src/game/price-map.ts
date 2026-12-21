// The prices players can drag, cheapest first. Answers are indexes into this.
export function priceOptions(hotels: { price: number }[]): number[] {
  return hotels.map((hotel) => hotel.price).sort((a, b) => a - b);
}

// How many hotels got their own price. `assignment` holds a price index per hotel, -1 for none.
export function countCorrectPrices(assignment: number[], hotels: { price: number }[]): number {
  const options = priceOptions(hotels);
  return hotels.filter((hotel, h) => options[assignment[h]] === hotel.price).length;
}
