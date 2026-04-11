import { act, renderHook } from '@testing-library/react-native';

import { mockQuiz } from '../helpers/mockData';
import { useQuizSession } from '../../src/hooks/useQuizSession';

describe('useQuizSession', () => {
  it('starts at currentIndex 0', () => {
    const quiz = mockQuiz();
    const { result } = renderHook(() => useQuizSession(quiz));

    expect(result.current.currentIndex).toBe(0);
  });

  it('submitAnswer increments currentIndex', () => {
    const quiz = mockQuiz();
    const { result } = renderHook(() => useQuizSession(quiz));

    act(() => {
      result.current.submitAnswer(quiz.questions[0].options[0].id);
    });

    expect(result.current.currentIndex).toBe(1);
  });

  it('score is correct fraction after all answers', () => {
    const quiz = mockQuiz({
      questions: [
        {
          id: 'q1',
          text: 'Q1',
          options: [
            { id: 'a1-correct', text: 'Correct' },
            { id: 'a1-wrong', text: 'Wrong' },
          ],
        },
        {
          id: 'q2',
          text: 'Q2',
          options: [
            { id: 'a2-correct', text: 'Correct' },
            { id: 'a2-wrong', text: 'Wrong' },
          ],
        },
      ],
    });

    const { result } = renderHook(() => useQuizSession(quiz));

    act(() => {
      result.current.submitAnswer('a1-correct');
      result.current.submitAnswer('a2-wrong');
    });

    expect(result.current.score).toBe(0.5);
  });

  it('isComplete is true when last question is answered', () => {
    const quiz = mockQuiz({
      questions: [
        {
          id: 'q1',
          text: 'Q1',
          options: [{ id: 'a1', text: 'Only option' }],
        },
      ],
    });

    const { result } = renderHook(() => useQuizSession(quiz));

    act(() => {
      result.current.submitAnswer('a1');
    });

    expect(result.current.isComplete).toBe(true);
  });

  it('reset restores initial state', () => {
    const quiz = mockQuiz();
    const { result } = renderHook(() => useQuizSession(quiz));

    act(() => {
      result.current.submitAnswer(quiz.questions[0].options[0].id);
      result.current.reset();
    });

    expect(result.current.currentIndex).toBe(0);
    expect(result.current.score).toBe(0);
    expect(result.current.isComplete).toBe(false);
  });
});
