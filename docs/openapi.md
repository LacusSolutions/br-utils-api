# OpenAPI and Swagger UI

The repository ships an OpenAPI 3.0.3 specification and a static Swagger UI page that renders it.

## Specification

`public/v1.openapi.yaml` describes the v1 contract:

- Title `BR Utils API`, version `v1` (the API contract version, separate from the package version managed by semantic-release).
- Servers: `https://br-utils-api.vercel.app` and `http://localhost:3000`.
- Global security scheme `BearerAuth` (HTTP bearer, configured through `API_TOKEN`).
- Tags `CPF` and `CNPJ`.
- Paths for the six endpoints under `/api/v1/{cpf,cnpj}/{gen,val,fmt}`.
- Shared responses `Unauthorized`, `Forbidden`, and `InternalServerError` under `components.responses`.

The CNPJ generator and validator paths document `type` as an opt-in query parameter with `numeric` as the default. `cnpj/fmt` remains numeric-only and strips non-digits. The handlers keep br-utils v3 alphanumeric support opt-in for v1; a fully alphanumeric default contract belongs to a future v2.

Keep the spec aligned with the handlers. When a handler gains a parameter, changes a default, or adds a status code, update the matching path in `public/v1.openapi.yaml`. The CPF format route currently lists a `422` response, while the CNPJ format route lists only `401`, `403`, and `500`.

## Swagger UI

The static page in `public/` is served at the site root:

| File | Role |
| ---- | ---- |
| `public/index.html` | Page shell, navigation, CDN links for Materialize, Swagger UI 5.30.0, Google Fonts |
| `public/scripts/index.js` | Initializes `SwaggerUIBundle` against `./v1.openapi.yaml` with `queryConfigEnabled`, `tryItOutEnabled`, `deepLinking`, and a standalone layout |
| `public/styles/index.css` | Page styling |
| `public/img/logo.png`, `public/favicon.ico` | Static images |

The script adds a tip to the Swagger authorize dialog that refers to the `API_TOKEN` environment variable. Because the specification uses a relative URL (`./v1.openapi.yaml`), the page reads the spec from the same static host.

## Known issues in the static page

The meta tags in `public/index.html` still carry copy from the `CPF Utils` JavaScript package. They mention `br-utils-js` in `og:url`, use the title `CPF Utils`, and describe a JavaScript library. The visible page content itself is the BR Utils API v1 documentation. Update those meta tags when touching the page.

The Swagger UI page loads assets from public CDNs (cdnjs, unpkg, Google Fonts). It has no build step and no local copy of Swagger UI in the repository.
