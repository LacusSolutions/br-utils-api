# Architecture

The API is a small TypeScript service deployed as Vercel serverless functions. It exposes CPF and CNPJ operations from the [`br-utils`](https://www.npmjs.com/package/br-utils) npm package over HTTP GET endpoints. There is no framework, no build step configuration, and no test suite in this repository.

## Layout

```text
api/v1/
  middlewares.ts          # middlewareChain and auth()
  query-params.ts         # flagParam, enumParam, CNPJ type lists
  cpf/
    fmt/[cpf].ts          # GET /api/v1/cpf/fmt/:cpf
    gen.ts                # GET /api/v1/cpf/gen
    val/[cpf].ts          # GET /api/v1/cpf/val/:cpf
  cnpj/
    fmt/[cnpj].ts         # GET /api/v1/cnpj/fmt/:cnpj
    gen.ts                # GET /api/v1/cnpj/gen
    val/[cnpj].ts         # GET /api/v1/cnpj/val/:cnpj
public/
  index.html              # Swagger UI shell
  scripts/index.js        # Swagger UI bootstrap
  styles/index.css
  v1.openapi.yaml         # OpenAPI 3.0.3 specification
```

The `api/` directory follows Vercel's file-system routing convention: each file under `api/v1/` exports an HTTP handler, and bracketed filenames such as `[cpf].ts` become path parameters. The `public/` directory holds static assets served at the site root. There is no `vercel.json` in the repository.

## Request lifecycle

Every endpoint exports the same handler shape using the Web `Request` and `Response` APIs:

```ts
export async function GET(request: Request): Promise<Response> {
  try {
    await middlewareChain(request, auth());
    // read path parameter and query string from new URL(request.url)
    // delegate to br-utils
    return Response.json({ result }, { status: 200 });
  } catch (error) {
    if (error instanceof Response) {
      return error;
    }
    // endpoint-specific mapping, then a generic 500 fallback
  }
}
```

1. `middlewareChain(request, auth())` runs authentication before any input is read.
2. Format and validate handlers read the last path segment from `new URL(request.url).pathname` and pass it through `decodeURIComponent`.
3. Generate and format handlers read query parameters from `searchParams`. Boolean flags and enum options use `api/v1/query-params.ts` (`flagParam`, `enumParam`).
4. Handlers import `cpfUtils` or `cnpjUtils` from `br-utils` and call `format`, `generate`, or `isValid`.
5. Successful responses use the envelope `{ "result": ... }`. Errors use `{ "error": "..." }`.

## Middlewares

`api/v1/middlewares.ts` defines:

```ts
type Middleware = (request: Request) => Promise<void>;

export async function middlewareChain(
  request: Request,
  ...middlewares: Middleware[]
): Promise<void>
```

`middlewareChain` awaits each middleware in order. The `auth()` middleware throws a `Response` on failure instead of returning one. Handlers catch that thrown `Response` and return it directly.

Authentication details are in [Authentication](authentication.md).

## Error mapping

| Condition | Status | Body |
| --------- | ------ | ---- |
| Missing or malformed `Authorization` header | 401 | `{ "error": "Unauthorized" }` |
| Bearer token does not match `process.env.API_TOKEN` | 403 | `{ "error": "Forbidden" }` |
| Invalid CPF or formatting options on `GET /api/v1/cpf/fmt/{cpf}` | 422 | `{ "error": "<formatter exception message>" }` |
| Invalid `type` option on `/cnpj/gen` or `/cnpj/val` | 422 | `{ "error": "Invalid type option. Expected one of: ..." }` |
| Any other thrown error | 500 | Endpoint message, such as `{ "error": "Unable to format CPF." }` |

The CPF formatter passes an `onFail` callback that rethrows the formatter exception, and the handler maps `CpfFormatterException` and `CpfFormatterTypeError` to 422. The CNPJ formatter uses the same callback, but its catch block handles only `Response`, so an invalid CNPJ reaches the generic 500 response. Validation endpoints do not throw on invalid documents; they return `200` with `{ "result": false }`.

## Module format and imports

- `package.json` sets `"type": "module"`; handlers run as ES modules.
- Local imports use `.js` extensions even though the source files are TypeScript, for example `import { auth, middlewareChain } from '../../middlewares.js';`.
- `tsconfig.json` enables `strict`, `noEmit`, `moduleResolution: "bundler"`, and `allowImportingTsExtensions`.

## Adding an endpoint

1. Create the handler file under `api/v1/<domain>/` following the existing export and try/catch pattern.
2. Call `middlewareChain(request, auth())` before reading input.
3. Reuse `cpfUtils` or `cnpjUtils` from `br-utils` instead of reimplementing document logic.
4. Keep the response envelope consistent: `{ result }` for success, `{ error }` for failure.
5. Document the route and parameters in `public/v1.openapi.yaml` and cover it in [Endpoints](endpoints.md).

## CNPJ numeric mode

br-utils v3 defaults to the alphanumeric CNPJ format. The v1 API keeps numeric as its default: `cnpj/gen` and `cnpj/val` pass `type: 'numeric'` unless the caller sets `type`, and `cnpj/fmt` strips non-digits before calling the v3 formatter. `cnpj/gen` accepts opt-in `type` values `numeric`, `alphabetic`, and `alphanumeric`; `cnpj/val` accepts `numeric` and `alphanumeric`, plus `case_sensitive` (default `true`). Formatting alphanumeric CNPJs and changing defaults are reserved for a v2 API.
