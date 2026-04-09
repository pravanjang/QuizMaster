# GitHub Copilot instructions — Quiz AI monorepo

This repository is a monorepo containing two workspaces:
- `mobile/` — React Native application (TypeScript)
- `backend/` — Python FastAPI application with Strawberry GraphQL

---

## Monorepo structure

```
/
├── .github/
│   ├── copilot-instructions.md         # This file — repo-wide rules
│   └── instructions/
│       ├── mobileapp.instructions.md      # React Native rules (applyTo: mobileapp/**)
│       ├── backend.instructions.md     # FastAPI rules (applyTo: backend/**)
│       ├── graphql.instructions.md     # GraphQL schema rules (applyTo: **/*.graphql, **/types/*.py)
│       └── testing.instructions.md    # Test rules (applyTo: **/__tests__/**, **/tests/**)
├── mobileapp/                             # React Native workspace — see mobileapp.instructions.md
└── backend/                            # FastAPI workspace — see backend.instructions.md
```

---

## Non-negotiable rules (apply everywhere)

### Security
- Never hardcode secrets, API keys, tokens, or passwords in any file
- Never log sensitive data (tokens, passwords, PII) — use structured logging with redaction
- All user-supplied input must be validated before use — never trust raw request data
- Authentication must be verified before any data access — no public endpoints without explicit intent
- Use environment variables for all configuration — read only from `settings.py` (backend) or `config/` (mobileapp)

### Code quality
- No `any` type in TypeScript — use explicit types or generics
- No untyped function signatures in Python — all parameters and return values must be type-annotated
- No bare `except:` or `except Exception:` in Python — always catch specific exceptions
- No `console.log` in production code — use the project logger
- No commented-out code in commits — delete it or create a tracked issue
- All public functions and classes must have docstrings (Python) or JSDoc (TypeScript)

### Error handling
- All async operations must have explicit error handling — never let promises or coroutines go unhandled
- Errors must be categorised: validation errors (400), auth errors (401/403), not found (404), server errors (500)
- User-facing error messages must never expose internal stack traces or system details
- Always log the full error internally while returning a safe message to the client

### Git and PR conventions
- Branch naming: `feat/`, `fix/`, `chore/`, `refactor/`, `test/` prefixes
- Commit messages follow Conventional Commits: `feat(mobileapp): add QuizSetupScreen validation`
- Every PR must include tests for new behaviour — no untested code merged to main
- Breaking changes to the GraphQL schema require a migration plan in the PR description

### Naming conventions
| Context | Convention | Example |
|---------|------------|---------|
| Python files | `snake_case` | `quiz_service.py` |
| Python classes | `PascalCase` | `QuizService` |
| Python functions/vars | `snake_case` | `generate_quiz()` |
| TypeScript files | `PascalCase` for components | `QuizSetupScreen.tsx` |
| TypeScript files | `camelCase` for non-components | `useGenerateQuiz.ts` |
| TypeScript functions/vars | `camelCase` | `generateQuiz()` |
| GraphQL types | `PascalCase` | `QuizSession` |
| GraphQL fields | `camelCase` | `generatedAt` |
| Database columns | `snake_case` | `created_at` |
| Environment variables | `SCREAMING_SNAKE_CASE` | `LLM_API_KEY` |

### Shared domain types
The canonical data shapes are defined in two places — keep them in sync:
- `backend/app/graphql/types/` — Strawberry types (source of truth for the API contract)
- `mobileapp/src/types/` — TypeScript equivalents consumed by the mobile client

When adding a new field to a GraphQL type, update both locations in the same PR.

---

## Architecture principles

### Single responsibility
Each module has one reason to change. Services orchestrate; repositories query; resolvers delegate.
Never put business logic in resolvers, database queries in services, or HTTP concerns in models.

### Dependency direction
```
Resolvers → Services → Repositories → Models
                ↓
           AI Agent services (isolated)
```
Dependencies only flow downward. Repositories never call services. Models never import services.

### The AI agent boundary
`backend/app/services/ai_agent/` is an intentionally isolated module. Nothing outside this folder
should know how the LLM is called, what the prompt looks like, or how the output is parsed.
External code calls `agent_service.generate_quiz(params)` and receives typed `Question` objects — that is the entire contract.

This isolation is the upgrade path to multi-agent: each file in `ai_agent/` becomes a separate agent service.

### The GraphQL contract
The GraphQL schema is the contract between mobileapp and backend. Treat it like a public API:
- Additive changes (new fields, new types) are non-breaking — safe to ship
- Removals and renames are breaking — require deprecation first (`@deprecated` directive)
- Never change the type or nullability of an existing field without a versioning plan

---

## What Copilot should always do

- Follow the folder structure in each workspace's instruction file when creating new files
- Place new test files in `__tests__/` (mobileapp) or `tests/` (backend) mirroring the source path
- Import shared dependencies from their designated locations (`dependencies.py`, `apollo/client.ts`)
- Use the existing error handling patterns — do not invent new error response shapes
- Prefer editing existing utilities over creating new ones for the same purpose
- When generating a new service, generate its repository, its test file, and its resolver stub at the same time

## What Copilot should never do

- Create files outside the established folder structure without explicit instruction
- Import `os.environ` directly in Python — always go through `app/config/settings.py`
- Read `process.env` directly in TypeScript — always go through `src/config/`
- Add a new `Depends()` function outside `app/dependencies.py`
- Write raw SQL — always use SQLAlchemy ORM or repository methods
- Return different error shapes than those already established in the codebase
- Add new npm or pip packages without noting the addition in the PR description