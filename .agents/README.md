# Agent harnesses

This directory is the source of truth for AI-agent instructions in the `br-utils-api` repository. Harnesses are plain Markdown and tool-agnostic: any agent can load them by path.

[`AGENTS.md`](../AGENTS.md) covers baseline repository rules. This directory owns task-specific instructions. Human-facing documentation lives in [`docs/`](../docs/); harnesses link to those guides and do not duplicate them.

## Instruction precedence

When instructions conflict, the more specific scope wins:

| Priority | Location | Applies when |
| -------- | -------- | ------------ |
| 1 (highest) | `.agents/<harness>.md` | A harness trigger matches the task |
| 2 (lowest) | [`AGENTS.md`](../AGENTS.md) | Always |

## How to use

1. Read [`AGENTS.md`](../AGENTS.md) for baseline rules (runtime, commands, structure, commit standards).
2. When a trigger in the table below matches, read and follow that harness file in full before making changes.
3. Paths in harness files are relative to the repository root.

## Available harnesses

| ID | File | Use when |
| ---- | ---- | -------- |
| `architecture` | [`architecture.md`](architecture.md) | Adding or changing handlers, middleware, response envelopes, or error mapping |
| `endpoints` | [`endpoints.md`](endpoints.md) | Touching a CPF or CNPJ route, its query parameters, defaults, or status codes |
| `openapi` | [`openapi.md`](openapi.md) | Editing `public/v1.openapi.yaml`, `public/v2.openapi.yaml`, or the Swagger UI assets in `public/` |
| `development` | [`development.md`](development.md) | Running lint, type-check, hooks, or preparing a commit |
| `ci-release` | [`ci-release.md`](ci-release.md) | Editing `.github/workflows/`, release configuration, or checking what CI does |
| `dependencies` | [`dependencies.md`](dependencies.md) | Adding or updating `br-utils` or any other dependency |

## Adding a harness

1. Add `<name>.md` here with YAML frontmatter (`id`, `title`, `scope`, `triggers`).
2. Register it in the table above.
3. Add a pointer from [`AGENTS.md`](../AGENTS.md) only when it is a primary entry point.
4. Put human-facing explanation in [`docs/`](../docs/) and link to it. Files in `docs/` must not link back to `.agents/` or `AGENTS.md`.
