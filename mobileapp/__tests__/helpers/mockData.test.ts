import { mockAnswer, mockQuestion, mockQuiz } from './mockData';

describe('mockData factory', () => {
  it('returns correctly typed answer object', () => {
    const answer = mockAnswer({ text: 'Paris' });

    expect(answer.id).toBeTruthy();
    expect(answer.text).toBe('Paris');
  });

  it('returns correctly typed question object', () => {
    const question = mockQuestion({ text: 'What is the capital of France?' });

    expect(question.id).toBeTruthy();
    expect(question.text).toBe('What is the capital of France?');
    expect(Array.isArray(question.options)).toBe(true);
    expect(question.options.length).toBeGreaterThan(0);
  });

  it('returns correctly typed quiz object', () => {
    const quiz = mockQuiz({ topic: 'Geography' });

    expect(quiz.id).toBeTruthy();
    expect(quiz.topic).toBe('Geography');
    expect(quiz.difficulty).toBe('EASY');
    expect(quiz.status).toBe('READY');
    expect(Array.isArray(quiz.questions)).toBe(true);
    expect(quiz.generatedAt).toBeTruthy();
  });
});
