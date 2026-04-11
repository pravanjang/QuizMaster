import { MockedProvider, MockedResponse } from '@apollo/client/testing';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { render, screen, userEvent, waitFor } from '@testing-library/react-native';
import React from 'react';
import { Text } from 'react-native';

import { GET_HISTORY } from '../../src/graphql/queries/getHistory';
import { RootStackParamList } from '../../src/navigation/routes';
import { HomeScreen } from '../../src/screens/HomeScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const QuizSetupStubScreen: React.FC = () => <Text>Quiz Setup Screen</Text>;
const QuizPlayStubScreen: React.FC = () => <Text>Quiz Play Screen</Text>;

const renderHome = (mocks: MockedResponse[]) => {
  return render(
    <MockedProvider mocks={mocks}>
      <NavigationContainer>
        <Stack.Navigator>
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="QuizSetup" component={QuizSetupStubScreen} />
          <Stack.Screen name="QuizPlay" component={QuizPlayStubScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </MockedProvider>,
  );
};

describe('HomeScreen', () => {
  it('renders Start a new quiz button', async () => {
    const mocks: MockedResponse[] = [
      {
        request: { query: GET_HISTORY },
        result: { data: { quizHistory: { edges: [] } } },
      },
    ];

    renderHome(mocks);

    expect(screen.getByText('Start a new quiz')).toBeTruthy();

    await waitFor(() => {
      expect(screen.getByText('No quizzes yet')).toBeTruthy();
    });
  });

  it('pressing start button navigates to QuizSetup', async () => {
    const user = userEvent.setup();
    const mocks: MockedResponse[] = [
      {
        request: { query: GET_HISTORY },
        result: { data: { quizHistory: { edges: [] } } },
      },
    ];

    renderHome(mocks);

    await user.press(screen.getByText('Start a new quiz'));

    await waitFor(() => {
      expect(screen.queryByText('Start a new quiz')).toBeNull();
    });
  });

  it('renders No quizzes yet when history mock is empty', async () => {
    const mocks: MockedResponse[] = [
      {
        request: { query: GET_HISTORY },
        result: { data: { quizHistory: { edges: [] } } },
      },
    ];

    renderHome(mocks);

    await waitFor(() => {
      expect(screen.getByText('No quizzes yet')).toBeTruthy();
    });
  });

  it('renders quiz topic text when history mock has items', async () => {
    const mocks: MockedResponse[] = [
      {
        request: { query: GET_HISTORY },
        result: {
          data: {
            quizHistory: {
              edges: [
                {
                  node: {
                    id: 'quiz-1',
                    topic: 'History',
                    difficulty: 'EASY',
                    status: 'READY',
                    generatedAt: '2026-01-01T00:00:00.000Z',
                    questions: [],
                  },
                },
              ],
            },
          },
        },
      },
    ];

    renderHome(mocks);

    await waitFor(() => {
      expect(screen.getByText('History')).toBeTruthy();
    });
  });
});
