import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { render, screen, userEvent } from '@testing-library/react-native';
import React from 'react';
import { Text } from 'react-native';

import { mockQuiz } from '../helpers/mockData';
import { RootStackParamList } from '../../src/navigation/routes';
import { QuizPlayScreen } from '../../src/screens/QuizPlayScreen';

const mockValidateAnswer = jest.fn();

jest.mock('../../src/hooks/useSubmitAnswer', () => ({
  useSubmitAnswer: () => ({
    validateAnswer: mockValidateAnswer,
  }),
}));

const Stack = createNativeStackNavigator<RootStackParamList>();

const HomeStubScreen: React.FC = () => <Text>Home Screen</Text>;
const QuizSetupStubScreen: React.FC = () => <Text>Quiz Setup Screen</Text>;

const renderScreen = (quiz = mockQuiz()) => {
  return render(
    <NavigationContainer>
      <Stack.Navigator initialRouteName="QuizPlay">
        <Stack.Screen name="Home" component={HomeStubScreen} />
        <Stack.Screen name="QuizSetup" component={QuizSetupStubScreen} />
        <Stack.Screen
          name="QuizPlay"
          component={QuizPlayScreen}
          initialParams={{ quiz }}
        />
      </Stack.Navigator>
    </NavigationContainer>,
  );
};

describe('QuizPlayScreen', () => {
  beforeEach(() => {
    mockValidateAnswer.mockImplementation(async ({ selectedAnswerId }: { selectedAnswerId: string }) => {
      return selectedAnswerId.endsWith('1');
    });
  });

  it('renders current question text', () => {
    const quiz = mockQuiz({
      questions: [
        {
          id: 'q1',
          text: 'First question?',
          options: [
            { id: 'a1', text: 'Yes' },
            { id: 'a2', text: 'No' },
          ],
        },
      ],
    });

    renderScreen(quiz);

    expect(screen.getByText('First question?')).toBeTruthy();
  });

  it('renders QuestionCard with current question', () => {
    const quiz = mockQuiz({
      questions: [
        {
          id: 'q1',
          text: 'Rendered by card?',
          options: [
            { id: 'a1', text: 'Alpha' },
            { id: 'a2', text: 'Beta' },
          ],
        },
      ],
    });

    renderScreen(quiz);

    expect(screen.getByText('Alpha')).toBeTruthy();
    expect(screen.getByText('Beta')).toBeTruthy();
  });

  it('advances to next question after answer selected', async () => {
    const user = userEvent.setup();
    const quiz = mockQuiz({
      questions: [
        {
          id: 'q1',
          text: 'Question one?',
          options: [
            { id: 'a1', text: 'One A' },
            { id: 'a2', text: 'One B' },
          ],
        },
        {
          id: 'q2',
          text: 'Question two?',
          options: [
            { id: 'b1', text: 'Two A' },
            { id: 'b2', text: 'Two B' },
          ],
        },
      ],
    });

    renderScreen(quiz);
    await user.press(screen.getByText('One A'));

    expect(screen.getByText('Question two?')).toBeTruthy();
  });

  it('navigates to Home or shows ScoreCard when isComplete is true', async () => {
    const user = userEvent.setup();
    const quiz = mockQuiz({
      questions: [
        {
          id: 'q1',
          text: 'Only question?',
          options: [{ id: 'a1', text: 'Done' }],
        },
      ],
    });

    renderScreen(quiz);
    await user.press(screen.getByText('Done'));

    expect(screen.getByText('Play again')).toBeTruthy();
  });

  it('shows current position label', () => {
    const quiz = mockQuiz({
      questions: [
        {
          id: 'q1',
          text: 'One?',
          options: [{ id: 'a1', text: 'A' }],
        },
        {
          id: 'q2',
          text: 'Two?',
          options: [{ id: 'b1', text: 'B' }],
        },
        {
          id: 'q3',
          text: 'Three?',
          options: [{ id: 'c1', text: 'C' }],
        },
        {
          id: 'q4',
          text: 'Four?',
          options: [{ id: 'd1', text: 'D' }],
        },
        {
          id: 'q5',
          text: 'Five?',
          options: [{ id: 'e1', text: 'E' }],
        },
      ],
    });

    renderScreen(quiz);

    expect(screen.getByText('Question 1 of 5')).toBeTruthy();
  });
});
