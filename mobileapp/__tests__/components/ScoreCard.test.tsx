import { render, screen, userEvent } from '@testing-library/react-native';
import React from 'react';

import { ScoreCard } from '../../src/components/ScoreCard';

describe('ScoreCard', () => {
  it('displays score as X / Y', () => {
    render(<ScoreCard score={3} totalQuestions={5} onRestart={jest.fn()} />);

    expect(screen.getByText('3 / 5')).toBeTruthy();
  });

  it('displays percentage rounded to nearest integer', () => {
    render(<ScoreCard score={2} totalQuestions={3} onRestart={jest.fn()} />);

    expect(screen.getByText('67%')).toBeTruthy();
  });

  it('shows Pass when score is at least 0.6 and Fail otherwise', () => {
    const { rerender } = render(<ScoreCard score={3} totalQuestions={5} onRestart={jest.fn()} />);

    expect(screen.getByText('Pass')).toBeTruthy();

    rerender(<ScoreCard score={2} totalQuestions={5} onRestart={jest.fn()} />);
    expect(screen.getByText('Fail')).toBeTruthy();
  });

  it('Play again button calls onRestart', async () => {
    const onRestart = jest.fn();
    const user = userEvent.setup();

    render(<ScoreCard score={3} totalQuestions={5} onRestart={onRestart} />);

    await user.press(screen.getByRole('button', { name: 'Play again' }));

    expect(onRestart).toHaveBeenCalledTimes(1);
  });
});
