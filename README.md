# br-utils-api

HTTP API for Brazilian CPF and CNPJ utilities, served as Vercel serverless functions. It exposes format, generate, and validate endpoints under `/api/v1/` backed by the [`br-utils`](https://www.npmjs.com/package/br-utils) npm package, with a bundled OpenAPI specification and Swagger UI page.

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

The service requires the `API_TOKEN` environment variable at runtime. API documentation is served from `public/`, and the OpenAPI contract is `public/v1.openapi.yaml`.
