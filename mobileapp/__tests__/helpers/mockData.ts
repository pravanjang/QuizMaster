import { Answer, Difficulty, Question, Quiz, QuizStatus } from '../../src/types/quiz.types';

let idCounter = 0;

const nextId = (prefix: string): string => {
  idCounter += 1;
  return `${prefix}-${idCounter}`;
};

/** Creates a typed mock answer object with optional overrides. */
export const mockAnswer = (overrides: Partial<Answer> = {}): Answer => ({
  id: nextId('answer'),
  text: 'Mock answer',
  ...overrides,
});

/** Creates a typed mock question object with optional overrides. */
export const mockQuestion = (overrides: Partial<Question> = {}): Question => ({
  id: nextId('question'),
  text: 'Mock question text',
  options: [mockAnswer({ text: 'Correct option' }), mockAnswer({ text: 'Alternative option' })],
  answer: `enc-${nextId('answer-key')}`,
  hint: 'Mock hint',
  ...overrides,
});

/** Creates a typed mock quiz object with optional overrides. */
export const mockQuiz = (overrides: Partial<Quiz> = {}): Quiz => {
  const defaultDifficulty: Difficulty = 'EASY';
  const defaultStatus: QuizStatus = 'READY';

  return {
    id: nextId('quiz'),
    topic: 'General Knowledge',
    difficulty: defaultDifficulty,
    status: defaultStatus,
    questions: [mockQuestion(), mockQuestion()],
    generatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
};
