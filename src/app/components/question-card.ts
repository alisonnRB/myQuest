import { Component, input, output } from '@angular/core';
import { Question } from '../../../shared/quiz';

type State = 'open' | 'right' | 'wrong' | 'other';

const OPTION_CLASSES: Record<State, string> = {
  open: 'border-line bg-raised hover:border-accent',
  right: 'border-success bg-success/15',
  wrong: 'border-wrong bg-wrong/15',
  other: 'border-line/50 text-muted',
};

const BADGE_CLASSES: Record<State, string> = {
  open: 'bg-accent text-night',
  right: 'bg-success text-night',
  wrong: 'bg-wrong text-night',
  other: 'bg-raised text-muted',
};

@Component({
  selector: 'app-question-card',
  templateUrl: './question-card.html',
})
export class QuestionCard {
  readonly question = input.required<Question>();
  readonly number = input.required<number>();
  readonly total = input.required<number>();
  readonly answer = input.required<number | null>();
  readonly choose = output<number>();

  protected readonly letters = 'ABCD';
  protected readonly optionClasses = OPTION_CLASSES;
  protected readonly badgeClasses = BADGE_CLASSES;

  protected state(option: number): State {
    if (this.answer() === null) return 'open';
    if (option === this.question().correctIndex) return 'right';
    return option === this.answer() ? 'wrong' : 'other';
  }
}
