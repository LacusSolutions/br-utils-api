---
id: openapi
title: OpenAPI spec and Swagger UI assets
scope: public/v1.openapi.yaml, public/index.html, public/scripts/index.js, public/styles/index.css
triggers:
  - editing the OpenAPI specification
  - changing the Swagger UI page, scripts, or styles
  - adding or changing documented parameters, responses, or servers
---

# openapi

Reference material for the specification and the static Swagger UI page is in [OpenAPI and Swagger UI](../docs/openapi.md).

## Agent instructions

- Keep `public/v1.openapi.yaml` in sync with the handlers: paths, parameters, defaults, response codes, and schemas.
- The spec version `v1` is the API contract version. The package version in `package.json` is managed by semantic-release; do not edit it or change the spec version as part of a release.
- Keep the global `BearerAuth` scheme and the shared `Unauthorized`, `Forbidden`, and `InternalServerError` responses unless the contract changes.
- The Swagger UI page in `public/` is static and has no build step. `public/scripts/index.js` loads `./v1.openapi.yaml`, so keep the spec beside the page.
- Swagger UI and Materialize are loaded from pinned CDN URLs in `public/index.html`. Update versions deliberately and keep the pin explicit.
- The meta tags in `public/index.html` still reference the `CPF Utils` JavaScript package and `br-utils-js`. Fix them only when the task touches that page, and keep the visible page title as BR Utils API.
- Files under `public/` are not covered by `bun run lint`; check JavaScript changes manually.

## Checklist

- [ ] `public/v1.openapi.yaml` parses and matches the handlers
- [ ] Parameter defaults in the spec match the code
- [ ] Static page still loads `./v1.openapi.yaml`
- [ ] No secrets or tokens added to static assets
