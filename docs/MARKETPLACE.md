# GitHub Marketplace readiness

Status of the composite action (`action.yml`) for a possible GitHub Marketplace
listing. This file is a checklist. It does **not** publish anything, and no tag,
release or Marketplace listing exists yet.

## Requirements (from GitHub's docs)

GitHub lists these conditions for publishing an action; the status column is
checked against this repository on the commit that adds this file.

| requirement | status here |
| --- | --- |
| Repository is public | Yes (`revolover00/layerscope`) |
| One `action.yml` at the repository root | Yes |
| `name` is unique on Marketplace and not an existing category or user name | **NOT VERIFIED.** A search for "layerscope" on Marketplace returns one result, [LayerScope Container Audit](https://github.com/marketplace/actions/layerscope-container-audit), a different action. It is not an exact name match, but the similarity is confusing for users. Decide whether to keep `LayerScope` or pick a more specific name before publishing. |
| Branding icon from Feather icons, colour from the supported list | `layers` / `blue`. Both are on the supported lists. Icon choice is a product decision, not verified visually. |
| Account accepted the GitHub Marketplace Developer Agreement | **Owner action.** Settings or the Release page shows the link. |
| Two-factor authentication on the publishing account | **Owner action.** GitHub requires 2FA to publish. |
| A GitHub Release on a semver tag (e.g. `v0.2.0`) with "Publish this Action to the GitHub Marketplace" ticked | **Not done.** No tag or release is planned in this repo without a separate decision. |

Sources: GitHub docs, [Publishing actions in GitHub Marketplace](https://docs.github.com/actions/creating-actions/publishing-actions-in-github-marketplace).

## Before publishing: test from another repository

The action has only been run from inside this repository (`uses: ./`) and in CI
jobs here. It has **not** been tested as a published action from a different
repository. Checklist:

1. Create a scratch repository (e.g. `<owner>/layerscope-action-smoke`). Do not use this repo.
2. Add a workflow that uses the action by reference, not by path:
   - `uses: revolover00/layerscope@<ref>`, where `<ref>` is a commit SHA. Do not use `@main` for the test.
   - `image-tar:` pointing to a committed `docker save` archive, e.g. one of `samples/`.
   - A passing threshold and a failing threshold, checking the job result and `$GITHUB_STEP_SUMMARY`.
3. Check that the action works on `ubuntu-latest` with the Node version the workflow sets (`actions/setup-node`) and without it (GitHub-hosted runners ship a system Node; the docs say pinning is recommended).
4. Record the run URLs in the PR that makes the release. Until these runs exist, the cross-repo behaviour is **NOT VERIFIED**.

## Examples review

- `docs/ACTION.md` examples use `uses: revolover00/layerscope@main`. Floating `@main` is fine for the docs but should be replaced with a tag once a release exists.
- No tag yet contains the action: `v0.1.0` and `v0.1.1` predate it. Any example that pins `@v0.2.0` or another future tag is wrong until that tag exists.
- The `image` input example needs `docker` on the runner. `image-tar` needs no Docker.

## Branding review

- `name: 'LayerScope'`, `author: 'revolover00'`.
- `description` must match the README in meaning. Current text: "Analyze a docker save archive locally with layerscope (no upload) and enforce efficiency / wasted-bytes thresholds."
- Icon/colour: owner to confirm visually on the Marketplace preview after the first draft release.

## Exact publish steps (owner, not to be run by automation)

1. Settings → enable two-factor authentication on the publishing account.
2. Accept the GitHub Marketplace Developer Agreement (shown on the Release page as a link).
3. Decide the final name (see the table above). If it changes, update `action.yml`, `docs/ACTION.md` and the README in the same PR.
4. Complete the cross-repo test checklist above and record the run URLs.
5. Create a semver tag and a GitHub Release (for example `v0.2.0`). Tick "Publish this Action to the GitHub Marketplace", choose a Primary Category (smallest honest fit, e.g. "Utilities" or "Continuous integration"), and click Publish release.
6. Move a floating major tag yourself if you want one (e.g. `v0`). GitHub does not maintain it.
7. Verify the listing page and one `uses:` from a scratch repository.

Nothing in this checklist is done yet.
