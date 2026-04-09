---
applyTo: "backend/**"
---

# Copilot instructions — FastAPI backend (`backend/`)

> Applies to all files under `backend/`. Stack: Python 3.11+ · FastAPI · Strawberry GraphQL · SQLAlchemy (async) · Alembic · Redis · Pytest.

---

## Folder conventions

When creating a new file, place it according to this map — never deviate:

| What you are creating | Where it goes |
|---|---|
| A Strawberry GraphQL type | `app/graphql/types/` |
| A GraphQL resolver | `app/graphql/resolvers/` |
| A business logic service | `app/services/<domain>/` |
| A database query function | `app/services/<domain>/<domain>_repository.py` |
| A SQLAlchemy ORM model | `app/models/` |
| A Pydantic request/response schema | `app/schemas/` |
| A FastAPI `Depends()` function | `app/dependencies.py` |
| A middleware class | `app/middleware/` |
| A cache helper | `app/cache/` |
| A configuration value | `app/config/settings.py` |
| A test for any of the above | `tests/<same-subfolder>/test_<filename>.py` |

---

## Python rules

```python
# ALWAYS: full type annotations on every function signature
async def generate_quiz(
    params: GenerateQuizInput,
    db: AsyncSession,
    current_user: User,
) -> Quiz:
    ...

# ALWAYS: Pydantic models for all data shapes crossing service boundaries
class GenerateQuizInput(BaseModel):
    topic: str = Field(..., min_length=2, max_length=200)
    difficulty: Difficulty
    question_count: int = Field(..., ge=1, le=50)
    language: str = Field(default="en", pattern=r"^[a-z]{2}$")

# NEVER: mutable default arguments
def process(items: list[str] = []):  # wrong — shared mutable default
def process(items: list[str] | None = None):  # correct

# ALWAYS: use dataclasses or Pydantic — never plain dicts for structured data
def get_quiz(id: str) -> dict:          # wrong — untyped dict
def get_quiz(id: str) -> QuizOut:       # correct — typed model

# ALWAYS: f-strings for formatting — never % or .format()
message = "Quiz %s generated" % quiz_id           # wrong
message = f"Quiz {quiz_id} generated"             # correct

# ALWAYS: pathlib for file paths — never os.path string joins
path = os.path.join(base, "output", "quiz.json")  # wrong
path = Path(base) / "output" / "quiz.json"        # correct
```

---

## FastAPI rules

```python
# ALWAYS: group related routes with APIRouter — never register routes on app directly
router = APIRouter(prefix="/api/v1/quizzes", tags=["quizzes"])

# ALWAYS: use response_model to control output shape — never return raw dicts
@router.get("/{quiz_id}", response_model=QuizOut, status_code=200)
async def get_quiz(quiz_id: UUID, db: AsyncSession = Depends(get_db)) -> QuizOut:
    ...

# ALWAYS: declare all dependencies in app/dependencies.py and inject with Depends()
# Wrong — creating session inline
@router.get("/")
async def list_quizzes():
    async with AsyncSession(engine) as db:  # wrong — bypasses dependency injection
        ...

# Correct — using the centralised dependency
@router.get("/")
async def list_quizzes(db: AsyncSession = Depends(get_db)):
    ...

# ALWAYS: use HTTPException with explicit status codes and detail messages
raise HTTPException(status_code=404, detail=f"Quiz {quiz_id} not found")
raise HTTPException(status_code=403, detail="Insufficient permissions")

# ALWAYS: use lifespan context manager for startup/shutdown — not @app.on_event
from contextlib import asynccontextmanager

@asynccontextmanager
async def lifespan(app: FastAPI):
    await redis_client.connect()
    yield
    await redis_client.disconnect()

app = FastAPI(lifespan=lifespan)

# NEVER: block the event loop — all I/O must be async
import time; time.sleep(2)           # wrong — blocks the event loop
await asyncio.sleep(2)               # correct
```

---

## SQLAlchemy rules

```python
# ALWAYS: async sessions everywhere — never use synchronous Session
from sqlalchemy.ext.asyncio import AsyncSession

# ALWAYS: keep all queries inside repository files — never in services or resolvers
# Wrong — query in a service
class QuizService:
    async def get_quiz(self, quiz_id: UUID, db: AsyncSession) -> Quiz:
        return await db.execute(select(Quiz).where(Quiz.id == quiz_id))  # wrong

# Correct — service delegates to repository
class QuizService:
    async def get_quiz(self, quiz_id: UUID, db: AsyncSession) -> QuizOut:
        quiz = await self.repository.get_by_id(quiz_id, db)
        if not quiz:
            raise QuizNotFoundError(quiz_id)
        return QuizOut.model_validate(quiz)

# ALWAYS: use select() — never Query API (legacy)
result = await db.execute(select(Quiz).where(Quiz.user_id == user_id).limit(20))
quizzes = result.scalars().all()

# ALWAYS: explicit column loading — never rely on lazy loading with async sessions
result = await db.execute(
    select(Quiz)
    .options(selectinload(Quiz.questions).selectinload(Question.answers))
    .where(Quiz.id == quiz_id)
)

# ALWAYS: use UUID primary keys — never integer auto-increment
class Quiz(Base):
    __tablename__ = "quizzes"
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    created_at: Mapped[datetime] = mapped_column(default=func.now())
    updated_at: Mapped[datetime] = mapped_column(default=func.now(), onupdate=func.now())
```

---

## AI agent service rules

The `app/services/ai_agent/` module is the only code that interacts with the LLM. Treat it as a black box from the outside.

