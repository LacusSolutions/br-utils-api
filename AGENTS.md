# AGENTS.md

This file is the primary entry point for AI agents working in the **BR Utils HTTP API** repository (`br-utils-api`). It gives baseline rules for every task and links to the agent harnesses in [`.agents/`](.agents/) and human guides in [`docs/`](docs/).

## Instruction precedence

When instructions conflict, the more specific scope wins:

1. [`.agents/<harness>.md`](.agents/README.md): a harness whose trigger matches the task
2. This file: baseline repository rules (always applies)

Read the matching harness in full before making changes.

## Agent context vs human docs

- `.agents/` holds context for AI agents: the catalog [`README.md`](.agents/README.md) and harness files with `id`/`title`/`scope`/`triggers` frontmatter.
- `docs/` holds documentation for human contributors, starting at [`docs/README.md`](docs/README.md).
- Files in `.agents/` may link to `docs/`. Files in `docs/` must not link to `.agents/` or `AGENTS.md`.

## Runtime and package manager

The project is a TypeScript ES module service (`"type": "module"`) deployed as Vercel serverless functions using the Web `Request` and `Response` APIs. The package is private (`@br-utils/api`). Release tooling requires Node 26 (`.nvmrc`) and Bun 1.4 (`.bun-version`).

Use **Bun** for dependency installation, scripts, and hooks. `bun.lock` is committed. Do not switch to npm, pnpm, or yarn.

## Commands

```bash
bun install        # install dependencies and Husky hooks
bun run lint       # ESLint on api/
bun run commit     # interactive Conventional Commit prompt
bun run release    # semantic-release (CI and maintainers only)
```

There is no test framework, test script, or test file in the repository. Do not claim tests ran. There is also no type-check script: `bunx tsc --noEmit` currently fails because `tsconfig.json` lacks DOM and Node type configuration, so treat lint as the only automated gate unless that config is fixed.

## Project structure

```text
api/
  _shared/                # middleware, query/format parsing, shared handlers
  v1/cpf/..., v1/cnpj/... # thin route wrappers with v1 defaults (numeric CNPJ)
  v2/cpf/..., v2/cnpj/... # thin route wrappers with v2 defaults (alphanumeric CNPJ)
public/
  index.html              # version-aware Swagger UI page
  scripts/index.js        # Swagger UI bootstrap and version selection
  styles/index.css
  v1.openapi.yaml         # OpenAPI 3.0.3 spec for v1
  v2.openapi.yaml         # OpenAPI 3.0.3 spec for v2
docs/                     # human contributor guides
.agents/                  # agent harness catalog and files
```

Route files delegate to shared handlers in `api/_shared/handlers/`. Shared middleware lives in `api/_shared/middlewares.ts`; shared query parsing lives in `api/_shared/query-params.ts` and `api/_shared/format-params.ts`.

Handlers follow Vercel file-system routing. `[cpf].ts` and `[cnpj].ts` are path parameters. There is no `vercel.json`, no framework, and no build step.

## Core rules

- Every handler exports `async function GET(request: Request): Promise<Response>` and calls `await middlewareChain(request, auth())` before reading input.
- Authentication uses a static bearer token compared with `process.env.API_TOKEN`. Missing token returns 401; wrong token returns 403. Never put a token in the repository.
- Handlers delegate CPF and CNPJ logic to the named `cpfUtils` and `cnpjUtils` instances from the `br-utils` npm package (v3). Do not reimplement document algorithms.
- v1 keeps numeric CNPJ defaults: `/api/v1/cnpj/gen` and `/api/v1/cnpj/val` default to `type: 'numeric'`, and `/api/v1/cnpj/fmt` strips non-digits. v2 exposes alphanumeric-first defaults: `/api/v2/cnpj/gen` and `/api/v2/cnpj/val` default to `type: 'alphanumeric'`, and `/api/v2/cnpj/fmt` accepts alphanumeric input and returns `422` for formatting failures. Both versions accept `encode`, `type`, and `case_sensitive` query options as documented in their specs.
- Success responses use `{ "result": ... }`; error responses use `{ "error": "..." }`.
- Keep both OpenAPI specs (`public/v1.openapi.yaml`, `public/v2.openapi.yaml`), the shared handlers, and `docs/endpoints.md` aligned for any contract change. The Swagger page at `public/index.html` selects a version with `?version=v1|v2` (default `v2`) and renders its badge from the spec's `info.version`.
- Do not edit the `version` field in `package.json` or run `bun run release`. Semantic-release owns versions and runs on pushes to `main`.
- Follow Conventional Commits. Husky runs lint-staged on pre-commit and commitlint on `commit-msg`. Do not bypass hooks without a reason.
- Never install a new dependency without asking the user first.
- Do not commit, push, or create tags unless the user asks.
- Before committing documentation prose, review it with the workspace humanizer skill at `../.agents/skills/humanizer/SKILL.md`.

## Agent harnesses

Task-specific instructions live in [`.agents/`](.agents/). Read the catalog at [`.agents/README.md`](.agents/README.md), then load the harness that matches the task:

- [`architecture.md`](.agents/architecture.md): handler and middleware patterns, response envelopes, error mapping
- [`endpoints.md`](.agents/endpoints.md): CPF and CNPJ route behavior, query parameters, status codes
- [`openapi.md`](.agents/openapi.md): OpenAPI spec and static Swagger UI assets
- [`development.md`](.agents/development.md): lint, type-check, hooks, commit rules
- [`ci-release.md`](.agents/ci-release.md): workflows and semantic-release rules
- [`dependencies.md`](.agents/dependencies.md): `br-utils` and tooling dependencies

Human guides live under [`docs/`](docs/README.md): architecture, authentication, endpoints, OpenAPI and Swagger UI, development, CI and release, and dependencies.

## Key paths

| Purpose | Path |
| ------- | ---- |
| Agent harnesses | `.agents/` |
| Human contributor guides | `docs/` |
| HTTP handlers | `api/_shared/handlers/` with route wrappers in `api/v1/` and `api/v2/` |
| Middleware and auth | `api/_shared/middlewares.ts` |
| OpenAPI specifications | `public/v1.openapi.yaml`, `public/v2.openapi.yaml` |
| Swagger UI page | `public/index.html`, `public/scripts/index.js` |
| Shared API code | `api/_shared/` |
| API v1 routes | `api/v1/` |
| API v2 routes | `api/v2/` |
| Lint config | `eslint.config.mjs` |
| TypeScript config | `tsconfig.json` |
| Commit and release config | `.commitlintrc`, `.lintstagedrc`, `.releaserc` |
| Git hooks | `.husky/` |
| Workflows | `.github/workflows/` |
