import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { ProgressBar } from '../components/ProgressBar';
import { useGenerateQuiz } from '../hooks/useGenerateQuiz';
import { RootStackParamList } from '../navigation/routes';
import { Difficulty } from '../types/quiz.types';

type Props = NativeStackScreenProps<RootStackParamList, 'QuizSetup'>;

/** Collects quiz settings and starts the generation flow. */
export const QuizSetupScreen: React.FC<Props> = ({ navigation }) => {
  const [topic, setTopic] = useState<string>('');
  const [difficulty, setDifficulty] = useState<Difficulty>('EASY');
  const [questionCount, setQuestionCount] = useState<string>('5');
  const [error, setError] = useState<string | null>(null);

  const { generate, loading, progress, quiz } = useGenerateQuiz();

  useEffect(() => {
    if (quiz) {
      navigation.navigate('QuizPlay', { quiz });
    }
  }, [navigation, quiz]);

  const handleGenerate = async (): Promise<void> => {
    const parsedCount = Number(questionCount);

    if (!topic.trim()) {
      setError('Topic is required');
      return;
    }

    if (!Number.isInteger(parsedCount) || parsedCount < 1 || parsedCount > 50) {
      setError('Question count must be between 1 and 50');
      return;
    }

    setError(null);
    await generate({
      topic: topic.trim(),
      difficulty,
      questionCount: parsedCount,
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Topic</Text>
      <TextInput
        accessibilityLabel="Topic"
        value={topic}
        onChangeText={setTopic}
        placeholder="Enter a topic"
        style={styles.input}
      />

      <Text style={styles.label}>Difficulty</Text>
      <View style={styles.difficultyRow}>
        {(['EASY', 'MEDIUM', 'HARD'] as Difficulty[]).map((value) => (
          <Pressable
            key={value}
            accessibilityRole="button"
            onPress={() => setDifficulty(value)}
            style={[styles.difficultyButton, difficulty === value ? styles.difficultyActive : styles.difficultyIdle]}
          >
            <Text style={styles.difficultyText}>{value}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Question Count</Text>
      <TextInput
        accessibilityLabel="Question Count"
        keyboardType="number-pad"
        value={questionCount}
        onChangeText={setQuestionCount}
        style={styles.input}
      />

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <Pressable accessibilityRole="button" onPress={handleGenerate} style={styles.button}>
        <Text style={styles.buttonText}>Generate quiz</Text>
      </Pressable>

      {loading ? <ProgressBar percent={progress} testID="quiz-progress" /> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#F8FAFC',
  },
  label: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 10,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
  },
  difficultyRow: {
    flexDirection: 'row',
    gap: 8,
  },
  difficultyButton: {
    borderRadius: 8,
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  difficultyActive: {
    backgroundColor: '#134E4A',
    borderColor: '#134E4A',
  },
  difficultyIdle: {
    backgroundColor: '#FFFFFF',
    borderColor: '#D1D5DB',
  },
  difficultyText: {
    color: '#111827',
    fontWeight: '600',
  },
  errorText: {
    marginTop: 10,
    color: '#991B1B',
  },
  button: {
    marginTop: 16,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#0F766E',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
