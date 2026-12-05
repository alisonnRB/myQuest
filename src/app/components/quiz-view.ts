import { Component, computed, inject } from '@angular/core';
import { DIFFICULTY_LABELS } from '../../../shared/quiz';
import { QuizStore } from '../quiz.store';
import { QuestionCard } from './question-card';

@Component({
  selector: 'app-quiz-view',
  imports: [QuestionCard],
  templateUrl: './quiz-view.html',
})
export class QuizView {
  protected readonly store = inject(QuizStore);
  protected readonly labels = DIFFICULTY_LABELS;

  protected readonly message = computed(() => {
    const ratio = this.store.score() / this.store.total();
    if (ratio === 1) return 'Gabaritou! Que tal subir a dificuldade?';
    if (ratio >= 0.7) return 'Muito bem! Falta pouco para dominar o tema.';
    if (ratio >= 0.4) return 'Bom começo. Revise as explicações e tente de novo.';
    return 'Vale revisar o assunto. Leia as explicações e refaça o quiz.';
  });

  protected scrollTo(index: number): void {
    document.getElementById(`question-${index}`)?.scrollIntoView({ block: 'start' });
  }

  protected navClass(index: number): string {
    const answer = this.store.answers()[index];
    if (answer === null || answer === undefined) return 'border-line text-muted hover:border-accent';
    return answer === this.store.quiz()!.questions[index]!.correctIndex
      ? 'border-success bg-success text-night'
      : 'border-wrong bg-wrong text-night';
  }

  protected navLabel(index: number): string {
    const answer = this.store.answers()[index];
    if (answer === null) return `Ir para a pergunta ${index + 1}, não respondida`;
    const right = answer === this.store.quiz()!.questions[index]!.correctIndex;
    return `Ir para a pergunta ${index + 1}, ${right ? 'certa' : 'errada'}`;
  }
}
