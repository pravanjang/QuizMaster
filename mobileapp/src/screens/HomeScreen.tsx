import { useQuery } from '@apollo/client';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useMemo } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { GET_HISTORY } from '../graphql/queries/getHistory';
import { RootStackParamList } from '../navigation/routes';
import { Quiz } from '../types/quiz.types';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

interface HistoryQueryData {
  quizHistory: {
    edges: {
      node: Quiz;
    }[];
  };
}

/** Home screen with start action and quiz history preview. */
export const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const { data, loading } = useQuery<HistoryQueryData>(GET_HISTORY);

  const quizzes = useMemo<Quiz[]>(() => {
    return data?.quizHistory?.edges?.map((edge) => edge.node) ?? [];
  }, [data]);

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        style={styles.startButton}
        onPress={() => navigation.navigate('QuizSetup')}
      >
        <Text style={styles.startButtonText}>Start a new quiz</Text>
      </Pressable>

      {loading ? <ActivityIndicator testID="history-loading" /> : null}

      {!loading && quizzes.length === 0 ? <Text style={styles.emptyText}>No quizzes yet</Text> : null}

      {!loading && quizzes.length > 0
        ? quizzes.map((quiz) => (
            <View key={quiz.id} style={styles.item}>
              <Text style={styles.itemTopic}>{quiz.topic}</Text>
            </View>
          ))
        : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#F8FAFC',
  },
  startButton: {
    backgroundColor: '#0F766E',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptyText: {
    color: '#6B7280',
    fontSize: 16,
  },
  item: {
    borderRadius: 10,
    borderColor: '#D1D5DB',
    borderWidth: 1,
    padding: 12,
    marginTop: 10,
    backgroundColor: '#FFFFFF',
  },
  itemTopic: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '600',
  },
});
