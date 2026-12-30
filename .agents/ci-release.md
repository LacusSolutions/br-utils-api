---
id: ci-release
title: CI workflows and semantic release
scope: .github/workflows/**, .github/CODEOWNERS, .releaserc, package.json, .nvmrc, .bun-version
triggers:
  - editing files under .github/workflows/
  - understanding or changing the release process
  - choosing a commit type that affects the next release
  - checking what validation exists in CI
---

# ci-release

The workflows and release rules are documented in [CI and release](../docs/ci-release.md).

## Agent instructions

- Never run `bun run release`, `semantic-release`, or any publish command. Release runs on pushes to `main` through `.github/workflows/release.yml`.
- Never edit the `version` field in `package.json` or create release tags. Semantic-release owns both and commits `chore: deploy <version> [skip ci]`.
- Commit types drive release versions: breaking changes bump major, `feat` bumps minor, and every other allowed type bumps patch. Choose the commit type deliberately.
- Keep actions pinned to commit SHAs with a version comment, matching the existing workflows.
- Keep `runs-on: ubuntu-26.04` explicit on every job. Keep Node in `.nvmrc` (`26`) and Bun in `.bun-version` (`1.4.x`); workflows read both files instead of hardcoding versions.
- `semantic-release` must stay a direct devDependency because the `@semantic-release/*` plugins only peer on `@semantic-release/core`. Without the CLI dependency, `bun run release` fails with `semantic-release: command not found`.
- Do not add secrets to workflow files. Do not broaden permissions beyond what a workflow needs.
- The license-update workflow owns copyright year changes in `LICENSE`. Do not hand-edit them.
- There is no lint or test workflow on pull requests. Validate locally with `bun run lint` before pushing. `tsc --noEmit` currently fails on the existing `tsconfig.json` type setup.

## Checklist

- [ ] Workflow actions remain SHA-pinned with version comments
- [ ] `runs-on`, `.nvmrc`, and `.bun-version` stay explicit and current
- [ ] No release command or version bump run locally
- [ ] No secrets added to workflow files
- [ ] Local lint passes
