# Development

## Requirements

- Node.js `>=26.13` (`.nvmrc` pins `26`) for `semantic-release` and tooling.
- Bun `>=1.4.0` (`.bun-version` pins `1.4.x`), used for dependency installation, scripts, and hooks (`bun.lock` is committed).
- No test framework is configured and there are no test files. `package.json` has no `test` or `type-check` script.

## Install and scripts

```bash
bun install        # installs dependencies and runs Husky prepare
bun run lint       # ESLint on api/
bun run commit     # interactive Conventional Commit prompt
bun run release    # semantic-release (CI and maintainers only)
```

There is no type-check script. Running `bunx tsc --noEmit` currently fails because `tsconfig.json` sets `lib: ["esnext"]` without DOM types and does not include Node types, so `Request`, `Response`, `URL`, and `process` are unresolved. Fix the TypeScript configuration before treating `tsc` as a validation gate.

`tsconfig.json` enables `strict`, `noEmit`, `esModuleInterop`, `moduleResolution: "bundler"`, `isolatedModules`, `resolveJsonModule`, `allowImportingTsExtensions`, and includes all TypeScript files.

## Lint and formatting

- `eslint.config.mjs` uses the shared `eslint-config-any` node preset through `defineConfig`.
- `bun run lint` targets `api/` only; static files in `public/` are not linted.
- Prettier is pulled in by `eslint-config-any` and used by the ESLint formatting rules. The repository has no separate Prettier config or formatting script.
- `.gitattributes` normalizes text files to LF and marks images as binary.

## Git hooks and commits

Husky hooks run on commit:

- `.husky/pre-commit` runs `bun x lint-staged`, which applies `eslint --fix` to staged `js`, `jsx`, `ts`, `tsx`, `vue`, `css`, and `scss` files.
- `.husky/commit-msg` runs `bun x commitlint --edit $1`. `.commitlintrc` extends `@commitlint/config-conventional`.

Commit messages follow Conventional Commits, for example `fix: map invalid CPF format to 422` or `feat: add CNPJ generation endpoint`. The semantic-release rules in `.releaserc` decide the next version from the commit type; see [CI and release](ci-release.md).

## Environment

The handlers read `API_TOKEN` from `process.env`. No environment file is checked in. Do not add secrets to the repository.
