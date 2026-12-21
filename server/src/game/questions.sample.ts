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
    // Typical price per night, roughly, from price comparison sites (Kayak,
    // Momondo, HotelsCombined) in December 2026. They swing a lot by date.
    type: 'rank_order',
    ...texts('hotels'),
    category: 'wonder',
    items: [
      { label: 'Waldorf Astoria', detail: '~€1,000 a night' },
      // Sounds like a pub, is a five-star hotel on the Keizersgracht.
      { label: 'The Dylan', detail: '~€650' },
      { label: 'Pulitzer', detail: '~€500' },
      { label: 'Hotel Okura', detail: '~€400' },
      { label: 'citizenM Amsterdam South', detail: '~€150' },
      { label: 'Hans Brinker', detail: '~€90' },
    ],
    topLabel: 'most expensive',
    bottomLabel: 'cheapest',
    timeLimitSec: 40,
    points: 1000,
  },
]
