---
applyTo: "mobileapp/__tests__/**, backend/tests/**"
---

# Copilot instructions — Testing

> Applies to all test files in `mobileapp/__tests__/` and `backend/tests/`.
> Tests are first-class code — the same quality standards apply as to production code.

---

## Universal testing principles

- **Test behaviour, not implementation.** Tests should survive a refactor of the internal implementation as long as the observable behaviour is unchanged.
- **One assertion concept per test.** A test named "returns 404 when quiz not found" should only verify that specific behaviour.
- **Tests must be deterministic.** No random data, no `time.time()`, no network calls — mock or control all external dependencies.
- **Tests must be independent.** No shared mutable state between tests. Each test sets up its own fixtures and tears down after itself.
- **Tests must be fast.** Unit tests < 50ms each. Integration tests < 500ms each. Slow tests erode the feedback loop.
- **Never skip or xfail a test without a linked issue.** `@pytest.mark.skip(reason="flaky — see #123")` is acceptable. Silent skips are not.

---

## File naming and placement

| Source file | Test file |
|---|---|
| `backend/app/services/quiz_service.py` | `backend/tests/services/test_quiz_service.py` |
| `backend/app/graphql/resolvers/quiz_resolver.py` | `backend/tests/graphql/test_quiz_resolver.py` |
| `backend/app/middleware/auth_middleware.py` | `backend/tests/middleware/test_auth_middleware.py` |
| `mobileapp/src/screens/QuizPlayScreen.tsx` | `mobileapp/__tests__/screens/QuizPlayScreen.test.tsx` |
| `mobileapp/src/hooks/useGenerateQuiz.ts` | `mobileapp/__tests__/hooks/useGenerateQuiz.test.ts` |
| `mobileapp/src/components/QuestionCard.tsx` | `mobileapp/__tests__/components/QuestionCard.test.tsx` |

---

## Backend testing (Pytest)

### Fixtures — `tests/conftest.py`

All shared fixtures live in `conftest.py`. Never redefine a fixture that already exists there.

```python
import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from unittest.mock import AsyncMock, MagicMock

from app.main import app
from app.dependencies import get_db, get_current_user, get_redis
from app.models.base import Base
from app.models.user import User

# In-memory SQLite for isolated test DB — never use the real database
TEST_DATABASE_URL = "sqlite+aiosqlite:///:memory:"

@pytest_asyncio.fixture(scope="function")
async def db_session():
    engine = create_async_engine(TEST_DATABASE_URL)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    async with AsyncSession(engine) as session:
        yield session
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)

@pytest_asyncio.fixture(scope="function")
async def test_user(db_session: AsyncSession) -> User:
    user = User(id=uuid4(), email="test@example.com", hashed_password="hashed")
    db_session.add(user)
    await db_session.commit()
    return user

@pytest_asyncio.fixture(scope="function")
async def auth_token(test_user: User) -> str:
    from app.services.auth.jwt_service import JWTService
    return JWTService().encode({"sub": str(test_user.id)})

@pytest_asyncio.fixture(scope="function")
async def client(db_session: AsyncSession, test_user: User) -> AsyncClient:
    app.dependency_overrides[get_db] = lambda: db_session
    app.dependency_overrides[get_current_user] = lambda: test_user
    app.dependency_overrides[get_redis] = lambda: AsyncMock()
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
        yield c
    app.dependency_overrides.clear()

@pytest.fixture
def mock_llm_client():
    return AsyncMock(spec=LLMClient)

@pytest.fixture
def mock_quiz_repository():
    return AsyncMock(spec=QuizRepository)
```

### Unit test pattern (services)

