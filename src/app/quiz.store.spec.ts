import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Quiz } from '../../shared/quiz';
import { QuizStore, STORAGE_KEY } from './quiz.store';

const quiz: Quiz = {
  topic: 'Química',
  difficulty: 'facil',
  questions: [0, 1].map((correctIndex) => ({
    question: 'P?',
    options: ['a', 'b', 'c', 'd'],
    correctIndex,
    explanation: 'E',
  })),
};

function createStore() {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    providers: [provideHttpClient(), provideHttpClientTesting()],
  });
  return { store: TestBed.inject(QuizStore), http: TestBed.inject(HttpTestingController) };
}

describe('QuizStore', () => {
  beforeEach(() => {
    localStorage.clear();
    window.scrollTo = () => {};
  });

  it('gera, pontua, salva e restaura um quiz', () => {
    const { store, http } = createStore();
    store.topic.set('  Química ');
    store.generate();
    const request = http.expectOne('/api/quiz');
    expect(request.request.body).toEqual({ topic: 'Química', difficulty: 'facil' });
    request.flush(quiz);

    store.answer(0, 0);
    store.answer(0, 3); // a primeira resposta não pode ser trocada
    store.answer(1, 0);
    expect(store.answers()).toEqual([0, 0]);
    expect(store.score()).toBe(1);
    expect(store.finished()).toBe(true);

    expect(createStore().store.answers()).toEqual([0, 0]);
  });

  it('mantém o quiz atual quando a geração falha', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ quiz, answers: [0, null] }));
    const { store, http } = createStore();
    store.generate();
    http
      .expectOne('/api/quiz')
      .flush({ error: { code: 'AI_QUOTA', message: 'Limite' } }, { status: 429, statusText: 'x' });

    expect(store.error()).toBe('Limite');
    expect(store.loading()).toBe(false);
    expect(store.answers()).toEqual([0, null]);
  });

  it('ignora dados salvos corrompidos', () => {
    localStorage.setItem(STORAGE_KEY, '{quebrado');
    expect(createStore().store.view()).toBe('form');
  });
});
