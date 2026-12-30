---
id: architecture
title: Handler and middleware architecture
scope: api/v1/**, api/v1/middlewares.ts
triggers:
  - adding or changing an API handler under api/v1/
  - changing middlewareChain or auth()
  - changing the response envelope or error mapping
  - wiring a new br-utils operation into HTTP
---

# architecture

Reference material (request lifecycle, error table, module format) is in [Architecture](../docs/architecture.md). Authentication behavior is in [Authentication](../docs/authentication.md).

## Agent instructions

- Keep the handler signature `export async function GET(request: Request): Promise<Response>` and use the Web `Request` and `Response` APIs. Do not introduce Express, Fastify, or another framework.
- Call `await middlewareChain(request, auth())` before reading path or query input.
- Keep middleware as `(request: Request) => Promise<void>`. Authentication failures throw a `Response`; handlers must return any caught `Response` before mapping other errors.
- Read path parameters from the last segment of `new URL(request.url).pathname` and decode with `decodeURIComponent`.
- Delegate document logic to the `cpf` or `cnpj` aggregator imported from `br-utils`. Do not reimplement CPF or CNPJ algorithms.
- Preserve the response envelopes: `{ result }` for success and `{ error }` for failure. Use `Response.json`.
- Local imports use `.js` extensions, for example `../../middlewares.js`.
- The repository has no test suite. Validate changes with `bun run lint`, and document behavior changes in `docs/` and `public/v1.openapi.yaml`. `tsc --noEmit` currently fails on the existing `tsconfig.json` type setup; do not rely on it as a gate.

## Checklist

- [ ] Handler calls `middlewareChain(request, auth())` first
- [ ] Caught `Response` instances are returned directly
- [ ] Input parsing matches the existing endpoint conventions
- [ ] Success and error bodies use `{ result }` and `{ error }`
- [ ] `public/v1.openapi.yaml` reflects any contract change
- [ ] `bun run lint` passes
