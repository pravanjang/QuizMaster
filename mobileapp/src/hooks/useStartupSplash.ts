import { useEffect, useMemo, useState } from 'react';

interface StartupSplashState {
  isVisible: boolean;
  progress: number;
}

const SPLASH_DURATION_SECONDS = 10;
const SPLASH_STEP_PERCENT = 100 / SPLASH_DURATION_SECONDS;

/** Controls the timed startup splash shown while the app boots in development. */
export const useStartupSplash = (): StartupSplashState => {
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setElapsedSeconds((previousSeconds) => {
        if (previousSeconds >= SPLASH_DURATION_SECONDS) {
          clearInterval(intervalId);
          return previousSeconds;
        }

        return previousSeconds + 1;
      });
    }, 1000);

    return () => clearInterval(intervalId);
  }, []);

  return useMemo<StartupSplashState>(() => {
    const progress = Math.min(elapsedSeconds * SPLASH_STEP_PERCENT, 100);

    return {
      isVisible: elapsedSeconds < SPLASH_DURATION_SECONDS,
      progress,
    };
  }, [elapsedSeconds]);
};