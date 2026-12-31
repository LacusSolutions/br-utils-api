# Endpoints

All endpoints are `GET` requests under `/api/v1/` or `/api/v2/`. They require a Bearer token (see [Authentication](authentication.md)) and return JSON. Successful responses wrap the value in `{ "result": ... }`; errors wrap a message in `{ "error": "..." }`.

The OpenAPI servers are `https://br-utils-api.vercel.app` (production) and `http://localhost:3000` (local).

## CPF (v1 and v2)

| Endpoint | Purpose | Query parameters | Success response | Error statuses |
| -------- | ------- | ---------------- | ---------------- | -------------- |
| `GET /api/v1/cpf/gen` | Generate a random valid CPF | `prefix` (string), `format` (boolean, default `false`) | `{ "result": "12345678909" }` | 401, 403, 422, 500 |
| `GET /api/v1/cpf/val/{cpf}` | Validate a CPF | none | `{ "result": true }` | 401, 403, 500 |
| `GET /api/v1/cpf/fmt/{cpf}` | Format a CPF | `dot_key`, `dash_key`, `escape`, `encode`, `hidden`, `hidden_key`, `hidden_start`, `hidden_end` | `{ "result": "123.456.789-09" }` | 401, 403, 422, 500 |

Format parameters and defaults:

| Parameter | Default | Notes |
| --------- | ------- | ----- |
| `dot_key` | `.` | Separator between the first digit groups |
| `dash_key` | `-` | Separator before the check digits |
| `escape` | `false` | Parsed as `=== 'true'` |
| `encode` | `false` | Parsed as `=== 'true'`; URL-encodes the formatted output |
| `hidden` | `false` | Parsed as `=== 'true'` |
| `hidden_key` | `*` | Character used to hide digits |
| `hidden_start` | `3` | Passed to `hiddenStart` as an integer when `hidden` is `true`; defaults are used otherwise |
| `hidden_end` | `10` | Passed to `hiddenEnd` as an integer when `hidden` is `true`; defaults are used otherwise |

An invalid CPF or invalid formatting option on the format endpoint raises a `CpfFormatterException` or `CpfFormatterTypeError`. The `onFail` callback rethrows the formatter exception, and the handler maps both error families to `422` with the exception message in `error`. Hidden bounds are ignored while `hidden` is `false`, so malformed `hidden_start` or `hidden_end` values still return `200`.

An invalid generator prefix on `/cpf/gen` raises a `CpfGeneratorOptionPrefixInvalidException`, which the handler maps to `422` with the exception message in `error`.

## CNPJ (v1)

| Endpoint | Purpose | Query parameters | Success response | Error statuses |
| -------- | ------- | ---------------- | ---------------- | -------------- |
| `GET /api/v1/cnpj/gen` | Generate a random valid CNPJ | `prefix` (string), `format` (boolean, default `false`), `type` (default `numeric`) | `{ "result": "12345678000195" }` | 401, 403, 422, 500 |
| `GET /api/v1/cnpj/val/{cnpj}` | Validate a CNPJ | `type` (default `numeric`), `case_sensitive` (default `true`) | `{ "result": true }` | 401, 403, 422, 500 |
| `GET /api/v1/cnpj/fmt/{cnpj}` | Format a CNPJ | `dot_key`, `slash_key`, `dash_key`, `escape`, `encode`, `hidden`, `hidden_key`, `hidden_start`, `hidden_end` | `{ "result": "12.345.678/0001-95" }` | 401, 403, 500 |

CNPJ generator and validator options:

| Parameter | Default | Notes |
| --------- | ------- | ----- |
| `type` (`/cnpj/gen`) | `numeric` | Allowed: `numeric`, `alphabetic`, `alphanumeric`. Alphabetic and alphanumeric enable opt-in alphanumeric CNPJ generation. |
| `type` (`/cnpj/val`) | `numeric` | Allowed: `numeric`, `alphanumeric`. Alphanumeric enables opt-in validation of alphanumeric CNPJs. |
| `case_sensitive` (`/cnpj/val`) | `true` | When `false`, lowercase letters are accepted for alphanumeric CNPJs. |

Invalid `type` values return `422` with an error message listing the allowed options. An invalid generator prefix on `/cnpj/gen` raises a `CnpjGeneratorOptionPrefixInvalidException`, which the handler maps to `422` with the exception message in `error`.

Format parameters and defaults:

