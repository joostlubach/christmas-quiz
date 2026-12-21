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
    // Typical price per night from price comparison sites, December 2026.
    type: 'price_map',
    ...texts('hotels'),
    category: 'wonder',
    mapUrl: '/images/amsterdam-map.svg',
    aspectRatio: 0.9,
    hotels: [
      { name: 'Pulitzer', price: 500, x: 0.116, y: 0.31 },
      { name: 'The Dylan', price: 650, x: 0.29, y: 0.38 },
      { name: 'Waldorf Astoria', price: 1000, x: 0.666, y: 0.323 },
      { name: 'Hans Brinker', price: 90, x: 0.5, y: 0.475 },
      { name: 'Hotel Okura', price: 400, x: 0.678, y: 0.775 },
      { name: 'citizenM South', price: 150, x: 0.4, y: 0.88 },
    ],
    timeLimitSec: 45,
    points: 1000,
  },
]
