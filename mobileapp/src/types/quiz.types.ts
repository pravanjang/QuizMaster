export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';
export type QuizStatus = 'GENERATING' | 'READY' | 'FAILED';

export interface Answer {
  id: string;
  text: string;
}

export interface Question {
  id: string;
  text: string;
  options: Answer[];
  answer?: string;
  selectedOptionId?: string;
  hint?: string;
}

export interface Quiz {
  id: string;
  topic: string;
  difficulty: Difficulty;
  status: QuizStatus;
  questions: Question[];
  generatedAt: string;
}

export interface QuizSession {
  id: string;
  quizId: string;
  score: number;
  totalQuestions: number;
  completedAt: string;
}
