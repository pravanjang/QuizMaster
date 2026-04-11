import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { QuestionCard } from '../components/QuestionCard';
import { useSubmitAnswer } from '../hooks/useSubmitAnswer';
import { ScoreCard } from '../components/ScoreCard';
import { useQuizSession } from '../hooks/useQuizSession';
import { RootStackParamList } from '../navigation/routes';

type Props = NativeStackScreenProps<RootStackParamList, 'QuizPlay'>;

/** Renders quiz questions one-by-one and final score summary. */
export const QuizPlayScreen: React.FC<Props> = ({ navigation, route }) => {
  const { quiz } = route.params;
  const { validateAnswer } = useSubmitAnswer();
  const { question, currentIndex, isComplete, score, submitAnswer } = useQuizSession(quiz, validateAnswer);

  if (isComplete) {
    return (
      <View style={styles.container}>
        <ScoreCard
          score={Math.round(score * quiz.questions.length)}
          totalQuestions={quiz.questions.length}
          onRestart={() => navigation.navigate('Home')}
        />
      </View>
    );
  }

  if (!question) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.positionLabel}>{`Question ${currentIndex + 1} of ${quiz.questions.length}`}</Text>
      <QuestionCard question={question} onAnswerSelect={submitAnswer} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: 16,
  },
  positionLabel: {
    marginBottom: 12,
    color: '#374151',
    fontSize: 15,
    fontWeight: '600',
  },
});
