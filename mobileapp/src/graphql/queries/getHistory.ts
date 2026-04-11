import { gql } from '@apollo/client';

export const GET_HISTORY = gql`
  query GetQuizHistory {
    quizHistory(first: 20) {
      edges {
        node {
          id
          topic
          difficulty
          status
          generatedAt
          questions {
            id
            text
            answer
            selectedOptionId
            options {
              id
              text
            }
          }
        }
      }
    }
  }
`;
