import { CREDITS } from '../credits';
import './QuizTitle.css';

// The title card from the collage, as text.
export function QuizTitle() {
  return (
    <h1 className="title quiz-title">
      {CREDITS.title}
      <span className="quiz-title-subtitle">{CREDITS.subtitle}</span>
    </h1>
  );
}
