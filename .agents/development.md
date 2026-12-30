---
id: development
title: Local development, lint, and commits
scope: package.json, eslint.config.mjs, tsconfig.json, .commitlintrc, .lintstagedrc, .husky/**, api/**
triggers:
  - installing dependencies or running repository scripts
  - running lint or type-check before claiming done
  - touching ESLint, TypeScript, Husky, lint-staged, or commitlint config
  - preparing a commit
---

# development

Setup, scripts, lint rules, and hook behavior are documented in [Development](../docs/development.md).

## Agent instructions

- Use Bun. Do not switch to npm, pnpm, or yarn, and do not edit `bun.lock` by hand.
- Before declaring a code task done, run:

  ```bash
  bun run lint
  ```

- `tsc --noEmit` is not a working gate right now: `tsconfig.json` lacks DOM and Node types, so `bunx tsc --noEmit` reports unresolved `Request`, `Response`, `URL`, and `process`. Mention the failure if you touch TypeScript config, and do not claim type-check passed.

- `bun run lint` covers `api/` only. Static files in `public/` are not linted by the script.
- Do not add per-tool config files or new scripts without a clear need. The shared ESLint config is `eslint.config.mjs` using `eslint-config-any`.
- There is no test framework or test script. Do not claim tests ran.
- Follow Conventional Commits. The `commit-msg` hook runs commitlint with `@commitlint/config-conventional`. Do not bypass hooks with `--no-verify` unless the user asks.
- Do not commit unless the user asks. Never commit `.env` files or tokens; `API_TOKEN` comes from the runtime environment.
- Before committing documentation prose, review it with the workspace humanizer skill at `../../.agents/skills/humanizer/SKILL.md`.

## Checklist

- [ ] `bun run lint` passes
- [ ] Commit message follows Conventional Commits
- [ ] No secrets or environment files included
