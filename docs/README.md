# Contributor guides

Guides for contributors and maintainers of the BR Utils HTTP API. Start with the repository [`README.md`](../README.md) and [`CONTRIBUTING`](https://github.com/LacusSolutions/br-utils-api) for project metadata; use the guides below for how the service is built and operated.

| Guide | Covers |
| ----- | ------ |
| [Architecture](architecture.md) | Runtime model, request lifecycle, handler contract, middleware chain, error mapping, adding endpoints |
| [Authentication](authentication.md) | `API_TOKEN` environment variable, Bearer header, 401 and 403 responses |
| [Endpoints](endpoints.md) | CPF and CNPJ endpoint matrix, query parameters, response shapes, status codes |
| [OpenAPI and Swagger UI](openapi.md) | `public/v1.openapi.yaml`, `public/v2.openapi.yaml`, version-aware Swagger UI page, keeping specs and handlers in sync |
| [Development](development.md) | Bun setup, lint, type-check, Husky hooks, commit conventions |
| [CI and release](ci-release.md) | GitHub workflows, semantic-release rules, local validation |
| [Dependencies](dependencies.md) | Runtime `br-utils` dependency, dev tooling, lockfile policy |
