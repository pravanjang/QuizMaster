import { useMutation } from '@apollo/client';

import { SUBMIT_ANSWER } from '../graphql/mutations/submitAnswer';

interface SubmitAnswerInput {
  questionId: string;
  answerId: string;
  answer: string;
}

interface SubmitAnswerMutationData {
  submitAnswer:
    | {
        isCorrect: boolean;
      }
    | boolean;
}

interface SubmitAnswerMutationVariables {
  input: SubmitAnswerInput;
}

interface ValidateAnswerInput {
  questionId: string;
  selectedAnswerId: string;
  encryptedAnswerId: string;
}

interface UseSubmitAnswerResult {
  validateAnswer: (input: ValidateAnswerInput) => Promise<boolean>;
}

/** Validates selected answers with backend using stateless encrypted answer metadata. */
export const useSubmitAnswer = (): UseSubmitAnswerResult => {
  const [runSubmitAnswer] = useMutation<SubmitAnswerMutationData, SubmitAnswerMutationVariables>(SUBMIT_ANSWER);

  const validateAnswer = async (input: ValidateAnswerInput): Promise<boolean> => {
    const result = await runSubmitAnswer({
      variables: {
        input: {
          questionId: input.questionId,
          answerId: input.selectedAnswerId,
          answer: input.encryptedAnswerId,
        },
      },
    });

    const payload = result.data?.submitAnswer;
    if (typeof payload === 'boolean') {
      return payload;
    }

    return payload?.isCorrect ?? false;
  };

  return {
    validateAnswer,
  };
};
