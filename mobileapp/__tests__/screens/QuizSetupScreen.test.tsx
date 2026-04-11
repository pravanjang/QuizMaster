import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { render, screen, userEvent, waitFor } from '@testing-library/react-native';
import React from 'react';
import { Text } from 'react-native';

import { RootStackParamList } from '../../src/navigation/routes';
import { QuizSetupScreen } from '../../src/screens/QuizSetupScreen';

const mockGenerate = jest.fn();
const mockUseGenerateQuiz = jest.fn();

jest.mock('../../src/hooks/useGenerateQuiz', () => ({
  useGenerateQuiz: () => mockUseGenerateQuiz(),
}));

const Stack = createNativeStackNavigator<RootStackParamList>();

const HomeStubScreen: React.FC = () => <Text>Home Screen</Text>;
const QuizPlayStubScreen: React.FC = () => <Text>Quiz Play Screen</Text>;

const renderScreen = () => {
  return render(
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="QuizSetup" component={QuizSetupScreen} />
        <Stack.Screen name="Home" component={HomeStubScreen} />
        <Stack.Screen name="QuizPlay" component={QuizPlayStubScreen} />
      </Stack.Navigator>
    </NavigationContainer>,
  );
};

describe('QuizSetupScreen', () => {
  it('shows validation error when topic is empty on submit', async () => {
    const user = userEvent.setup();
    mockUseGenerateQuiz.mockReturnValue({
      generate: mockGenerate,
      loading: false,
      progress: 0,
      quiz: null,
      error: null,
    });

    renderScreen();

    await user.press(screen.getByRole('button', { name: 'Generate quiz' }));

    expect(screen.getByText('Topic is required')).toBeTruthy();
  });

  it('shows validation error when questionCount is out of range', async () => {
    const user = userEvent.setup();
    mockUseGenerateQuiz.mockReturnValue({
      generate: mockGenerate,
      loading: false,
      progress: 0,
      quiz: null,
      error: null,
    });

    renderScreen();

    await user.type(screen.getByLabelText('Topic'), 'History');
    await user.clear(screen.getByLabelText('Question Count'));
    await user.type(screen.getByLabelText('Question Count'), '100');
    await user.press(screen.getByRole('button', { name: 'Generate quiz' }));

    expect(screen.getByText('Question count must be between 1 and 50')).toBeTruthy();
  });

  it('calls generate with correct variables on valid submit', async () => {
    const user = userEvent.setup();
    mockUseGenerateQuiz.mockReturnValue({
      generate: mockGenerate,
      loading: false,
      progress: 0,
      quiz: null,
      error: null,
    });

    renderScreen();

    await user.type(screen.getByLabelText('Topic'), 'History');
    await user.clear(screen.getByLabelText('Question Count'));
    await user.type(screen.getByLabelText('Question Count'), '8');
    await user.press(screen.getByText('MEDIUM'));
    await user.press(screen.getByRole('button', { name: 'Generate quiz' }));

    expect(mockGenerate).toHaveBeenCalledWith({
      topic: 'History',
      difficulty: 'MEDIUM',
      questionCount: 8,
    });
  });

  it('shows ProgressBar while loading is true', () => {
    mockUseGenerateQuiz.mockReturnValue({
      generate: mockGenerate,
      loading: true,
      progress: 35,
      quiz: null,
      error: null,
    });

    renderScreen();

    expect(screen.getByTestId('quiz-progress')).toBeTruthy();
  });

  it('navigates to QuizPlay with quiz after quiz resolves', async () => {
    mockUseGenerateQuiz.mockReturnValue({
      generate: mockGenerate,
      loading: false,
      progress: 100,
      quiz: {
        id: 'qz-1',
        topic: 'History',
        difficulty: 'EASY',
        status: 'READY',
        generatedAt: '2026-01-01T00:00:00.000Z',
        questions: [],
      },
      error: null,
    });

    renderScreen();

    await waitFor(() => {
      expect(screen.queryByText('Topic')).toBeNull();
    });
  });
});
