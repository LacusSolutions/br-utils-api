# br-utils-api

HTTP API for Brazilian CPF and CNPJ utilities, served as Vercel serverless functions. It exposes format, generate, and validate endpoints under `/api/v1/` and `/api/v2/` backed by the [`br-utils`](https://www.npmjs.com/package/br-utils) npm package, with bundled OpenAPI specifications and a version-aware Swagger UI page.

## Documentation

Contributor guides live in [`docs/`](docs/README.md):

- [Architecture](docs/architecture.md)
- [Authentication](docs/authentication.md)
- [Endpoints](docs/endpoints.md)
- [OpenAPI and Swagger UI](docs/openapi.md)
- [Development](docs/development.md)
- [CI and release](docs/ci-release.md)
- [Dependencies](docs/dependencies.md)

## Quick start

```bash
bun install
bun run lint
```

The service requires the `API_TOKEN` environment variable at runtime. API documentation is served from `public/`; select a version with `?version=v1` or `?version=v2` (default `v2`). The OpenAPI contracts are `public/v1.openapi.yaml` and `public/v2.openapi.yaml`.
