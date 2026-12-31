# Architecture

The API is a small TypeScript service deployed as Vercel serverless functions. It exposes CPF and CNPJ operations from the [`br-utils`](https://www.npmjs.com/package/br-utils) npm package over HTTP GET endpoints. There is no framework, no build step configuration, and no test suite in this repository.

The service exposes two versioned routers, `/api/v1/` and `/api/v2/`. Both call shared handler implementations under `api/_shared/`; the version route files only choose the version-specific options and defaults.

## Layout

```text
api/
  _shared/
    cache.ts                # in-memory response cache for deterministic routes
    middlewares.ts          # middlewareChain and auth()
    query-params.ts         # flagParam, enumParam, CNPJ type lists
    format-params.ts        # shared formatter query parsing
    handlers/
      cpf.ts                # handleCpfFormat, handleCpfGenerate, handleCpfValidate
      cnpj.ts               # handleCnpjFormat, handleCnpjGenerate, handleCnpjValidate
  v1/
    cpf/{fmt/[cpf].ts,gen.ts,val/[cpf].ts}
    cnpj/{fmt/[cnpj].ts,gen.ts,val/[cnpj].ts}
  v2/
    cpf/{fmt/[cpf].ts,gen.ts,val/[cpf].ts}
    cnpj/{fmt/[cnpj].ts,gen.ts,val/[cnpj].ts}
public/
  index.html              # Swagger UI shell with version links
  scripts/index.js        # Swagger UI bootstrap and version selection
  styles/index.css
  v1.openapi.yaml         # OpenAPI 3.0.3 specification for v1
  v2.openapi.yaml         # OpenAPI 3.0.3 specification for v2
```

The `api/` directory follows Vercel's file-system routing convention: each route file under `api/v1/` or `api/v2/` exports an HTTP handler, and bracketed filenames such as `[cpf].ts` become path parameters. Files under `api/_shared/` are shared modules and do not export route handlers. The `public/` directory holds static assets served at the site root. There is no `vercel.json` in the repository.

## Version behavior

| Concern | v1 | v2 |
| ------- | -- | -- |
| CNPJ generation default | `type=numeric` | `type=alphanumeric` |
| CNPJ validation default | `type=numeric` | `type=alphanumeric` |
| CNPJ formatting input | Numeric only; non-digits stripped | Numeric or alphanumeric; br-utils strips non-alphanumeric characters |
| CNPJ formatting errors | Invalid input returns `500` | Invalid input and invalid options return `422` with the exception message |
| CPF endpoints | Shared behavior | Same as v1 |
| Opt-in options | `encode`, `type`, `case_sensitive` | Same as v1 |

`type` accepts `numeric`, `alphabetic`, and `alphanumeric` on generation, and `numeric` or `alphanumeric` on validation, in both versions. `case_sensitive` defaults to `true`.

## Request lifecycle

Every route file exports a handler using the Web `Request` and `Response` APIs:

```ts
export async function GET(request: Request): Promise<Response> {
  return handleCpfFormat(request);
}
```

The shared handler implements the lifecycle:

```ts
export async function handleCpfFormat(request: Request): Promise<Response> {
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
3. Generate and format handlers read query parameters from `searchParams`. Boolean and enum options use `api/_shared/query-params.ts` (`flagParam`, `enumParam`), and formatter options use `api/_shared/format-params.ts` (`parseFormatParams`).
4. Handlers import `cpfUtils` or `cnpjUtils` from `br-utils` and call `format`, `generate`, or `isValid`.
5. Successful responses use the envelope `{ "result": ... }`. Errors use `{ "error": "..." }`.

## Response caching

Format and validation handlers cache successful (`200`) responses in memory through `cachedResponse` in `api/_shared/cache.ts`. The cache lives in the serverless function instance, so a cold start begins with an empty cache.

- Each entry expires after five minutes (`CACHE_TTL_MS`). The cache holds at most 500 entries (`CACHE_MAX_ENTRIES`) and evicts the least recently used entry when it is full.
- Keys are built from the request pathname and query parameters, with query keys sorted so equivalent URLs share an entry. Repeated keys keep their original order.
- `middlewareChain(request, auth())` runs before the cache lookup, so missing or wrong tokens still receive `401` or `403` even when a response is cached.
- Only `200` responses are stored. Non-`200` responses are recomputed on every request. Validation results of `false` are cached.
- Generation endpoints are not cached because each call must return a new random document.

## Middlewares

`api/_shared/middlewares.ts` defines:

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
| Invalid CPF or formatting options on `/cpf/fmt` in v1 and v2 | 422 | `{ "error": "<formatter exception message>" }` |
| Invalid CNPJ or formatting options on `/api/v2/cnpj/fmt/{cnpj}` | 422 | `{ "error": "<formatter exception message>" }` |
| Invalid CNPJ or formatting options on `/api/v1/cnpj/fmt/{cnpj}` | 500 | `{ "error": "Unable to format CNPJ." }` |
| Invalid `type` option on `/cnpj/gen` or `/cnpj/val` | 422 | `{ "error": "Invalid type option. Expected one of: ..." }` |
| Invalid generator prefix on `/cpf/gen` or `/cnpj/gen` | 422 | `{ "error": "<generator exception message>" }` |
| Any other thrown error | 500 | Endpoint message, such as `{ "error": "Unable to format CPF." }` |

Format handlers pass an `onFail` callback that rethrows the formatter exception. The CPF formatter maps `CpfFormatterException` and `CpfFormatterTypeError` to 422 in both versions. The CNPJ formatter maps the same error families to 422 in v2; v1 keeps its legacy 500 response for CNPJ formatting failures. Hidden bounds are ignored and replaced by defaults when `hidden` is `false`. The generator handlers map `CpfGeneratorOptionPrefixInvalidException` and `CnpjGeneratorOptionPrefixInvalidException` to 422 with the exception message. Validation endpoints do not throw on invalid documents; they return `200` with `{ "result": false }`.

## Module format and imports

- `package.json` sets `"type": "module"`; handlers run as ES modules.
- Local imports use `.js` extensions even though the source files are TypeScript, for example `import { auth, middlewareChain } from '../middlewares.js';`.
- `tsconfig.json` enables `strict`, `noEmit`, `moduleResolution: "bundler"`, and `allowImportingTsExtensions`.

## Adding an endpoint

1. Implement the shared logic in `api/_shared/handlers/cpf.ts` or `api/_shared/handlers/cnpj.ts`.
2. Add thin route files under the version directories that export `GET` and delegate to the shared handler with the version defaults.
3. Call `middlewareChain(request, auth())` before reading input.
4. Reuse `cpfUtils` or `cnpjUtils` from `br-utils` instead of reimplementing document logic.
5. Keep the response envelope consistent: `{ result }` for success, `{ error }` for failure.
6. Document the route and parameters in `public/v1.openapi.yaml` and `public/v2.openapi.yaml`, then cover it in [Endpoints](endpoints.md).

## CNPJ modes

br-utils v3 defaults to the alphanumeric CNPJ format. The versions differ in how they expose it:

- v1 keeps numeric as its default. `cnpj/gen` and `cnpj/val` default to `type=numeric`; `cnpj/fmt` strips non-digits before calling the v3 formatter. Callers can opt into `type=alphanumeric` or `type=alphabetic` where supported.
- v2 defaults to `type=alphanumeric` for `cnpj/gen` and `cnpj/val`, and `cnpj/fmt` accepts alphanumeric CNPJs without stripping letters. Formatter failures return `422` instead of `500`.
