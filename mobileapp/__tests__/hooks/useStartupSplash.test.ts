import { act, renderHook } from '@testing-library/react-native';

import { useStartupSplash } from '../../src/hooks/useStartupSplash';

describe('useStartupSplash', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('starts visible at zero progress', () => {
    const { result } = renderHook(() => useStartupSplash());

    expect(result.current.isVisible).toBe(true);
    expect(result.current.progress).toBe(0);
  });

  it('increments progress by 10 percent every second', () => {
    const { result } = renderHook(() => useStartupSplash());

    act(() => {
      jest.advanceTimersByTime(3000);
    });

    expect(result.current.isVisible).toBe(true);
    expect(result.current.progress).toBe(30);
  });

  it('hides after ten seconds and reaches one hundred percent', () => {
    const { result } = renderHook(() => useStartupSplash());

    act(() => {
      jest.advanceTimersByTime(10000);
    });

    expect(result.current.isVisible).toBe(false);
    expect(result.current.progress).toBe(100);
  });
});