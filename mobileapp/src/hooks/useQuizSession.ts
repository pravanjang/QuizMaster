import { useMemo, useState } from 'react';

import { Question, Quiz } from '../types/quiz.types';

interface ValidateAnswerInput {
  questionId: string;
  selectedAnswerId: string;
  encryptedAnswerId: string;
}

type ValidateAnswerFn = (input: ValidateAnswerInput) => Promise<boolean>;

interface UseQuizSessionResult {
  question: Question | null;
  currentIndex: number;
  isComplete: boolean;
  score: number;
  submitAnswer: (answerId: string) => void;
  reset: () => void;
}

/** Manages quiz state and supports backend answer validation for stateless scoring. */
export const useQuizSession = (
  quiz: Quiz,
  validateAnswer?: ValidateAnswerFn,
): UseQuizSessionResult => {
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
    const applyResult = (isCorrect: boolean): void => {
      if (isCorrect) {
        setCorrectCount((previous) => previous + 1);
      }

      setCurrentIndex((previous) => previous + 1);
    };

    if (validateAnswer && currentQuestion.answer) {
      void validateAnswer({
        questionId: currentQuestion.id,
        selectedAnswerId: answerId,
        encryptedAnswerId: currentQuestion.answer,
      })
        .then((isCorrect) => {
          applyResult(isCorrect);
        })
        .catch(() => {
          applyResult(false);
        });
      return;
    }

    const fallbackCorrectAnswerId = currentQuestion.options[0]?.id;
    applyResult(Boolean(fallbackCorrectAnswerId && answerId === fallbackCorrectAnswerId));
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
