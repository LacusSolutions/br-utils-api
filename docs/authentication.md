# Authentication

Every endpoint calls `auth()` from `api/_shared/middlewares.ts` before doing any work. The middleware compares a static bearer token with the `API_TOKEN` environment variable.

## Request header

Send the token on every request:

```http
Authorization: Bearer <token>
```

The middleware splits the header value on `Bearer ` and takes the second segment. Without a token segment it returns `401 Unauthorized`:

```json
{ "error": "Unauthorized" }
```

When a token is present but differs from `process.env.API_TOKEN`, it returns `403 Forbidden`:

```json
{ "error": "Forbidden" }
```

There are no per-route roles or scopes: a valid `API_TOKEN` grants access to every endpoint.

## Configuration

`API_TOKEN` is read only from the runtime environment (`process.env.API_TOKEN`) and is not defined in any repository file. Set it in the deployment environment, and in your local environment when running the handlers by other means. Never commit a real token.

The Swagger UI page at `public/` wires the `BearerAuth` security scheme from the selected spec (`public/v1.openapi.yaml` or `public/v2.openapi.yaml`) and shows a tip pointing to `API_TOKEN` in the Swagger authorize dialog.

## Example

```bash
curl -H "Authorization: Bearer $API_TOKEN" \
  https://br-utils-api.vercel.app/api/v1/cpf/val/12345678909
```

A successful response is:

```json
{ "result": false }
```
