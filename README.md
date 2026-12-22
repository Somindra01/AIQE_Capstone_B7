# GitHub UI + API Automation Framework

Playwright · TypeScript · AI-assisted · GitHub Actions — AIQE Final Capstone

![Playwright Tests](https://github.com/Somindra01/AIQE_Capstone_B7)

## Objective
A maintainable automation framework that validates core GitHub capabilities through the **UI** (https://github.com) and the **REST API** (https://api.github.com), runs locally and in CI, keeps credentials secure, and documents responsible AI use.

## Scope
- **In scope:** public repository search and viewing, public profiles, private repository access control, authenticated user API, repository details/list/create/delete API, UI ↔ API consistency.
- **Out of scope:** issues, pull requests, branches, settings, billing/enterprise, UI password login automation (MFA/CAPTCHA). See [Requirement Review](docs/01_Requirement_Review.md).

## Core Features
| Area | Implementation |
|---|---|
| UI automation | Page Object Model with `BasePage`, user-facing locators (`private readonly`, set in constructor) |
| API automation | Service layer (`GitHubUserService`, `GitHubRepositoryService`) on a shared `BaseApiService` |
| Integrated | API → UI correlation (`html_url`) and create → validate → delete lifecycle |
| Config | `.env` + validated `config/env.ts` (secrets fail fast, never printed) |
| Test data | JSON in `testdata/` (no secrets) |
| Utilities | `DataUtil`, `ScreenshotUtil`, `ApiUtil` |
| Reporting | HTML + JSON reports, screenshots on failure and at key steps, traces on failure (UI only) |
| CI | GitHub Actions with manual trigger, push/PR triggers, report artifact |

## Bonus Enhancements Implemented
Custom fixtures (page objects + API contexts, merged with `mergeTests`) · storage-state authentication · pagination via `Link` header · rate-limit header validation · tagging (`@smoke`, `@negative`, `@security`, `@write`) · `test.step` reporting · workflow input to choose the suite · workflow status badge · independent AI review by a second model.

## Prerequisites
Node.js 20+ (tested on 24), npm, Git, a GitHub account and a fine-grained PAT.

## Installation
```bash
npm ci
npx playwright install chromium
cp .env.example .env      # then edit .env
```

## Environment Variables
| Variable | Required | Notes |
|---|---|---|
| `GITHUB_UI_BASE_URL` | yes | e.g. `https://github.com` |
| `GITHUB_API_BASE_URL` | yes | e.g. `https://api.github.com` |
| `GITHUB_USERNAME` | yes | your GitHub login |
| `GITHUB_TOKEN` | for API tests | fine-grained PAT – **never commit or share** |
| `GITHUB_TEST_REPOSITORY` | yes | dedicated private repo (`aiqe-github-capstone-v2`) |
| `ALLOW_REPO_CREATION` | no | unset = `false`; `true` enables API-04 / INT-01 (create + delete) |

**PAT permissions (least privilege):** Only select repositories → the Capstone repo, *Metadata: read*. Create/delete scenarios additionally need *Administration: read & write* on **All repositories** – use a short expiry and revoke afterwards.

## Test Execution
| Command | Runs |
|---|---|
| `npm test` | everything |
| `npm run test:ui` / `test:api` / `test:integrated` | one layer |
| `npm run test:smoke` / `test:negative` | by tag |
| `npm run report` | open the last HTML report |
| `npm run auth:save` | one-time manual GitHub login → `playwright/.auth/user.json` (enables UI-06) |

Tests that need missing prerequisites are **skipped with a reason**, not failed: no token → token-based API tests; no storage state → UI-06; `ALLOW_REPO_CREATION≠true` → API-04, INT-01.

## Test Inventory
| ID | Layer | Scenario |
|---|---|---|
| UI-01 | UI | Search public repo, open it, validate name/owner/URL/README/tab |
| UI-02 | UI | Public profile: username, URL, repo count, followers |
| UI-03 | UI | Repo page: tabs, files, visibility, default branch |
| UI-04 | UI – negative | Random search → empty results |
| UI-05 | UI – negative | Invalid repo URL → 404 |
| UI-06 | UI – auth | Signed-in user opens private Capstone repo |
| UI-07 | UI – security | Private repo anonymously → 404 (existence concealed) |
| API-01 | API | `GET /user` + required fields + rate-limit headers |
| API-02 | API | `GET /repos/{owner}/{repo}` Capstone details |
| API-03 | API | `GET /user/repos` (pagination) contains Capstone repo |
| API-04 | API – cleanup | Create test repo → validate → guarded delete → 404 |
| API-05/06/07 | API – negative | 404 missing repo · 401 bad token · 401 no token |
| INT-01 | Integrated | API create → UI validate → API delete |
| INT-02 | Integrated | API details of a public repo == UI values |

Full design: [Test Scenarios](docs/02_Test_Scenarios.md).

## Framework Architecture
```
config/            env.ts (validated settings), paths.ts
src/pages/         BasePage + GitHubHomePage, SearchResultsPage, RepositoryPage, ProfilePage, AuthenticatedHomePage
src/services/      BaseApiService + GitHubUserService, GitHubRepositoryService
src/fixtures/      apiFixtures (auth / invalid-token / anonymous contexts), uiFixtures (page objects), index (merged)
src/utils/         ApiUtil, DataUtil, ScreenshotUtil
testdata/          uiData.json, apiData.json, negativeApiData.json
tests/ui | api | integrated   (integrated: apiUiConsistency = INT-02, createAndValidateRepository = INT-01)
docs/              requirement review, scenarios, AI usage log, responsible AI checklist
.github/workflows/ playwright.yml
```
Flow of an API test: `.env` → `env.ts` → fixture (request context + headers) → service (endpoint + safe logging) → test (assertions with `ApiUtil` + JSON data).

## Reporting
- `playwright-report/` – HTML report with steps, screenshots (`ScreenshotUtil` attachments) and failure traces.
- `test-results/results.json` – machine-readable results.
- Console API log: `[API] GET /user -> 200 (512 ms)` – method, path, status, duration only.
- **Traces are disabled for the API project, INT-01 and UI-06** because they would capture the `Authorization` header or session cookies.

## GitHub Actions
`.github/workflows/playwright.yml` runs on manual dispatch (choose `all | ui | api | integrated | smoke`), on push to `main` and on PRs to `main`. It installs dependencies and Chromium, type-checks, runs tests and uploads the HTML report (14 days).
Configure in **Settings → Secrets and variables → Actions**:
- Secret `CAPSTONE_GITHUB_TOKEN` (the PAT)
- Variables `CAPSTONE_UI_BASE_URL`, `CAPSTONE_API_BASE_URL`, `CAPSTONE_GITHUB_USERNAME`, `CAPSTONE_TEST_REPOSITORY`, optional `ALLOW_REPO_CREATION`

## AI Usage
AI (Claude Code) was used for requirement review, test design, code generation, an independent review by a higher-tier model, debugging and documentation – always **Generate → Review → Validate → Use**. Evidence: [AI Usage Log](docs/AI_Usage_Log.md).

## Responsible AI Precautions
No token shared with AI or committed; AI output reviewed and tests executed against the live product; destructive actions opt-in and guarded. Checklist: [Responsible AI Checklist](docs/03_Responsible_AI_Checklist.md).

## Known Limitations
- GitHub UI changes may break locators; they are centralised in page objects.
- UI-06 depends on a manually created session that expires; re-run `npm run auth:save`.
- Anonymous API calls are limited to 60/h **per IP**; GitHub-hosted runners share IPs, so anonymous calls can get 403. Public reads use the token when available (`publicApiRequest`); API-07 (must be anonymous) skips with a reason on a documented rate-limit response. Anonymous GitHub UI search can be bot-checked on shared runners.
- **Corporate HTTPS inspection** (e.g. Cisco Secure Access) breaks Node TLS for API calls (`unable to get local issuer certificate`). Fix without disabling TLS: export the corporate root CA (`security find-certificate -c "<CA name>" -p /Library/Keychains/System.keychain > ~/.certs/root.pem`) and add `NODE_EXTRA_CA_CERTS=/absolute/path/root.pem` to `.env` – the config loads `.env` before Playwright starts its workers, so no shell setup is needed. Not needed on GitHub-hosted runners.
- Public test data (`microsoft/playwright`, `octocat`) is third-party and may change.

## Cleanup
- Test repositories are named `aiqe-capstone-<timestamp>-<random>` and deleted in `finally` blocks.
- `deleteTestRepository` refuses any name without that prefix or with a different owner.
- If a run is interrupted, list leftovers: `gh repo list <user> --json name -q '.[].name' | grep '^aiqe-capstone-'` and delete them manually.
- Revoke write-scoped PATs when no longer needed; delete `playwright/.auth/user.json` after the demo.
