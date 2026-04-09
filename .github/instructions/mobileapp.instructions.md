---
applyTo: "mobileapp/**"
---

# Copilot instructions — React Native mobile (`mobileapp/`)

> Applies to all files under `mobileapp/`. Stack: React Native · TypeScript · Apollo Client · Zustand · React Navigation.

---

## Folder conventions

When creating a new file, place it according to this map — never deviate:

| What you are creating | Where it goes |
|-----------------------|---------------|
| A full screen | `src/screens/` |
| A reusable UI component | `src/components/` |
| A custom hook | `src/hooks/` |
| A GraphQL query document | `src/graphql/queries/` |
| A GraphQL mutation document | `src/graphql/mutations/` |
| A GraphQL subscription document | `src/graphql/subscriptions/` |
| A Zustand store slice | `src/store/` |
| A shared TypeScript type | `src/types/` |
| A pure utility function | `src/utils/` |
| A test for any of the above | `__tests__/<same-subfolder>/` |

---

## TypeScript rules

```typescript
// ALWAYS: explicit return types on all functions
const formatScore = (raw: number): string => `${Math.round(raw * 100)}%`;

// ALWAYS: Props interface defined above the component, never inline
interface QuestionCardProps {
  question: Question;
  onAnswerSelect: (answerId: string) => void;
  isDisabled?: boolean;
}
export const QuestionCard: React.FC<QuestionCardProps> = ({ question, onAnswerSelect, isDisabled = false }) => { ... };

// NEVER: any type
const handleResponse = (data: any) => { ... };       // wrong
const handleResponse = (data: QuizResponse) => { ... }; // correct

// NEVER: non-null assertion without a guard
const name = user!.name;         // wrong
const name = user?.name ?? '';   // correct

// ALWAYS: discriminated unions for state
type QuizState =
  | { status: 'idle' }
  | { status: 'generating'; progress: number }
  | { status: 'ready'; quiz: Quiz }
  | { status: 'error'; message: string };
```

---

## Component rules

```typescript
// ALWAYS: functional components with named exports — never default exports for components
export const AnswerOption: React.FC<AnswerOptionProps> = ({ ... }) => { ... };

// ALWAYS: StyleSheet.create — never inline style objects in JSX
const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  label: { fontSize: 16, fontWeight: '500' },
});

// NEVER: logic inside JSX return — extract to variables or sub-components
// Wrong
return <View>{items.filter(i => i.active).map(i => <Item key={i.id} {...i} />)}</View>;
// Correct
const activeItems = items.filter(i => i.active);
return <View>{activeItems.map(i => <Item key={i.id} {...i} />)}</View>;

// ALWAYS: explicit key prop using stable IDs, never array index
items.map((item, index) => <Item key={index} />);   // wrong
items.map(item => <Item key={item.id} />);           // correct

// ALWAYS: memoize expensive components
export const QuestionCard = React.memo<QuestionCardProps>(({ question, onAnswerSelect }) => { ... });

// ALWAYS: useCallback for functions passed as props to memoized children
const handleSelect = useCallback((id: string) => {
  submitAnswer({ variables: { answerId: id } });
}, [submitAnswer]);
```

---

## Hooks rules

```typescript
// ALWAYS: single-purpose hooks — one concern per hook file
// useGenerateQuiz.ts handles ONLY quiz generation state and side effects

// ALWAYS: return a typed object, never a positional tuple (beyond useState)
// Wrong
const useQuizSession = () => [question, nextQuestion, score];
// Correct
const useQuizSession = (): QuizSessionHook => ({ question, nextQuestion, score });

// ALWAYS: clean up subscriptions and timers in useEffect return
useEffect(() => {
  const subscription = quizProgress.subscribe(handler);
  return () => subscription.unsubscribe();
}, []);

// ALWAYS: handle all three Apollo states — loading, error, data
const { data, loading, error } = useQuery(GET_QUIZ, { variables: { id } });
if (loading) return <LoadingDots />;
if (error) return <ErrorMessage message={error.message} />;
if (!data) return null;
```

---

## GraphQL rules (client side)

