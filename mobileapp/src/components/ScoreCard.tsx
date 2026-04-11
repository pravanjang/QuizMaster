import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface ScoreCardProps {
  score: number;
  totalQuestions: number;
  onRestart: () => void;
}

/** Renders final score summary and restart action for the quiz flow. */
export const ScoreCard: React.FC<ScoreCardProps> = ({ score, totalQuestions, onRestart }) => {
  const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
  const didPass = totalQuestions > 0 ? score / totalQuestions >= 0.6 : false;

  return (
    <View style={styles.container}>
      <Text style={styles.scoreText}>{`${score} / ${totalQuestions}`}</Text>
      <Text style={styles.percentText}>{`${percentage}%`}</Text>
      <Text style={didPass ? styles.passText : styles.failText}>{didPass ? 'Pass' : 'Fail'}</Text>
      <Pressable accessibilityRole="button" onPress={onRestart} style={styles.button}>
        <Text style={styles.buttonText}>Play again</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    borderColor: '#D1D5DB',
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  scoreText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
  },
  percentText: {
    marginTop: 6,
    fontSize: 20,
    color: '#374151',
  },
  passText: {
    marginTop: 8,
    fontSize: 16,
    fontWeight: '600',
    color: '#166534',
  },
  failText: {
    marginTop: 8,
    fontSize: 16,
    fontWeight: '600',
    color: '#991B1B',
  },
  button: {
    marginTop: 16,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    backgroundColor: '#0F766E',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});
