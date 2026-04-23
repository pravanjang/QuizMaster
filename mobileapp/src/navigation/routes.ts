import { Quiz } from '../types/quiz.types';

export type RootStackParamList = {
  StartupSplash: { progress: number };
  Home: undefined;
  QuizSetup: undefined;
  QuizPlay: { quiz: Quiz };
};
