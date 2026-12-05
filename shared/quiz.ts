// Contrato entre o frontend e a API. Este arquivo não pode importar nada.

export const DIFFICULTIES = ['facil', 'medio', 'dificil'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  facil: 'Fácil',
  medio: 'Médio',
  dificil: 'Difícil',
};

export const TOPIC_MIN_LENGTH = 2;
export const TOPIC_MAX_LENGTH = 120;
export const QUESTION_COUNT = 8;
export const OPTION_COUNT = 4;

export interface Question {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Quiz {
  topic: string;
  difficulty: Difficulty;
  questions: Question[];
}

export interface ApiErrorBody {
  error: { code: string; message: string };
}