```python
# tests/services/test_quiz_service.py
import pytest
from unittest.mock import AsyncMock, patch
from uuid import uuid4

from app.services.quiz.quiz_service import QuizService
from app.services.ai_agent.agent_service import AgentService
from app.schemas.quiz_schema import GenerateQuizInput
from app.models.quiz import Difficulty


class TestQuizService:
    """Unit tests for QuizService.generate_quiz()."""

    @pytest.fixture
    def service(self, mock_quiz_repository, mock_agent_service):
        return QuizService(
            repository=mock_quiz_repository,
            agent=mock_agent_service,
        )

    @pytest.mark.asyncio
    async def test_generate_quiz_calls_agent_with_correct_params(
        self, service, mock_agent_service, db_session, test_user
    ):
        """Agent is called with the exact params from the input."""
        input_data = GenerateQuizInput(
            topic="French Revolution",
            difficulty=Difficulty.HARD,
            question_count=5,
        )
        mock_agent_service.generate.return_value = mock_questions(5)

        await service.generate_quiz(input_data, test_user, db_session)

        mock_agent_service.generate.assert_called_once_with(input_data)

    @pytest.mark.asyncio
    async def test_generate_quiz_persists_to_database(
        self, service, mock_quiz_repository, db_session, test_user
    ):
        """Generated quiz is saved via the repository."""
        mock_agent_service.generate.return_value = mock_questions(3)

        await service.generate_quiz(GenerateQuizInput(...), test_user, db_session)

        mock_quiz_repository.create.assert_awaited_once()

    @pytest.mark.asyncio
    async def test_generate_quiz_raises_on_agent_failure(
        self, service, mock_agent_service, db_session, test_user
    ):
        """QuizGenerationError is raised when the agent fails — not the internal LLM error."""
        mock_agent_service.generate.side_effect = ParseError("LLM returned invalid JSON")

        with pytest.raises(QuizGenerationError):
            await service.generate_quiz(GenerateQuizInput(...), test_user, db_session)
```

### Unit test pattern (resolvers)

```python
# tests/graphql/test_quiz_resolver.py
import pytest
from strawberry.test import GraphQLTestClient

GENERATE_QUIZ_MUTATION = """
  mutation GenerateQuiz($input: GenerateQuizInput!) {
    generateQuiz(input: $input) {
      id
      topic
      status
      questions { id text }
    }
  }
"""

class TestQuizResolver:

    @pytest.mark.asyncio
    async def test_generate_quiz_returns_quiz(self, client, mock_quiz_service):
        mock_quiz_service.generate_quiz.return_value = mock_quiz()

        response = await client.post("/graphql", json={
            "query": GENERATE_QUIZ_MUTATION,
            "variables": {"input": {"topic": "Biology", "difficulty": "EASY", "questionCount": 5}},
        })

        assert response.status_code == 200
        data = response.json()
        assert "errors" not in data
        assert data["data"]["generateQuiz"]["topic"] == "Biology"

    @pytest.mark.asyncio
    async def test_generate_quiz_requires_auth(self, client):
        """Unauthenticated request returns UNAUTHENTICATED error."""
        # Override to remove auth
        app.dependency_overrides[get_current_user] = lambda: None

        response = await client.post("/graphql", json={
            "query": GENERATE_QUIZ_MUTATION,
            "variables": {"input": {"topic": "Biology", "difficulty": "EASY", "questionCount": 5}},
        })

        data = response.json()
        assert data["errors"][0]["extensions"]["code"] == "UNAUTHENTICATED"
```

### Unit test pattern (middleware)

```python
# tests/middleware/test_auth_middleware.py
import pytest

class TestAuthMiddleware:

    @pytest.mark.asyncio
    async def test_valid_token_attaches_user_to_state(self, client, auth_token):
        response = await client.get(
            "/graphql",
            headers={"Authorization": f"Bearer {auth_token}"},
        )
        assert response.status_code == 200

    @pytest.mark.asyncio
    async def test_missing_token_returns_401(self, client):
        app.dependency_overrides[get_current_user] = original_get_current_user
        response = await client.post("/graphql", json={"query": "{ me { id } }"})
        assert response.status_code == 401

    @pytest.mark.asyncio
    async def test_expired_token_returns_401(self, client):
        expired_token = JWTService().encode({"sub": "user-id", "exp": 0})
        response = await client.post(
            "/graphql",
            headers={"Authorization": f"Bearer {expired_token}"},
            json={"query": "{ me { id } }"},
        )
        assert response.status_code == 401
```

### Integration test pattern

