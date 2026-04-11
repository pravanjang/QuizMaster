import { gql } from '@apollo/client';

export const GENERATE_QUIZ = gql`
  mutation GenerateQuiz($input: GenerateQuizInput!) {
    generateQuiz(input: $input) {
      id
      topic
      difficulty
      status
      questions {
        id
        text
        answer
        hint
        options {
          id
          text
        }
      }
      generatedAt
    }
  }
`;
