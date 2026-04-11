# QuizMaster Mobile App

Expo-based React Native client for QuizMaster.

## Tech Stack

- Expo SDK 51
- React Native + TypeScript
- Apollo Client (GraphQL)
- React Navigation
- Zustand
- Jest + React Native Testing Library

## Prerequisites

- Node.js 18+
- pnpm 10+
- Xcode (for iOS simulator)
- Android Studio (for Android emulator)

## Install

```bash
pnpm install
```

## Run the App

Start Expo dev server:

```bash
pnpm start
```

Run iOS:

```bash
pnpm ios
```

Run Android:

```bash
pnpm android
```

Run Web:

```bash
pnpm web
```

If Metro cache issues appear, restart with:

```bash
npx expo start -c
```

## Quality Commands

Type-check:

```bash
pnpm typecheck
```

Lint:

```bash
pnpm lint
```

Tests:

```bash
pnpm test
```

## Project Structure

```text
mobileapp/
├── App.tsx
├── index.js
├── app.json
├── src/
│   ├── components/
│   ├── graphql/
│   │   ├── mutations/
│   │   ├── queries/
│   │   └── subscriptions/
│   ├── hooks/
│   ├── navigation/
│   ├── screens/
│   └── types/
└── __tests__/
```

## Notes

- Apollo client is initialized in `src/graphql/client.ts` and provided in `App.tsx`.
- Current GraphQL endpoint is configured for local development and should be updated for staging/production environments.
