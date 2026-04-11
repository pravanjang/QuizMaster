import { ApolloProvider } from '@apollo/client';
import React from 'react';

import { apolloClient } from './src/graphql/client';
import { AppNavigator } from './src/navigation/AppNavigator';

/** Root Expo application entry point. */
const App: React.FC = () => {
  return (
    <ApolloProvider client={apolloClient}>
      <AppNavigator />
    </ApolloProvider>
  );
};

export default App;
