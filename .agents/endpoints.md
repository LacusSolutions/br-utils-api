---
id: endpoints
title: CPF and CNPJ endpoint behavior
scope: api/_shared/handlers/**, api/v1/cpf/**, api/v1/cnpj/**, api/v2/cpf/**, api/v2/cnpj/**
triggers:
  - changing a CPF or CNPJ endpoint under api/v1/ or api/v2/
  - adding, renaming, or removing query parameters or defaults
  - changing HTTP status codes or error messages
  - checking runtime behavior against the OpenAPI contract
---

# endpoints

The endpoint matrix, query parameter defaults, and status codes are documented in [Endpoints](../docs/endpoints.md). Keep that page, the OpenAPI spec, and the handlers in sync.

## Agent instructions

- Mirror changes across `cpf/` and `cnpj/` unless the behavior is an intentional domain difference. Check whether the sibling endpoint needs the same change.
- Parse boolean and enum query parameters through `api/_shared/query-params.ts` (`flagParam`, `enumParam`) and formatter options through `api/_shared/format-params.ts` (`parseFormatParams`). Booleans are true only for exact `true`, and omitted values use their documented default.
- Preserve existing parameter names (`dot_key`, `slash_key`, `dash_key`, `escape`, `encode`, `hidden`, `hidden_key`, `hidden_start`, `hidden_end`, `prefix`, `format`, `type`, `case_sensitive`) and defaults.
- Validation endpoints return `200` with `{ result: boolean }`. Do not turn invalid documents into an error response on `/val` routes.
- Format error handling differs by version: `cpf/fmt` maps formatter exceptions and type errors to `422` with `error.message` in both versions; v2 `cnpj/fmt` also maps them to `422`; v1 `cnpj/fmt` keeps the legacy `500` with `Unable to format CNPJ.` Keep this in the shared `handleCnpjFormat` options and update both OpenAPI specs and `docs/endpoints.md` if it changes.
- Keep version defaults distinct: v1 uses `type=numeric` for `cnpj/gen` and `cnpj/val` and numeric-only formatting for `cnpj/fmt`; v2 uses `type=alphanumeric` for `cnpj/gen` and `cnpj/val`, accepts alphanumeric input in `cnpj/fmt`, and maps CNPJ formatting errors to `422`. Invalid `type` values return `422` in both versions.
- Generator handlers map `CpfGeneratorOptionPrefixInvalidException` and `CnpjGeneratorOptionPrefixInvalidException` to `422` with `error.message`; other generator errors fall back to `500`.
- When `hidden` is `false`, `hidden_start` and `hidden_end` are ignored and defaults are used for every format route. When `hidden` is `true`, the v1 CNPJ format route resolves them with `||`; the CPF routes and v2 CNPJ format route use `??`. Preserve the current resolution unless asked to normalize it.
- Format and validation handlers cache their `200` responses through `cachedResponse`; generator endpoints must stay uncached because each call returns a new random document. Authentication still runs before the cache lookup.
- Handlers do not enforce the OpenAPI path patterns. Validation happens inside `br-utils`; CNPJ calls take their default mode from the version wrapper.
- Update `public/v1.openapi.yaml` and `public/v2.openapi.yaml` for any parameter, default, response, or status change.

## Checklist

- [ ] CPF and CNPJ counterparts reviewed
- [ ] Parameter names and defaults unchanged or documented
- [ ] Status codes and error messages match the chosen behavior
- [ ] Both OpenAPI specs and `docs/endpoints.md` updated
- [ ] `bun run lint` passes
