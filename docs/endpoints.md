# Endpoints

All endpoints are `GET` requests under `/api/v1/`. They require a Bearer token (see [Authentication](authentication.md)) and return JSON. Successful responses wrap the value in `{ "result": ... }`; errors wrap a message in `{ "error": "..." }`.

The OpenAPI servers are `https://br-utils-api.vercel.app` (production) and `http://localhost:3000` (local).

## CPF

| Endpoint | Purpose | Query parameters | Success response | Error statuses |
| -------- | ------- | ---------------- | ---------------- | -------------- |
| `GET /api/v1/cpf/gen` | Generate a random valid CPF | `prefix` (string), `format` (boolean, default `false`) | `{ "result": "12345678901" }` | 401, 403, 500 |
| `GET /api/v1/cpf/val/{cpf}` | Validate a CPF | none | `{ "result": true }` | 401, 403, 500 |
| `GET /api/v1/cpf/fmt/{cpf}` | Format a CPF | `dot_key`, `dash_key`, `escape`, `hidden`, `hidden_key`, `hidden_start`, `hidden_end` | `{ "result": "123.456.789-01" }` | 401, 403, 422, 500 |

Format parameters and defaults:

| Parameter | Default | Notes |
| --------- | ------- | ----- |
| `dot_key` | `.` | Separator between the first digit groups |
| `dash_key` | `-` | Separator before the check digits |
| `escape` | `false` | Parsed as `=== 'true'` |
| `hidden` | `false` | Parsed as `=== 'true'` |
| `hidden_key` | `*` | Character used to hide digits |
| `hidden_start` | `3` | Passed to `hiddenRange.start` as an integer |
| `hidden_end` | `10` | Passed to `hiddenRange.end` as an integer |

An invalid CPF on the format endpoint raises a `TypeError` from the `onFail` callback, which the handler maps to `422` with the exception message in `error`.

## CNPJ

| Endpoint | Purpose | Query parameters | Success response | Error statuses |
| -------- | ------- | ---------------- | ---------------- | -------------- |
| `GET /api/v1/cnpj/gen` | Generate a random valid CNPJ | `prefix` (string), `format` (boolean, default `false`) | `{ "result": "12345678000195" }` | 401, 403, 500 |
| `GET /api/v1/cnpj/val/{cnpj}` | Validate a CNPJ | none | `{ "result": true }` | 401, 403, 500 |
| `GET /api/v1/cnpj/fmt/{cnpj}` | Format a CNPJ | `dot_key`, `slash_key`, `dash_key`, `escape`, `hidden`, `hidden_key`, `hidden_start`, `hidden_end` | `{ "result": "12.345.678/0001-95" }` | 401, 403, 500 |

Format parameters and defaults:

| Parameter | Default | Notes |
| --------- | ------- | ----- |
| `dot_key` | `.` | Separator after the first two digits |
| `slash_key` | `/` | Separator before the branch block |
| `dash_key` | `-` | Separator before the check digits |
| `escape` | `false` | Parsed as `=== 'true'` |
| `hidden` | `false` | Parsed as `=== 'true'` |
| `hidden_key` | `*` | Character used to hide digits |
| `hidden_start` | `5` | Passed to `hiddenRange.start` as an integer |
| `hidden_end` | `13` | Passed to `hiddenRange.end` as an integer |

The CNPJ format handler uses the same `onFail` callback that throws `TypeError`, but its catch block handles only `Response` objects. An invalid CNPJ therefore returns `500` with `{ "error": "Unable to format CNPJ." }`, and the OpenAPI spec does not list a `422` response for this route.

## Input handling notes

- Path parameters are read from the last path segment of `new URL(request.url).pathname` and decoded with `decodeURIComponent`.
- Boolean query values are true only when the string is exactly `true`. Values such as `1` or `TRUE` are treated as false.
- The CPF format handler resolves `hidden_start` and `hidden_end` with `??`, so an empty value is preserved and `parseInt('')` yields `NaN`. The CNPJ format handler uses `||`, so an empty value falls back to the default.
- Handlers do not validate input patterns from the OpenAPI schema. The OpenAPI document describes numeric CPF and CNPJ patterns, while the runtime delegates input validation to `br-utils`.
- Error statuses 401 and 403 come from the shared auth middleware (see [Authentication](authentication.md)). The 500 fallback message names the operation, for example `Unable to validate CPF.`.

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
  "https://br-utils-api.vercel.app/api/v1/cpf/fmt/12345678901?hidden=true&hidden_start=3&hidden_end=10"
```
