---
id: endpoints
title: CPF and CNPJ endpoint behavior
scope: api/v1/cpf/**, api/v1/cnpj/**
triggers:
  - changing a CPF or CNPJ endpoint under api/v1/
  - adding, renaming, or removing query parameters or defaults
  - changing HTTP status codes or error messages
  - checking runtime behavior against the OpenAPI contract
---

# endpoints

The endpoint matrix, query parameter defaults, and status codes are documented in [Endpoints](../docs/endpoints.md). Keep that page, the OpenAPI spec, and the handlers in sync.

## Agent instructions

- Mirror changes across `cpf/` and `cnpj/` unless the behavior is an intentional domain difference. Check whether the sibling endpoint needs the same change.
- Parse boolean and enum query parameters through `api/v1/query-params.ts` (`flagParam`, `enumParam`). Booleans are true only for exact `true`, and omitted values use their documented default.
- Preserve existing parameter names (`dot_key`, `slash_key`, `dash_key`, `escape`, `encode`, `hidden`, `hidden_key`, `hidden_start`, `hidden_end`, `prefix`, `format`, `type`, `case_sensitive`) and defaults.
- Validation endpoints return `200` with `{ result: boolean }`. Do not turn invalid documents into an error response on `/val` routes.
- The format endpoints differ in error handling: `cpf/fmt` maps `CpfFormatterException` and `CpfFormatterTypeError` to `422` with `error.message`, while `cnpj/fmt` returns `500` with `Unable to format CNPJ.` because its catch block handles only `Response`. Keep this difference unless the task explicitly changes it, and update the OpenAPI spec and `docs/endpoints.md` if you do.
- Keep CNPJ defaults numeric: `cnpj/gen` and `cnpj/val` default `type` to `numeric` and accept opt-in `type` values (`numeric`, `alphabetic`, `alphanumeric` for `gen`; `numeric`, `alphanumeric` for `val`), while `cnpj/fmt` stays numeric-only. Invalid `type` values return `422`. A fully alphanumeric default contract belongs to API v2.
- The CPF format route resolves `hidden_start` and `hidden_end` with `??`, and the CNPJ format route uses `||`. Preserve the current resolution unless asked to normalize it.
- Handlers do not enforce the OpenAPI path patterns. Validation happens inside `br-utils`, with CNPJ calls defaulting to numeric mode.
- Update `public/v1.openapi.yaml` for any parameter, default, response, or status change.

## Checklist

- [ ] CPF and CNPJ counterparts reviewed
- [ ] Parameter names and defaults unchanged or documented
- [ ] Status codes and error messages match the chosen behavior
- [ ] `public/v1.openapi.yaml` and `docs/endpoints.md` updated
- [ ] `bun run lint` passes
