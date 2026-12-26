import { Controller, Get } from '@nestjs/common';
import { sampleQuestions } from './questions.sample';

@Controller('questions')
export class QuestionsController {
  @Get()
  list() {
    // A top five and a taboo need a room full of people.
    return sampleQuestions.filter((question) => question.type !== 'top_five' && question.type !== 'taboo');
  }
}
