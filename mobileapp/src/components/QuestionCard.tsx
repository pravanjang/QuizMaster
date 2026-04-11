import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AnswerOption } from './AnswerOption';
import { Question } from '../types/quiz.types';

interface QuestionCardProps {
  question: Question;
  onAnswerSelect: (answerId: string) => void;
  selectedId?: string;
  showHint?: boolean;
}

/** Displays a question and all answer options with optional hint content. */
export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  onAnswerSelect,
  selectedId,
  showHint = false,
}) => {
  const optionStateMap = useMemo<Record<string, 'idle' | 'correct' | 'wrong'>>(() => {
    if (!selectedId) {
      return {};
    }

    const correctId = question.options[0]?.id;
    return question.options.reduce<Record<string, 'idle' | 'correct' | 'wrong'>>((accumulator, option) => {
      if (option.id === selectedId && option.id === correctId) {
        accumulator[option.id] = 'correct';
      } else if (option.id === selectedId && option.id !== correctId) {
        accumulator[option.id] = 'wrong';
      } else {
        accumulator[option.id] = 'idle';
      }
      return accumulator;
    }, {});
  }, [question.options, selectedId]);

  return (
    <View style={styles.container}>
      <Text style={styles.questionText}>{question.text}</Text>
      {question.options.map((option) => (
        <AnswerOption
          key={option.id}
          option={option}
          onPress={onAnswerSelect}
          state={optionStateMap[option.id] ?? 'idle'}
          isDisabled={Boolean(selectedId)}
        />
      ))}
      {showHint && question.hint ? <Text style={styles.hint}>{question.hint}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#FAFAFA',
  },
  questionText: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 14,
    color: '#111827',
  },
  hint: {
    marginTop: 8,
    color: '#6B7280',
    fontSize: 14,
  },
});
