import { gql } from '@apollo/client';

export const ON_QUIZ_GEN_PROGRESS = gql`
  subscription OnQuizGenProgress($quizId: ID!) {
    onQuizGenProgress(quizId: $quizId) {
      quizId
      message
      percentComplete
      status
    }
  }
`;
