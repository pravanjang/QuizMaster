import { ApolloProvider } from '@apollo/client';
import React, { useEffect } from 'react';

import { apolloClient } from './src/graphql/client';
import { useStartupSplash } from './src/hooks/useStartupSplash';
import { AppNavigator } from './src/navigation/AppNavigator';

import * as SplashScreen from 'expo-splash-screen';

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync().catch(() => {
  // Reloading during development can trigger a race; safely ignore.
});


/** Root Expo application entry point. */
const App: React.FC = () => {
  const { isVisible } = useStartupSplash();

  useEffect(() => {
    async function handleSplashScreen() {
      if (!isVisible) {
        // Hide native splash only after startup work is complete.
        await SplashScreen.hideAsync();
      }
    }
    
    handleSplashScreen();
  }, [isVisible]);

  return (
    <ApolloProvider client={apolloClient}>
      <AppNavigator />
    </ApolloProvider>
  );
};

export default App;
