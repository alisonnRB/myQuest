import { Component, inject } from '@angular/core';
import {
  DIFFICULTIES,
  DIFFICULTY_LABELS,
  QUESTION_COUNT,
  TOPIC_MAX_LENGTH,
  TOPIC_MIN_LENGTH,
} from '../../../shared/quiz';
import { QuizStore } from '../quiz.store';

@Component({
  selector: 'app-quiz-form',
  templateUrl: './quiz-form.html',
})
export class QuizForm {
  protected readonly store = inject(QuizStore);
  protected readonly difficulties = DIFFICULTIES;
  protected readonly labels = DIFFICULTY_LABELS;
  protected readonly count = QUESTION_COUNT;
  protected readonly minLength = TOPIC_MIN_LENGTH;
  protected readonly maxLength = TOPIC_MAX_LENGTH;
  protected readonly suggestions = [
    'Revolução Francesa',
    'Fotossíntese',
    'JavaScript',
    'Geografia do Brasil',
    'Sistema solar',
  ];

  protected get valid(): boolean {
    return this.store.topic().trim().length >= TOPIC_MIN_LENGTH;
  }

  protected submit(event: Event): void {
    event.preventDefault();
    if (this.valid) this.store.generate();
  }
}