| Parameter | Default | Notes |
| --------- | ------- | ----- |
| `dot_key` | `.` | Separator after the first two digits |
| `slash_key` | `/` | Separator before the branch block |
| `dash_key` | `-` | Separator before the check digits |
| `escape` | `false` | Parsed as `=== 'true'` |
| `encode` | `false` | Parsed as `=== 'true'`; URL-encodes the formatted output |
| `hidden` | `false` | Parsed as `=== 'true'` |
| `hidden_key` | `*` | Character used to hide digits |
| `hidden_start` | `5` | Passed to `hiddenStart` as an integer when `hidden` is `true`; defaults are used otherwise |
| `hidden_end` | `13` | Passed to `hiddenEnd` as an integer when `hidden` is `true`; defaults are used otherwise |

The CNPJ format handler strips non-digits from the path value and uses the same `onFail` callback that rethrows the formatter exception. Its catch block handles only `Response` objects, so an invalid CNPJ returns `500` with `{ "error": "Unable to format CNPJ." }`. The v1 OpenAPI spec does not list a `422` response for this route. Hidden bounds are ignored while `hidden` is `false`, so malformed `hidden_start` or `hidden_end` values still return `200`.

## API v2

`/api/v2/` mirrors the six v1 routes with alphanumeric-first CNPJ defaults:

| Endpoint | Difference from v1 |
| -------- | ------------------ |
| `GET /api/v2/cpf/*` | Same behavior and options as v1 |
| `GET /api/v2/cnpj/gen` | Defaults to `type=alphanumeric`; `type` accepts `numeric`, `alphabetic`, or `alphanumeric` |
| `GET /api/v2/cnpj/val/{cnpj}` | Defaults to `type=alphanumeric`; `type` accepts `numeric` or `alphanumeric`; `case_sensitive` defaults to `true` |
| `GET /api/v2/cnpj/fmt/{cnpj}` | Accepts numeric or alphanumeric CNPJs without stripping letters; returns `422` for invalid input or invalid formatting options in effect (hidden bounds are ignored while `hidden` is `false`) |

v2 keeps the same query parameter names, response envelopes, Bearer authentication, and `encode` support as v1. Invalid `type` values return `422`.

## Input handling notes

- Path parameters are read from the last path segment of `new URL(request.url).pathname` and decoded with `decodeURIComponent`.
- Boolean query values are parsed by `flagParam`: a value is true only when it is exactly `true`, and false otherwise. Omitted values use their documented default, which is `false` for `escape`, `hidden`, `encode`, and `format`, and `true` for `case_sensitive`.
- When `hidden` is `false`, `hidden_start` and `hidden_end` are ignored and the version defaults are used, so malformed values still return `200`. When `hidden` is `true`, the CPF format handler and v2 CNPJ format handler resolve them with `??`, so an empty value is preserved and `parseInt('')` yields `NaN` and is rejected. The v1 CNPJ format handler uses `||`, so an empty value falls back to the default.
- Handlers do not validate input patterns from the OpenAPI schema. The OpenAPI document describes numeric CPF and CNPJ patterns, while the runtime delegates input validation to `br-utils`.
- v1 CNPJ endpoints default to `br-utils` v3 numeric mode. `cnpj/gen` and `cnpj/val` accept a `type` parameter defaulting to `numeric`. In numeric mode, generator prefixes have non-digits stripped and validators strip non-digits. With `type=alphanumeric` or `type=alphabetic` on generation, prefixes keep alphanumeric characters through `br-utils`. v1 `cnpj/fmt` remains numeric-only and strips non-digits, so alphanumeric values fail formatting with `500`.
- v2 CNPJ endpoints default to `type=alphanumeric` for generation and validation, and v2 `cnpj/fmt` passes alphanumeric input through to br-utils. Formatting failures map to `422`.
- Error statuses 401 and 403 come from the shared auth middleware (see [Authentication](authentication.md)). The 500 fallback message names the operation, for example `Unable to validate CPF.`.
- Format and validation endpoints cache successful responses in memory per serverless instance. Repeated identical requests can return the cached response after authentication; errors are never cached, while validation results of `false` are cached. Generation endpoints are not cached because each request returns a new random document. See [Architecture](architecture.md).

## Examples

```bash
# Generate a formatted CPF
curl -H "Authorization: Bearer $API_TOKEN" \
  "https://br-utils-api.vercel.app/api/v1/cpf/gen?format=true"

# Validate a CNPJ
curl -H "Authorization: Bearer $API_TOKEN" \
  "https://br-utils-api.vercel.app/api/v1/cnpj/val/12345678000195"

# Format a CPF with a hidden digit range
curl -H "Authorization: Bearer $API_TOKEN" \
  "https://br-utils-api.vercel.app/api/v1/cpf/fmt/12345678909?hidden=true&hidden_start=3&hidden_end=10"
```
