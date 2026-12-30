# CI and release

GitHub Actions live under `.github/workflows/`. There is no pull-request CI workflow for lint or tests; the release workflow runs on pushes to `main`.

## Release workflow

`.github/workflows/release.yml` runs on every push to `main` and on manual dispatch. It uses `HUSKY=0`, `ubuntu-26.04`, and the Node and Bun versions pinned in `.nvmrc` (`26`) and `.bun-version` (`1.4.x`).

Steps:

1. Checkout with `actions/checkout` (`# v7.0.1`) and `fetch-depth: 0`.
2. Set up Node from `.nvmrc` with `actions/setup-node` (`# v7.2.0`).
3. Set up Bun from `.bun-version` with `oven-sh/setup-bun` (`# v2.2.0`).
4. Cache `~/.bun/install/cache` with `actions/cache` (`# v6.1.0`), keyed on `bun.lock`.
5. Install dependencies with `bun install --frozen-lockfile`.
6. Run `bun run release`, which invokes `semantic-release` from the direct devDependency (`semantic-release` `^26.0.3`).

`semantic-release` reads `.releaserc`:

- Branch: `main`.
- Commit analyzer preset `conventionalcommits` with release rules: breaking changes release `major`; `feat` releases `minor`; `build`, `chore`, `ci`, `docs`, `fix`, `perf`, `refactor`, `revert`, `style`, and `test` release `patch`.
- Release notes generator with the conventionalcommits preset.
- `@semantic-release/npm` with `npmPublish: false`, and `@semantic-release/git`, which commits `package.json` with the message `chore: deploy ${version} [skip ci]`.
- `@semantic-release/github` for the GitHub release.

The workflow has `contents: write`, `issues: write`, and `pull-requests: write` permissions. The package is private, and the version in `package.json` is owned by semantic-release; do not bump it or push release tags by hand.

`semantic-release` 26 requires Node `>=26.13`, which is why `.nvmrc` pins Node 26 and the workflow sets up Node before running the release.

## License update workflow

`.github/workflows/license-update.yml` runs yearly on January 1 at 15:00 UTC and on manual dispatch, on `ubuntu-26.04`.

- It finds `LICENSE` files whose first line is `MIT License`.
- It rewrites `Copyright (c) YYYY` or `Copyright (c) YYYY-YYYY` to include the current year.
- When files change, it opens a pull request with `peter-evans/create-pull-request` pinned to a commit SHA.

Do not hand-edit copyright years in `LICENSE`.

## Pull request author assignment

`.github/workflows/pr-author-assign.yml` runs on `pull_request` events `opened`, `reopened`, and `synchronize` for pull requests from the same repository. It uses `toshimaru/auto-author-assign` pinned to a commit SHA (`# v3.1.1`) and needs `pull-requests: write`.

## Workflow conventions

- Actions are pinned to commit SHAs with a version comment. Keep that pattern when editing workflows.
- Workflows set `runs-on: ubuntu-26.04` explicitly. Keep the runner version explicit when adding or editing jobs.
- Node and Bun versions come from `.nvmrc` and `.bun-version`; do not hardcode them in workflow env.
- Do not add secrets to workflow files. `GITHUB_TOKEN` is provided by Actions.
- Do not run `bun run release` locally.

## Local validation

```bash
bun install --frozen-lockfile
bun run lint
```

There is no test command to run, and `tsc --noEmit` currently fails on the existing `tsconfig.json` type setup (see [Development](development.md)).