```typescript
// ALWAYS: define query/mutation documents in src/graphql/ — never inline in components or hooks
// Wrong — inline gql in a hook
const { data } = useQuery(gql`query { getQuiz(id: $id) { ... } }`);
// Correct — import from graphql folder
import { GET_QUIZ } from '../graphql/queries/getQuiz';
const { data } = useQuery(GET_QUIZ, { variables: { id } });

// ALWAYS: use typed hooks (useQuery<ResponseType, VariablesType>)
const { data } = useQuery<GetQuizQuery, GetQuizQueryVariables>(GET_QUIZ, { variables: { id } });

// ALWAYS: handle optimistic UI for mutations that update visible state
const [saveQuiz] = useMutation(SAVE_QUIZ, {
  optimisticResponse: { saveQuiz: { __typename: 'Quiz', id, saved: true } },
  update(cache, { data }) { /* update cache */ },
});

// NEVER: call refetchQueries by string name — use the document node
refetchQueries: [GET_HISTORY];           // correct
refetchQueries: ['GetQuizHistory'];      // wrong — fragile string reference
```

---

## State management rules (Zustand)

```typescript
// ALWAYS: one store per domain — quizStore, authStore — never one global store
// ALWAYS: define the store interface above the create() call
interface QuizStore {
  activeQuiz: Quiz | null;
  currentIndex: number;
  answers: Record<string, string>;
  setActiveQuiz: (quiz: Quiz) => void;
  submitAnswer: (questionId: string, answerId: string) => void;
  reset: () => void;
}

// ALWAYS: use selectors to subscribe to slices, not the whole store
// Wrong — re-renders on any store change
const store = useQuizStore();
// Correct — only re-renders when currentIndex changes
const currentIndex = useQuizStore(state => state.currentIndex);

// ALWAYS: reset store state on logout and on unmount of the quiz flow
```

---

## Navigation rules

```typescript
// ALWAYS: use typed navigation props
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/routes';

type Props = NativeStackScreenProps<RootStackParamList, 'QuizPlay'>;
export const QuizPlayScreen: React.FC<Props> = ({ navigation, route }) => { ... };

// ALWAYS: define all route params in routes.ts — never pass untyped params
export type RootStackParamList = {
  Home: undefined;
  QuizSetup: undefined;
  QuizPlay: { quizId: string };
  History: undefined;
};

// NEVER: navigate by string literal outside of routes.ts
navigation.navigate('QuizPlay' as any);   // wrong
navigation.navigate('QuizPlay', { quizId }); // correct with typed params
```

---

## Error handling (mobile)

```typescript
// ALWAYS: wrap screen-level data fetching in an ErrorBoundary
// ALWAYS: show user-friendly messages — never raw Apollo error strings
const getFriendlyError = (error: ApolloError): string => {
  if (error.networkError) return 'Check your connection and try again.';
  if (error.graphQLErrors?.[0]?.extensions?.code === 'UNAUTHENTICATED') return 'Please sign in again.';
  return 'Something went wrong. Please try again.';
};

// ALWAYS: log errors to the observability service, not console
import { logger } from '../utils/logger';
logger.error('generateQuiz failed', { error, variables });
```

---

## Testing rules (mobile)

```typescript
// ALWAYS: use @testing-library/react-native — never test implementation details
// ALWAYS: mock Apollo operations with MockedProvider
import { MockedProvider } from '@apollo/client/testing';
const mocks = [{ request: { query: GET_QUIZ, variables: { id: '1' } }, result: { data: { quiz: mockQuiz } } }];
render(<MockedProvider mocks={mocks}><QuizPlayScreen /></MockedProvider>);

// ALWAYS: test behaviour — what the user sees and does — not internal state
// Wrong
expect(component.state.currentIndex).toBe(1);
// Correct
expect(screen.getByText('Question 2 of 10')).toBeTruthy();

// ALWAYS: use userEvent over fireEvent for interaction testing
await userEvent.press(screen.getByText('Submit'));

// Test file naming: ComponentName.test.tsx, hookName.test.ts
// One describe block per component/hook, one it() per behaviour
```