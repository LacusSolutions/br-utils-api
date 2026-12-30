# Dependencies

The project uses Bun and commits `bun.lock`. Do not edit the lockfile by hand; update it with `bun install` or `bun add`.

## Runtime dependency

| Package | Version | Used for |
| ------- | ------- | -------- |
| `br-utils` | `^2.0.5` | The `cpf` and `cnpj` aggregators imported by every handler (`format`, `generate`, `isValid`) |

Handlers call the high-level `br-utils` API instead of internal packages such as `@lacussoft/cpf-val`. When `br-utils` changes its public API, verify that the handlers in `api/v1/` still work and pass `bun run lint`. The existing `tsconfig.json` type setup is incomplete, so `tsc --noEmit` is not a working check right now (see [Development](development.md)).

## Dev tooling

| Package or group | Purpose |
| ---------------- | ------- |
| `@vercel/node` | Types and runtime helpers for Vercel serverless functions |
| `typescript` (`~6.0.3`) | Type checking with `tsc --noEmit` |
| `eslint`, `eslint-config-any` | Shared lint configuration |
| `prettier` | Formatter bundled through `eslint-config-any`; there is no separate config or script in this repo |
| `husky`, `lint-staged` | Local Git hooks |
| `@commitlint/*`, `@commitlint/config-conventional`, `@commitlint/prompt-cli` | Conventional Commit validation and `bun run commit` |
| `semantic-release`, `@semantic-release/*`, `conventional-changelog-conventionalcommits` | Automated release and release notes |

## Adding a dependency

Ask a maintainer before adding a new runtime or dev dependency. Keep the dependency surface small; the service only needs document operations from `br-utils`, Web `Request` and `Response` APIs, and the existing tooling stack.
