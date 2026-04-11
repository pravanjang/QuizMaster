import { render, screen, userEvent } from '@testing-library/react-native';
import React from 'react';

import { QuestionCard } from '../../src/components/QuestionCard';

const question = {
  id: 'q1',
  text: 'What is 2 + 2?',
  hint: 'It is an even number.',
  options: [
    { id: 'a1', text: '4' },
    { id: 'a2', text: '5' },
  ],
};

describe('QuestionCard', () => {
  it('renders question text', () => {
    render(<QuestionCard question={question} onAnswerSelect={jest.fn()} />);

    expect(screen.getByText('What is 2 + 2?')).toBeTruthy();
  });

  it('renders all AnswerOption children', () => {
    render(<QuestionCard question={question} onAnswerSelect={jest.fn()} />);

    expect(screen.getByText('4')).toBeTruthy();
    expect(screen.getByText('5')).toBeTruthy();
  });

  it('shows hint text when showHint is true and hint exists', () => {
    render(<QuestionCard question={question} onAnswerSelect={jest.fn()} showHint />);

    expect(screen.getByText('It is an even number.')).toBeTruthy();
  });

  it('onAnswerSelect is called with the correct answer id', async () => {
    const onAnswerSelect = jest.fn();
    const user = userEvent.setup();

    render(<QuestionCard question={question} onAnswerSelect={onAnswerSelect} />);

    await user.press(screen.getByText('5'));

    expect(onAnswerSelect).toHaveBeenCalledWith('a2');
  });
});
