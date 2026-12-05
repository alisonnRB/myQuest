import { Component, inject } from '@angular/core';
import { QuizForm } from './components/quiz-form';
import { QuizView } from './components/quiz-view';
import { QuizStore } from './quiz.store';

@Component({
  selector: 'app-root',
  imports: [QuizForm, QuizView],
  templateUrl: './app.html',
})
export class App {
  protected readonly store = inject(QuizStore);
}
