# 8. Deployment and CI

## 8.1 Workflows

| Workflow | File | Runs on | Does |
| --- | --- | --- | --- |
| **Deploy** | `.github/workflows/pages.yml` | push to `main`, `repository_dispatch: game-updated`, every 6 hours (`17 */6 * * *`), by hand | checks out this repo and `serbenda/garabatos`, `tools/build_site.sh _game <sha>`, `tools/check_site.py _site`, uploads `_site`, deploys to GitHub Pages |
| **CI** | `.github/workflows/ci.yml` | every pull request to `main` or `development`, by hand | compiles scripts, unit tests (Python + Node), builds, `check_site.py`, Playwright smoke test, Lighthouse report |
| **Uptime** | `.github/workflows/uptime.yml` | every 30 minutes (`7,37 * * * *`), by hand | checks `/`, `/en/`, `/colorear.html`, `/game/` and the `garabatos.bendi.dev` redirect; opens or updates an issue labelled `web-caida` on failure, closes it when everything answers again |
| **Notify garabatia.com** | `serbenda/garabatos/.github/workflows/notify-site.yml` | push to `main` in the game repo | sends `repository_dispatch` `game-updated` to this repo, so the game is republished in a minute |

Dependabot (`.github/dependabot.yml`) checks the Actions versions monthly and opens pull requests against `development`.

## 8.2 Secrets and permissions

| Where | Name | What | How to renew |
| --- | --- | --- | --- |
| `serbenda/garabatos` › Settings › Secrets and variables › Actions | `GARABATIA_DISPATCH_TOKEN` | fine-grained personal access token, repository access **only** `serbenda/garabatia`, permission **Contents: Read and write** | GitHub › Settings › Developer settings › Fine-grained tokens › regenerate (it has an expiry date), then paste it in the secret |
| `serbenda/garabatia` | none | the Deploy workflow uses the built-in `GITHUB_TOKEN` with `pages: write` and `id-token: write`; Uptime uses it with `issues: write` | nothing to renew |

If `GARABATIA_DISPATCH_TOKEN` is missing or expired, the notify job prints a note and the game is picked up at the next 6-hourly run.

## 8.3 Publishing a change

1. Work on `development` (chapter 3). Run `make check test e2e`.
2. Push and open a pull request `development → main`. Wait for **CI** to be green.
3. Merge. **Deploy** starts; about a minute later garabatia.com is updated. Watch it in *Actions › Deploy*.
4. Check the live site. Visitors with the site installed get the new version on their next visit (the offline cache name changes with each deploy).

To republish without changes (for example after a game update when the token is missing): *Actions › Deploy › Run workflow*.

## 8.4 When CI is red

| Step that failed | Usual cause | Fix |
| --- | --- | --- |
| Scripts compile | syntax error in a `.js` or `.py` | the log shows file and line |
| Unit tests | a tool or the Worker changed behaviour | run `make test` locally, read the failing assertion |
| Links, translations… (`check_site.py`) | broken path, missing `alt`, a new `data-i18n` key not in `en.json`, something loaded from another site | the log lists every problem with page and line |
| Browser smoke test | a page throws a JavaScript error, or a feature stopped working | `make e2e` locally; open the page and the browser console |
| Lighthouse | only warnings (never blocks) | download the report from the run's *Artifacts* |

## 8.5 Rolling back

- **Fast (minutes):** *Actions › Deploy*, open the last run that published a good version, **Re-run all jobs**. A re-run uses the same commit as the original run, so the old version goes live again. The next push to `main` or the next 6-hourly run will publish `main` again, so follow with the clean fix.
- **Clean:** on GitHub, open the merged pull request › **Revert** › merge the revert pull request. Deploy runs with the previous code.
- **The counter** is independent of the site: rolling back the site does not touch the Worker or its data.

## 8.6 Assembling the site (what `tools/build_site.sh` does)

1. `rm -rf _site`, `mkdir -p _site/game`.
2. `rsync` the repository into `_site/`, excluding `.git`, `.github`, `_game`, `_site`, `README.md`, `CHANGELOG.md`, `/tools`, `/i18n`, `/en`, `/.gitignore`, `/colorear/originales`, `/worker`, `/design`, `/tests`, `/docs`, `/Makefile`, `/.editorconfig`, `/.lighthouserc.json`.
3. `python3 tools/build_en.py _site` writes `_site/en/*.html`.
4. Writes the version (first 7 characters of the commit) into `_site/sw.js`.
5. `rsync` the game checkout into `_site/game/`, excluding `.git`, `.github`, `tests`, `tools`, `docs`, `CNAME`, `package*.json`, `*.md`.
6. Fails if `_site/index.html`, `_site/en/index.html` or `_site/game/index.html` is missing.
