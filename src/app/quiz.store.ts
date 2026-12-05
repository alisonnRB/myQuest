import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { ApiErrorBody, Difficulty, DIFFICULTIES, Quiz } from '../../shared/quiz';

export const STORAGE_KEY = 'myquest:v2';

interface Saved {
  quiz: Quiz;
  /** Alternativa escolhida em cada pergunta; null se ainda não respondida. */
  answers: (number | null)[];
}

@Injectable({ providedIn: 'root' })
export class QuizStore {
  private readonly http = inject(HttpClient);
  private request?: Subscription;
  private readonly saved = load();

  readonly quiz = signal<Quiz | null>(this.saved?.quiz ?? null);
  readonly answers = signal<(number | null)[]>(this.saved?.answers ?? []);
  readonly view = signal<'form' | 'quiz'>(this.saved ? 'quiz' : 'form');
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  // Ficam aqui para o formulário não perder o que foi digitado.
  readonly topic = signal(this.saved?.quiz.topic ?? '');
  readonly difficulty = signal<Difficulty>(this.saved?.quiz.difficulty ?? DIFFICULTIES[0]);

  readonly total = computed(() => this.quiz()?.questions.length ?? 0);
  readonly answered = computed(() => this.answers().filter((a) => a !== null).length);
  readonly score = computed(() => {
    const answers = this.answers();
    return this.quiz()?.questions.filter((q, i) => q.correctIndex === answers[i]).length ?? 0;
  });
  readonly finished = computed(() => this.total() > 0 && this.answered() === this.total());

  generate(): void {
    const topic = this.topic().trim();
    if (!topic || this.loading()) return;

    this.loading.set(true);
    this.error.set(null);
    this.request = this.http
      .post<Quiz>('/api/quiz', { topic, difficulty: this.difficulty() })
      .subscribe({
        next: (quiz) => {
          this.loading.set(false);
          this.quiz.set(quiz);
          this.answers.set(quiz.questions.map(() => null));
          this.view.set('quiz');
          this.save();
          window.scrollTo({ top: 0 });
        },
        error: (error: HttpErrorResponse) => {
          this.loading.set(false);
          this.error.set(errorMessage(error));
        },
      });
  }

  cancel(): void {
    this.request?.unsubscribe();
    this.loading.set(false);
  }

  answer(question: number, option: number): void {
    if (this.answers()[question] !== null) return;
    this.answers.update((answers) => answers.map((a, i) => (i === question ? option : a)));
    this.save();
  }

  restart(): void {
    this.answers.update((answers) => answers.map(() => null));
    this.save();
    window.scrollTo({ top: 0 });
  }

  show(view: 'form' | 'quiz'): void {
    this.error.set(null);
    this.view.set(view);
    window.scrollTo({ top: 0 });
  }

  private save(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ quiz: this.quiz(), answers: this.answers() }));
    } catch {
      // Armazenamento cheio ou bloqueado: o quiz continua funcionando, só não é salvo.
    }
  }
}

function load(): Saved | null {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Saved | null;
    const valid = data?.quiz?.questions?.length && data.answers?.length === data.quiz.questions.length;
    return valid ? data : null;
  } catch {
    return null;
  }
}

function errorMessage(error: HttpErrorResponse): string {
  const body = error.error as Partial<ApiErrorBody> | null;
  return (
    body?.error?.message ??
    'Não foi possível falar com o servidor. Se ele estava parado, pode levar até um minuto para acordar: tente novamente em instantes.'
  );
}
