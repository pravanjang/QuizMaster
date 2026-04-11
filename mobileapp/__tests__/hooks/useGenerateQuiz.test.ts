import { ApolloClient, ApolloProvider, InMemoryCache, Observable } from '@apollo/client';
import { MockedProvider, MockedResponse } from '@apollo/client/testing';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import React from 'react';

import { mockQuiz } from '../helpers/mockData';
import { GENERATE_QUIZ } from '../../src/graphql/mutations/generateQuiz';
import { useGenerateQuiz } from '../../src/hooks/useGenerateQuiz';
import { Quiz } from '../../src/types/quiz.types';

jest.mock('@apollo/client', () => {
  const actual = jest.requireActual('@apollo/client');
  return {
    ...actual,
    useApolloClient: jest.fn(actual.useApolloClient),
  };
});

const input = {
  topic: 'Space',
  difficulty: 'EASY' as const,
  questionCount: 5,
};

const apolloModule = jest.requireMock('@apollo/client') as {
  useApolloClient: jest.Mock;
};

beforeEach(() => {
  apolloModule.useApolloClient.mockReturnValue({
    subscribe: () => new Observable(() => undefined),
  });
});

const renderWithMocks = (mocks: MockedResponse[]) => {
  const wrapper = ({ children }: { children: React.ReactNode }) => {
    return React.createElement(MockedProvider, { mocks }, children);
  };

  return renderHook(() => useGenerateQuiz(), { wrapper });
};

describe('useGenerateQuiz', () => {
  it('loading is true immediately after generate called', async () => {
    const quiz = mockQuiz();
    const mocks: MockedResponse[] = [
      {
        request: { query: GENERATE_QUIZ, variables: { input } },
        result: { data: { generateQuiz: quiz } },
      },
    ];

    const { result } = renderWithMocks(mocks);

    act(() => {
      void result.current.generate(input);
    });

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
  });

  it('resolves to a quiz object on success mock', async () => {
    const quiz = mockQuiz({ topic: 'Biology' });
    const mocks: MockedResponse[] = [
      {
        request: { query: GENERATE_QUIZ, variables: { input } },
        result: { data: { generateQuiz: quiz } },
      },
    ];

    const { result } = renderWithMocks(mocks);

    let generatedQuiz: Quiz | null = null;
    await act(async () => {
      generatedQuiz = await result.current.generate(input);
    });

    expect(generatedQuiz).toEqual(quiz);
    expect(result.current.quiz).toEqual(quiz);
    expect(result.current.error).toBeNull();
  });

  it('error is set on GraphQL error mock', async () => {
    const mocks: MockedResponse[] = [
      {
        request: { query: GENERATE_QUIZ, variables: { input } },
        error: new Error('GraphQL failure'),
      },
    ];

    const { result } = renderWithMocks(mocks);

    await act(async () => {
      await result.current.generate(input);
    });

    expect(result.current.error).toBeTruthy();
  });

  it('subscription progress events update progress', async () => {
    const quiz = mockQuiz();
    const mocks: MockedResponse[] = [
      {
        request: { query: GENERATE_QUIZ, variables: { input } },
        result: { data: { generateQuiz: quiz } },
      },
    ];

    const client = new ApolloClient({
      cache: new InMemoryCache(),
      link: { request: () => null } as never,
    });

    const subscribeSpy = jest.spyOn(client, 'subscribe').mockImplementation(() => {
      return new Observable((observer) => {
        observer.next({ data: { onQuizGenProgress: { percentComplete: 75 } } });
        observer.complete();
      });
    });

    apolloModule.useApolloClient.mockReturnValue(client);

    const wrapper = ({ children }: { children: React.ReactNode }) => {
      return React.createElement(
        ApolloProvider,
        {
          client,
          children: React.createElement(MockedProvider, { mocks }, children),
        },
      );
    };

    const { result } = renderHook(() => useGenerateQuiz(), { wrapper });

    await act(async () => {
      await result.current.generate(input);
    });

    await waitFor(() => {
      expect(result.current.progress).toBe(75);
    });

    subscribeSpy.mockRestore();
  });
});
