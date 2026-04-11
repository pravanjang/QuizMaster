import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client';

/**
 * App-level Apollo client for Expo runtime.
 * Uses a local GraphQL endpoint until backend integration is finalized.
 */
export const apolloClient = new ApolloClient({
  link: new HttpLink({
    uri: 'http://localhost:4000/graphql',
  }),
  cache: new InMemoryCache(),
});