```python
# tests/integration/test_generate_quiz.py
import pytest
from unittest.mock import AsyncMock, patch

class TestGenerateQuizIntegration:
    """
    Full stack integration: HTTP request → resolver → service → mocked LLM → DB → response.
    The LLM client is the only component mocked — everything else is real.
    """

    @pytest.mark.asyncio
    async def test_full_generate_quiz_flow(self, client, auth_token, db_session):
        mock_llm_response = json.dumps({"questions": [mock_question_dict() for _ in range(3)]})

        with patch("app.services.ai_agent.llm_client.LLMClient.call", return_value=mock_llm_response):
            response = await client.post(
                "/graphql",
                headers={"Authorization": f"Bearer {auth_token}"},
                json={
                    "query": GENERATE_QUIZ_MUTATION,
                    "variables": {"input": {"topic": "Astronomy", "difficulty": "MEDIUM", "questionCount": 3}},
                },
            )

        assert response.status_code == 200
        data = response.json()
        assert "errors" not in data
        assert len(data["data"]["generateQuiz"]["questions"]) == 3

        # Verify it was persisted to the test DB
        saved = await db_session.get(Quiz, data["data"]["generateQuiz"]["id"])
        assert saved is not None
        assert saved.topic == "Astronomy"
```

---

## Mobile testing (Jest + React Testing Library)

### Setup conventions

```typescript
// __tests__/setup.ts — imported by jest.config.ts setupFilesAfterFramework
import '@testing-library/react-native/extend-expect';

// Mock React Navigation globally
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: jest.fn(), goBack: jest.fn() }),
  useRoute: () => ({ params: {} }),
}));

// Mock AsyncStorage globally
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);
```

### Component test pattern

```typescript
// __tests__/components/QuestionCard.test.tsx
import React from 'react';
import { render, screen } from '@testing-library/react-native';
import userEvent from '@testing-library/user-event';
import { QuestionCard } from '../../src/components/QuestionCard';
import { mockQuestion } from '../helpers/mockData';

describe('QuestionCard', () => {
  it('renders the question text', () => {
    render(<QuestionCard question={mockQuestion()} onAnswerSelect={jest.fn()} />);
    expect(screen.getByText(mockQuestion().text)).toBeTruthy();
  });

  it('renders all answer options', () => {
    const question = mockQuestion({ optionCount: 4 });
    render(<QuestionCard question={question} onAnswerSelect={jest.fn()} />);
    question.options.forEach(option => {
      expect(screen.getByText(option.text)).toBeTruthy();
    });
  });

  it('calls onAnswerSelect with the answer id when an option is pressed', async () => {
    const onAnswerSelect = jest.fn();
    const question = mockQuestion();
    render(<QuestionCard question={question} onAnswerSelect={onAnswerSelect} />);

    await userEvent.press(screen.getByText(question.options[0].text));

    expect(onAnswerSelect).toHaveBeenCalledWith(question.options[0].id);
    expect(onAnswerSelect).toHaveBeenCalledTimes(1);
  });

  it('disables all options when isDisabled is true', () => {
    const question = mockQuestion();
    render(<QuestionCard question={question} onAnswerSelect={jest.fn()} isDisabled />);
    question.options.forEach(option => {
      expect(screen.getByText(option.text)).toBeDisabled();
    });
  });
});
```

### Screen test pattern

