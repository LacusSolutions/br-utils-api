---
id: dependencies
title: Dependency policy
scope: package.json, bun.lock, api/**
triggers:
  - adding or upgrading a dependency
  - changing how handlers use br-utils
  - updating bun.lock
---

# dependencies

The dependency inventory and policy are documented in [Dependencies](../docs/dependencies.md).

## Agent instructions

- Ask the user before adding any runtime or dev dependency. Never run `bun add` or install a new package without approval.
- Keep document logic in `br-utils`. Handlers should use the named `cpfUtils` and `cnpjUtils` instances instead of importing lower-level packages or reimplementing algorithms.
- Watch for br-utils v3 breaking changes when upgrading: the standalone `cpf` and `cnpj` named exports are gone, formatter options are flat, `onFail` receives `(value, exception)`, and CNPJ validators and generators default to alphanumeric. v1 keeps CNPJ defaults at `type: 'numeric'` and exposes alphanumeric support through opt-in parameters. v2 defaults CNPJ generation and validation to `type: 'alphanumeric'` and accepts alphanumeric formatting.
- When upgrading `br-utils`, verify every handler in `api/v1/` against its `format`, `generate`, and `isValid` API. Run `bun run lint`; `tsc --noEmit` currently fails on the existing `tsconfig.json` type setup.
- Update `bun.lock` only through `bun install` or an approved `bun add`. Do not hand-edit the lockfile.
- Keep the dependency surface small. The service only needs `br-utils`, Web APIs, and the existing tooling stack.

## Checklist

- [ ] Dependency change approved by the user
- [ ] `bun.lock` updated through Bun
- [ ] Handlers still compile against `br-utils`
- [ ] `bun run lint` passes
