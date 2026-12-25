import { Controller, Get } from '@nestjs/common';
import { sampleQuestions } from './questions.sample';

@Controller('questions')
export class QuestionsController {
  @Get()
  list() {
    // A top five needs a room full of people to pick from.
    return sampleQuestions.filter((question) => question.type !== 'top_five');
  }
}
