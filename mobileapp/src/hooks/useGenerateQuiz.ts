import { ApolloError, ApolloQueryResult, FetchResult, OperationVariables, useApolloClient, useMutation } from '@apollo/client';
import { useEffect, useRef, useState } from 'react';

import { GENERATE_QUIZ } from '../graphql/mutations/generateQuiz';
import { ON_QUIZ_GEN_PROGRESS } from '../graphql/subscriptions/quizGenProgress';
import { Difficulty, Quiz } from '../types/quiz.types';

interface GenerateQuizInput {
  topic: string;
  difficulty: Difficulty;
  questionCount: number;
  language?: string;
}

interface GenerateQuizMutationData {
  generateQuiz: Quiz;
}

interface GenerateQuizMutationVariables {
  input: GenerateQuizInput;
}

interface QuizProgressData {
  onQuizGenProgress: {
    percentComplete: number;
  };
}

interface UseGenerateQuizResult {
  generate: (input: GenerateQuizInput) => Promise<Quiz | null>;
  loading: boolean;
  progress: number;
  quiz: Quiz | null;
  error: ApolloError | null;
}

/** Handles local quiz generation flow using Apollo mutation and subscription. */
export const useGenerateQuiz = (): UseGenerateQuizResult => {
  const client = useApolloClient();
  const [runGenerateQuiz] = useMutation<GenerateQuizMutationData, GenerateQuizMutationVariables>(GENERATE_QUIZ);
  const [loading, setLoading] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [error, setError] = useState<ApolloError | null>(null);
  const activeSubscription = useRef<{ unsubscribe: () => void } | null>(null);

  const startProgressSubscription = (quizId: string): void => {
    if (activeSubscription.current) {
      activeSubscription.current.unsubscribe();
      activeSubscription.current = null;
    }

    const observable = client.subscribe<QuizProgressData, OperationVariables>({
      query: ON_QUIZ_GEN_PROGRESS,
      variables: { quizId },
    });

    activeSubscription.current = observable.subscribe({
      next: (payload: FetchResult<QuizProgressData>): void => {
        const value = payload.data?.onQuizGenProgress.percentComplete;
        if (typeof value !== 'number') {
          return;
        }

        const safeValue = Math.max(0, Math.min(100, value));
        setProgress(safeValue);
      },
      error: (subscriptionError: Error): void => {
        setError(new ApolloError({ networkError: subscriptionError }));
      },
    });
  };

  const generate = async (input: GenerateQuizInput): Promise<Quiz | null> => {
    setLoading(true);
    setProgress(0);
    setError(null);

    try {
      const result: ApolloQueryResult<GenerateQuizMutationData> | FetchResult<GenerateQuizMutationData> =
        await runGenerateQuiz({ variables: { input } });

      const generatedQuiz = result.data?.generateQuiz ?? null;
      setQuiz(generatedQuiz);

      if (generatedQuiz) {
        startProgressSubscription(generatedQuiz.id);
      }

      return generatedQuiz;
    } catch (mutationError) {
      if (mutationError instanceof ApolloError) {
        setError(mutationError);
      } else {
        const unknownError = mutationError instanceof Error ? mutationError : new Error('Unknown error');
        setError(new ApolloError({ networkError: unknownError }));
      }
      return null;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    return () => {
      if (activeSubscription.current) {
        activeSubscription.current.unsubscribe();
      }
    };
  }, []);

  return {
    generate,
    loading,
    progress,
    quiz,
    error,
  };
};
