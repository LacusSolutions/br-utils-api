# OpenAPI and Swagger UI

The repository ships OpenAPI 3.0.3 specifications for both API versions and a static Swagger UI page that renders the selected one.

## Specifications

| File | API | Defaults |
| ---- | --- | -------- |
| `public/v1.openapi.yaml` | `/api/v1/` | Numeric CNPJ generation and validation; numeric-only CNPJ formatting; CNPJ formatting errors return `500` |
| `public/v2.openapi.yaml` | `/api/v2/` | Alphanumeric CNPJ generation and validation; alphanumeric CNPJ formatting; formatting errors return `422` |

Both specs share:

- Title `BR Utils API`; the `info.version` field is the API contract version, separate from the package version managed by semantic-release.
- Servers: `https://br-utils-api.vercel.app` and `http://localhost:3000`.
- Global security scheme `BearerAuth` (HTTP bearer, configured through `API_TOKEN`).
- Tags `CPF` and `CNPJ`.
- Six paths under `/api/v{n}/{cpf,cnpj}/{gen,val,fmt}`.
- Shared responses `Unauthorized`, `Forbidden`, `UnprocessableEntity`, and `InternalServerError` under `components.responses`.

Keep each spec aligned with the handlers. When a handler gains a parameter, changes a default, or adds a status code, update the matching paths in both specs according to the version behavior.

## Swagger UI

The static page in `public/` is served at the site root:

| File | Role |
| ---- | ---- |
| `public/index.html` | Page shell, version links, navigation, CDN links for Materialize, Swagger UI 5.30.0, Google Fonts |
| `public/scripts/index.js` | Selects the spec from `?version=v1` or `?version=v2`, defaults to the latest version (v2), sets the header badge from the spec's `info.version`, and initializes `SwaggerUIBundle` |
| `public/styles/index.css` | Page styling |
| `public/img/logo-br-utils.svg`, `public/favicon.ico` | Static images |
| `public/v1.openapi.yaml`, `public/v2.openapi.yaml` | Versioned API specs |

The navigation links switch versions with `?version=v1` and `?version=v2`. The header badge is no longer hardcoded in the HTML; the script reads `info.version` from the fetched spec and writes it into `#api-version`, falling back to the selected version if the fetch fails. The spec URLs are relative to the static host.

The script adds a tip to the Swagger authorize dialog that refers to the `API_TOKEN` environment variable.

## Known issues in the static page

The meta tags in `public/index.html` still carry copy from the `CPF Utils` JavaScript package. They mention `br-utils-js` in `og:url`, use the title `CPF Utils`, and describe a JavaScript library. The visible page content itself is the BR Utils API documentation. Update those meta tags when touching the page.

The Swagger UI page loads assets from public CDNs (cdnjs, unpkg, Google Fonts). It has no build step and no local copy of Swagger UI in the repository.
