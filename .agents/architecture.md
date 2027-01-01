---
id: architecture
title: Handler and middleware architecture
scope: api/_shared/**, api/v1/**, api/v2/**
triggers:
  - adding or changing an API handler under api/v1/ or api/v2/
  - changing shared handlers, middlewareChain, or auth()
  - changing the response envelope or error mapping
  - wiring a new br-utils operation into HTTP
---

# architecture

Reference material (request lifecycle, error table, module format) is in [Architecture](../docs/architecture.md). Authentication behavior is in [Authentication](../docs/authentication.md).

## Agent instructions

- Keep the route file handler signature `export async function GET(request: Request): Promise<Response>` and delegate to the shared handler in `api/_shared/handlers/`. Do not introduce Express, Fastify, or another framework.
- Call `await middlewareChain(request, auth())` before reading path or query input.
- Keep middleware as `(request: Request) => Promise<void>` in `api/_shared/middlewares.ts`. Authentication failures throw a `Response`; handlers must return any caught `Response` before mapping other errors.
- Read path parameters from the last segment of `new URL(request.url).pathname` and decode with `decodeURIComponent`.
- Parse boolean and enum query options through `api/_shared/query-params.ts` (`flagParam`, `enumParam`) and formatter options through `api/_shared/format-params.ts` (`parseFormatParams`) so defaults and invalid-value behavior stay consistent.
- Delegate document logic to `cpfUtils` or `cnpjUtils` from `br-utils`. Do not reimplement CPF or CNPJ algorithms. Formatter options are flat (`dotKey`, `dashKey`, `slashKey`, `hiddenStart`, `hiddenEnd`) and `onFail` receives `(value, exception)`.
- Preserve the response envelopes: `{ result }` for success and `{ error }` for failure. Use `Response.json`.
- Wrap deterministic format and validate responses in `cachedResponse` from `api/_shared/cache.ts` after `middlewareChain(request, auth())`. Never cache generate responses or non-`200` responses, and never read the cache before authentication.
- Local imports use `.js` extensions, for example `../middlewares.js`.
- The repository has no test suite. Validate changes with `bun run lint`, and document behavior changes in `docs/` and both `public/v1.openapi.yaml` and `public/v2.openapi.yaml`. `tsc --noEmit` currently fails on the existing `tsconfig.json` type setup; do not rely on it as a gate.

## Checklist

- [ ] Handler calls `middlewareChain(request, auth())` first
- [ ] Caught `Response` instances are returned directly
- [ ] Deterministic endpoints cache only `200` responses after auth; generate endpoints stay uncached
- [ ] Input parsing matches the existing endpoint conventions
- [ ] Success and error bodies use `{ result }` and `{ error }`
- [ ] Both `public/v1.openapi.yaml` and `public/v2.openapi.yaml` reflect any contract change
- [ ] `bun run lint` passes
