import { Quiz } from '../types/quiz.types';

export type RootStackParamList = {
  Home: undefined;
  QuizSetup: undefined;
  QuizPlay: { quiz: Quiz };
};
