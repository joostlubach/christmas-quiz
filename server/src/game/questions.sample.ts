import { texts } from './question-texts'
import { DistributiveOmit, Question } from './types'

// The quiz, in running order. Wording lives in question-texts.yaml: spread
// `...texts('key')` into a question (import it from './question-texts').
//
// Example:
//   {
//     type: 'multiple_choice',
//     ...texts('reindeer'),
//     category: 'wonder',
//     options: ['Rudolph', 'Blitzen', 'Comet', 'Dancer'],
//     correctIndex: 0,
//     timeLimitSec: 20,
//     points: 1000,
//   },
export const sampleQuestions: DistributiveOmit<Question, 'id'>[] = [
  {
    // Booking.com, cheapest double for 2 adults, night of 25 to 26 December 2026, checked 21 December.
    // Positions from tools/make-map.py.
    type: 'price_map',
    ...texts('hotels'),
    category: 'wonder',
    mapUrl: '/images/amsterdam-map.jpg',
    aspectRatio: 0.6413,
    hotels: [
      { name: 'Pulitzer', price: 457, x: 0.344, y: 0.117 },
      { name: 'The Dylan', price: 758, x: 0.357, y: 0.206 },
      { name: 'Waldorf Astoria', price: 908, x: 0.665, y: 0.32 },
      { name: 'Hans Brinker', price: 109, x: 0.456, y: 0.347 },
      { name: 'Hotel Okura', price: 277, x: 0.576, y: 0.722 },
      { name: 'citizenM South', price: 98, x: 0.166, y: 0.89 },
    ],
    timeLimitSec: 45,
    points: 1000,
  },
]
