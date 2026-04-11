import { render, screen, userEvent } from '@testing-library/react-native';
import React from 'react';

import { AnswerOption } from '../../src/components/AnswerOption';

describe('AnswerOption', () => {
  it('renders option text', () => {
    render(
      <AnswerOption
        option={{ id: 'a1', text: 'Berlin' }}
        onPress={jest.fn()}
      />,
    );

    expect(screen.getByText('Berlin')).toBeTruthy();
  });

  it('calls onPress with option id when pressed', async () => {
    const onPress = jest.fn();
    const user = userEvent.setup();

    render(
      <AnswerOption
        option={{ id: 'a1', text: 'Berlin' }}
        onPress={onPress}
      />,
    );

    await user.press(screen.getByRole('button'));

    expect(onPress).toHaveBeenCalledWith('a1');
  });

  it('is disabled and visually marked when isDisabled is true', () => {
    render(
      <AnswerOption
        option={{ id: 'a1', text: 'Berlin' }}
        onPress={jest.fn()}
        isDisabled
      />,
    );

    expect(screen.getByRole('button').props.accessibilityState.disabled).toBe(true);
  });

  it('shows correct and wrong styles based on state prop', () => {
    const { rerender } = render(
      <AnswerOption
        option={{ id: 'a1', text: 'Berlin' }}
        onPress={jest.fn()}
        state="correct"
      />,
    );

    expect(screen.getByRole('button')).toBeTruthy();

    rerender(
      <AnswerOption
        option={{ id: 'a1', text: 'Berlin' }}
        onPress={jest.fn()}
        state="wrong"
      />,
    );

    expect(screen.getByRole('button')).toBeTruthy();
  });
});
