import { DistributiveOmit, Question } from './types'

// The quiz, in running order. Wording lives in question-texts.yaml: spread
// `...texts('key')` into a question (import it from './question-texts').
//
// Example:
//   {
//     type: 'multiple_choice',
//     ...texts('reindeer'),
//     category: 'trivia',
//     options: ['Rudolph', 'Blitzen', 'Comet', 'Dancer'],
//     correctIndex: 0,
//     timeLimitSec: 20,
//     points: 1000,
//   },
export const sampleQuestions: DistributiveOmit<Question, 'id'>[] = []
