import { render, screen } from '@testing-library/react-native';
import React from 'react';

import { ProgressBar } from '../../src/components/ProgressBar';

describe('ProgressBar', () => {
  it('renders with correct testID', () => {
    render(<ProgressBar percent={30} testID="quiz-progress" />);

    expect(screen.getByTestId('quiz-progress')).toBeTruthy();
  });

  it('width reflects percent prop', () => {
    render(<ProgressBar percent={45} testID="quiz-progress" />);

    const fill = screen.getByTestId('quiz-progress-fill');
    expect(fill.props.style).toEqual(
      expect.arrayContaining([expect.objectContaining({ width: '45%' })]),
    );
  });

  it('accepts color prop', () => {
    render(<ProgressBar percent={45} color="#F97316" testID="quiz-progress" />);

    const fill = screen.getByTestId('quiz-progress-fill');
    expect(fill.props.style).toEqual(
      expect.arrayContaining([expect.objectContaining({ backgroundColor: '#F97316' })]),
    );
  });
});
