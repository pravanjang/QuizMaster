import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Answer } from '../types/quiz.types';

type OptionState = 'idle' | 'correct' | 'wrong';

interface AnswerOptionProps {
  option: Answer;
  onPress: (answerId: string) => void;
  isDisabled?: boolean;
  state?: OptionState;
}

/** Renders one selectable answer option with optional result state styles. */
export const AnswerOption: React.FC<AnswerOptionProps> = ({
  option,
  onPress,
  isDisabled = false,
  state = 'idle',
}) => {
  const stateStyle =
    state === 'correct' ? styles.correct : state === 'wrong' ? styles.wrong : styles.idle;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      testID={`answer-option-${option.id}`}
      disabled={isDisabled}
      onPress={() => onPress(option.id)}
      style={[styles.container, stateStyle, isDisabled ? styles.disabled : styles.enabled]}
    >
      <View>
        <Text style={styles.text}>{option.text}</Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderColor: '#1F2937',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 10,
  },
  text: {
    fontSize: 16,
    color: '#111827',
  },
  idle: {
    backgroundColor: '#FFFFFF',
  },
  correct: {
    backgroundColor: '#DCFCE7',
    borderColor: '#166534',
  },
  wrong: {
    backgroundColor: '#FEE2E2',
    borderColor: '#991B1B',
  },
  disabled: {
    opacity: 0.5,
  },
  enabled: {
    opacity: 1,
  },
});