```typescript
// __tests__/screens/QuizSetupScreen.test.tsx
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react-native';
import userEvent from '@testing-library/user-event';
import { MockedProvider } from '@apollo/client/testing';
import { QuizSetupScreen } from '../../src/screens/QuizSetupScreen';
import { GENERATE_QUIZ } from '../../src/graphql/mutations/generateQuiz';

const mockNavigation = { navigate: jest.fn() };

const successMock = {
  request: {
    query: GENERATE_QUIZ,
    variables: { input: { topic: 'Biology', difficulty: 'EASY', questionCount: 5 } },
  },
  result: { data: { generateQuiz: { id: 'quiz-1', status: 'READY' } } },
};

describe('QuizSetupScreen', () => {
  beforeEach(() => jest.clearAllMocks());

  it('shows a validation error when topic is empty and submit is pressed', async () => {
    render(
      <MockedProvider>
        <QuizSetupScreen navigation={mockNavigation as any} />
      </MockedProvider>
    );

    await userEvent.press(screen.getByText('Generate quiz'));

    expect(screen.getByText('Topic is required')).toBeTruthy();
  });

  it('navigates to QuizPlay after successful generation', async () => {
    render(
      <MockedProvider mocks={[successMock]} addTypename={false}>
        <QuizSetupScreen navigation={mockNavigation as any} />
      </MockedProvider>
    );

    await userEvent.type(screen.getByPlaceholderText('Enter a topic'), 'Biology');
    await userEvent.press(screen.getByText('Generate quiz'));

    await waitFor(() => {
      expect(mockNavigation.navigate).toHaveBeenCalledWith('QuizPlay', { quizId: 'quiz-1' });
    });
  });
});
```

### Hook test pattern

```typescript
// __tests__/hooks/useQuizSession.test.ts
import { renderHook, act } from '@testing-library/react-native';
import { useQuizSession } from '../../src/hooks/useQuizSession';
import { mockQuiz } from '../helpers/mockData';

describe('useQuizSession', () => {
  it('starts at question index 0', () => {
    const { result } = renderHook(() => useQuizSession(mockQuiz()));
    expect(result.current.currentIndex).toBe(0);
  });

  it('advances to the next question after submitting an answer', () => {
    const { result } = renderHook(() => useQuizSession(mockQuiz({ questionCount: 3 })));

    act(() => result.current.submitAnswer('answer-id-1'));

    expect(result.current.currentIndex).toBe(1);
  });

  it('calculates the score correctly after all questions are answered', () => {
    const quiz = mockQuiz({ questionCount: 2 });
    const { result } = renderHook(() => useQuizSession(quiz));

    act(() => result.current.submitAnswer(quiz.questions[0].options[0].id)); // correct
    act(() => result.current.submitAnswer(quiz.questions[1].options[1].id)); // wrong

    expect(result.current.score).toBe(0.5);
    expect(result.current.isComplete).toBe(true);
  });
});
```

### Shared mock data helpers

```typescript
// __tests__/helpers/mockData.ts
// ALWAYS: use factory functions — never inline mock objects in test files

export const mockAnswer = (overrides = {}): Answer => ({
  id: `answer-${Math.random().toString(36).slice(2)}`,
  text: 'A sample answer',
  ...overrides,
});

export const mockQuestion = (overrides: Partial<{ optionCount: number }> & Partial<Question> = {}): Question => {
  const { optionCount = 4, ...rest } = overrides;
  return {
    id: `question-${Math.random().toString(36).slice(2)}`,
    text: 'What is the capital of France?',
    options: Array.from({ length: optionCount }, (_, i) => mockAnswer({ text: `Option ${i + 1}` })),
    hint: null,
    ...rest,
  };
};

export const mockQuiz = (overrides: Partial<{ questionCount: number }> & Partial<Quiz> = {}): Quiz => {
  const { questionCount = 5, ...rest } = overrides;
  return {
    id: `quiz-${Math.random().toString(36).slice(2)}`,
    topic: 'General Knowledge',
    difficulty: 'MEDIUM',
    status: 'READY',
    questions: Array.from({ length: questionCount }, () => mockQuestion()),
    generatedAt: new Date().toISOString(),
    ...rest,
  };
};
```

---

## Coverage requirements

| Layer | Minimum coverage |
|-------|------------------|
| Backend services | 90% line coverage |
| Backend resolvers | 85% line coverage |
| Backend middleware | 95% line coverage |
| Mobile hooks | 90% line coverage |
| Mobile components | 80% line coverage |
| Mobile screens | 75% line coverage |

Run backend coverage: `pytest --cov=app --cov-report=term-missing tests/`
Run mobile coverage: `jest --coverage`

Coverage below the thresholds blocks the CI pipeline — do not suppress warnings with `# noqa` or `// istanbul ignore` without a linked issue.