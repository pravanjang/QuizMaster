import { gql } from '@apollo/client';

export const SUBMIT_ANSWER = gql`
  mutation SubmitAnswer($input: SubmitAnswerInput!) {
    submitAnswer(input: $input) {
      isCorrect
    }
  }
`;
