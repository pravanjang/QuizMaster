import { useMemo, useState } from 'react';

import { Question, Quiz } from '../types/quiz.types';

interface UseQuizSessionResult {
  question: Question | null;
  currentIndex: number;
  isComplete: boolean;
  score: number;
  submitAnswer: (answerId: string) => void;
  reset: () => void;
}

/**
 * Manages local quiz play state. The first answer option is treated as correct
 * for local-only scoring in the initial scaffold.
 */
export const useQuizSession = (quiz: Quiz): UseQuizSessionResult => {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [correctCount, setCorrectCount] = useState<number>(0);

  const isComplete = currentIndex >= quiz.questions.length;

  const question = useMemo<Question | null>(() => {
    if (isComplete) {
      return null;
    }

    return quiz.questions[currentIndex];
  }, [currentIndex, isComplete, quiz.questions]);

  const score = useMemo<number>(() => {
    if (quiz.questions.length === 0) {
      return 0;
    }

    return correctCount / quiz.questions.length;
  }, [correctCount, quiz.questions.length]);

  const submitAnswer = (answerId: string): void => {
    if (isComplete) {
      return;
    }

    const currentQuestion = quiz.questions[currentIndex];
    const correctAnswerId = currentQuestion.options[0]?.id;

    if (correctAnswerId && answerId === correctAnswerId) {
      setCorrectCount((previous) => previous + 1);
    }

    setCurrentIndex((previous) => previous + 1);
  };

  const reset = (): void => {
    setCurrentIndex(0);
    setCorrectCount(0);
  };

  return {
    question,
    currentIndex,
    isComplete,
    score,
    submitAnswer,
    reset,
  };
};
