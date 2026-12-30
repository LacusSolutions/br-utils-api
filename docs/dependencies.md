# Dependencies

The project uses Bun and commits `bun.lock`. Do not edit the lockfile by hand; update it with `bun install` or `bun add`.

## Runtime dependency

| Package | Version | Used for |
| ------- | ------- | -------- |
| `br-utils` | `^3.0.2` | The named `cpfUtils` and `cnpjUtils` instances imported by the handlers (`format`, `generate`, `isValid`) |

Handlers call the high-level `br-utils` API instead of internal packages such as `@lacussoft/cpf-val`. Version 3 removed the standalone `cpf` and `cnpj` named exports and flattened formatter options, so handlers use `cpfUtils` and `cnpjUtils`, options such as `dotKey`, `dashKey`, `slashKey`, `hiddenStart`, and `hiddenEnd`, and the `onFail(value, exception)` callback signature.

CNPJ endpoints default to `type: 'numeric'` for `generate` and `isValid`, while accepting opt-in `type` and `case_sensitive` values from the v3 API. `cnpj/fmt` stays numeric-only and strips non-digits. br-utils v3 defaults to alphanumeric CNPJ, but the v1 API keeps numeric as its default and reserves a fully alphanumeric contract for v2. When `br-utils` changes its public API, verify that the handlers in `api/v1/` still work and pass `bun run lint`. The existing `tsconfig.json` type setup is incomplete, so `tsc --noEmit` is not a working check right now (see [Development](development.md)).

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
