---
id: openapi
title: OpenAPI spec and Swagger UI assets
scope: public/v1.openapi.yaml, public/v2.openapi.yaml, public/index.html, public/scripts/index.js, public/styles/index.css
triggers:
  - editing the OpenAPI specification
  - changing the Swagger UI page, scripts, or styles
  - adding or changing documented parameters, responses, or servers
---

# openapi

Reference material for the specification and the static Swagger UI page is in [OpenAPI and Swagger UI](../docs/openapi.md).

## Agent instructions

- Keep `public/v1.openapi.yaml` and `public/v2.openapi.yaml` in sync with the handlers: paths, parameters, defaults, response codes, and schemas. v1 stays numeric-default; v2 is alphanumeric-default.
- `info.version` is the API contract version (`v1` or `v2`). The package version in `package.json` is managed by semantic-release; do not edit it or change a spec version as part of a release.
- Keep the global `BearerAuth` scheme and the shared `Unauthorized`, `Forbidden`, `UnprocessableEntity`, and `InternalServerError` responses unless the contract changes.
- The Swagger UI page in `public/` is static and has no build step. `public/scripts/index.js` loads `./v1.openapi.yaml` or `./v2.openapi.yaml` from the `version` query parameter (default `v2`) and writes the selected spec's `info.version` into the `#api-version` badge. Keep both specs beside the page and never hardcode the badge text in the HTML.
- Swagger UI and Materialize are loaded from pinned CDN URLs in `public/index.html`. Update versions deliberately and keep the pin explicit.
- The meta tags in `public/index.html` still reference the `CPF Utils` JavaScript package and `br-utils-js`. Fix them only when the task touches that page, and keep the visible page title as BR Utils API.
- Files under `public/` are not covered by `bun run lint`; check JavaScript changes manually.

## Checklist

- [ ] Both `public/v1.openapi.yaml` and `public/v2.openapi.yaml` parse and match the handlers
- [ ] Parameter defaults in each spec match the version behavior
- [ ] The static page loads the selected spec and sets the badge from `info.version`
- [ ] No secrets or tokens added to static assets