```python
# ALWAYS: agent_service.py is the only public interface — import nothing else from ai_agent/
from app.services.ai_agent.agent_service import AgentService   # correct
from app.services.ai_agent.llm_client import LLMClient         # wrong — internal detail

# ALWAYS: prompt_builder.py takes typed input, returns a typed PromptPayload — never raw strings
@dataclass
class PromptPayload:
    system: str
    user: str
    max_tokens: int

def build_quiz_prompt(params: GenerateQuizInput) -> PromptPayload:
    ...

# ALWAYS: output_parser.py raises ParseError on invalid LLM output — never returns None
def parse_questions(raw: str) -> list[Question]:
    try:
        data = json.loads(raw)
        return [Question.model_validate(q) for q in data["questions"]]
    except (json.JSONDecodeError, ValidationError, KeyError) as e:
        raise ParseError(f"LLM output invalid: {e}") from e

# ALWAYS: llm_client.py retries on transient errors — use tenacity
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type

@retry(
    stop=stop_after_attempt(3),
    wait=wait_exponential(multiplier=1, min=2, max=10),
    retry=retry_if_exception_type(LLMTransientError),
)
async def call_llm(self, payload: PromptPayload) -> str:
    ...
```

---

## Strawberry GraphQL rules

```python
# ALWAYS: Strawberry types in graphql/types/ are API types — never reuse SQLAlchemy models directly
@strawberry.type
class Quiz:
    id: strawberry.ID
    topic: str
    difficulty: Difficulty
    generated_at: datetime

# ALWAYS: resolvers are thin — delegate immediately to a service
@strawberry.type
class Mutation:
    @strawberry.mutation
    async def generate_quiz(
        self,
        input: GenerateQuizInput,
        info: strawberry.types.Info,
    ) -> Quiz:
        ctx: GraphQLContext = info.context
        return await ctx.quiz_service.generate_quiz(input, ctx.current_user, ctx.db)

# ALWAYS: use strawberry.UNSET for optional input fields — never None as sentinel
@strawberry.input
class UpdateQuizInput:
    topic: str | None = strawberry.UNSET
    difficulty: Difficulty | None = strawberry.UNSET

# ALWAYS: subscriptions use async generators
@strawberry.type
class Subscription:
    @strawberry.subscription
    async def quiz_gen_progress(
        self, quiz_id: strawberry.ID, info: strawberry.types.Info
    ) -> AsyncGenerator[QuizProgress, None]:
        async for event in info.context.pubsub.subscribe(f"quiz:{quiz_id}"):
            yield QuizProgress(message=event["message"], percent=event["percent"])

# ALWAYS: mark deprecated fields with @strawberry.deprecated — never remove fields directly
old_field: str = strawberry.field(deprecation_reason="Use newField instead")
```

---

## Configuration and environment rules

```python
# ALWAYS: all settings in app/config/settings.py using Pydantic BaseSettings
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    database_url: str
    redis_url: str
    llm_api_key: str
    jwt_secret: str
    jwt_expire_minutes: int = 60
    llm_max_retries: int = 3
    quiz_cache_ttl_seconds: int = 3600

settings = Settings()

# ALWAYS: import settings — never os.environ
import os; os.environ["LLM_API_KEY"]   # wrong
from app.config.settings import settings; settings.llm_api_key  # correct

# ALWAYS: validate all settings at startup — fail fast rather than fail at runtime
# Pydantic BaseSettings raises ValidationError on startup if required fields are missing
```

---

## Error handling (backend)

```python
# ALWAYS: define domain-specific exceptions in each service module
class QuizNotFoundError(Exception):
    def __init__(self, quiz_id: UUID):
        self.quiz_id = quiz_id
        super().__init__(f"Quiz {quiz_id} not found")

class ParseError(Exception): ...
class LLMTransientError(Exception): ...
class QuizGenerationError(Exception): ...

# ALWAYS: map domain exceptions to GraphQL errors in resolvers — never leak internals
try:
    quiz = await quiz_service.generate_quiz(input, user, db)
except QuizNotFoundError:
    raise GraphQLError("Quiz not found", extensions={"code": "NOT_FOUND"})
except QuizGenerationError as e:
    logger.error("Quiz generation failed", extra={"error": str(e), "user_id": str(user.id)})
    raise GraphQLError("Quiz generation failed. Please try again.", extensions={"code": "GENERATION_FAILED"})

# ALWAYS: use structured logging — never print() or unstructured log strings
import structlog
logger = structlog.get_logger(__name__)
logger.info("quiz_generated", quiz_id=str(quiz.id), user_id=str(user.id), question_count=len(quiz.questions))
```

---

## Security rules (backend)

```python
# ALWAYS: hash passwords with passlib using bcrypt — never store plaintext or use hashlib for passwords
from passlib.context import CryptContext
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
hashed = pwd_context.hash(plain_password)

# ALWAYS: use python-jose for JWT with explicit algorithm
from jose import jwt, JWTError
token = jwt.encode({"sub": str(user.id), "exp": expires_at}, settings.jwt_secret, algorithm="HS256")

# ALWAYS: validate JWT in middleware — never in individual resolvers
# auth_middleware.py verifies the token and sets request.state.user for all protected operations

# ALWAYS: use parameterised queries — SQLAlchemy ORM handles this; never use string formatting in queries
await db.execute(text(f"SELECT * FROM quizzes WHERE id = '{quiz_id}'"))  # wrong — SQL injection
await db.execute(select(Quiz).where(Quiz.id == quiz_id))                # correct — parameterised
```