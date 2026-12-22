# Requirement Review – GitHub UI + API Automation Capstone

| Attribute | Value |
|---|---|
| Application under test | GitHub – UI `https://github.com`, REST API `https://api.github.com` |
| Source documents | Capstone Project brief (Parts 1–24), GitHub Application Requirements Specification v1.0, GitHub Quick Start Guide |
| Prepared by | Participant (AI-assisted, human-reviewed – see `AI_Usage_Log.md`) |

## 1. Business Objective
Build a maintainable Playwright + TypeScript automation framework that verifies core, commonly used GitHub capabilities (repository discovery and viewing, user profiles, authenticated access, repository lifecycle via REST API) through both UI and API channels, executed locally and in GitHub Actions, while handling credentials securely and using AI responsibly.

## 2. Features in Scope
| Area | Requirement IDs (Spec) | Channel |
|---|---|---|
| Sign-in / authenticated access | FR-AUTH-01, API-AUTH-01 | UI (storage state), API (PAT) |
| Authenticated navigation | FR-NAV-01 | UI |
| View user profile | FR-PROF-01 | UI, API |
| Create repository | FR-REP-01 | API |
| View repository | FR-REP-02 | UI, API |
| Delete repository (test-created only) | FR-REP-04 | API |
| Browse repository content (file listing, README) | FR-CONT-01 | UI |
| Search | FR-SRCH-01 | UI |
| REST conventions: media type, versioning, status codes, error body, rate-limit headers | API-COM-01/02, API-STAT-01, API-ERR-01, API-RATE-01 | API |
| UI/API consistency of the same resource | BR-07 | Integrated |

## 3. Features out of Scope
- Enterprise administration, billing, Marketplace, Codespaces, Copilot, Packages, Discussions, Projects, Advanced Security (Spec §2 – out of scope).
- Git transport / local Git client behaviour.
- Profile update (FR-PROF-02), repository settings update (FR-REP-03), forks (FR-REP-05), file create/update/delete (FR-CONT-02/03), branches create/delete (FR-BR-02/04), issues, pull requests, notifications – **in Spec scope but deferred** to bonus work to keep the core stable.
- UI username/password login automation (MFA/CAPTCHA make it unreliable – see Risks).
- Any destructive account-level UI operation (brief Part 3).
- Performance, load and accessibility testing (NFR-PERF/A11Y – not measured).

## 4. Preconditions
1. A GitHub account (organization email) that can log in.
2. A dedicated repository `aiqe-github-capstone-v2` under that account, with README and description.
3. A fine-grained PAT stored only in local `.env` and in GitHub Actions secrets.
4. Node.js, npm, Git and Playwright browsers installed.
5. Network access to github.com and api.github.com.

## 5. Facts, Assumptions and Questions

### 5.1 Facts (from source documents)
- F1. Public resources may be read without authentication (BR-02).
- F2. Private resources must not be disclosed; API may return 404 to conceal existence (BR-09, API-STAT-01).
- F3. Clients should send `Accept: application/vnd.github+json` and `X-GitHub-Api-Version` (API-COM-01/02).
- F4. Repository name is mandatory and unique per owner (FR-REP-01).
- F5. 401 = missing/invalid authentication; 404 = missing or concealed resource (API-STAT-01).
- F6. Error responses may include `message` and `documentation_url` (API-ERR-01).
- F7. Only resources under the participant's own account may be created; cleanup must delete only test-created resources (brief Part 5).

### 5.2 Assumptions (to validate)
- A1. Public repository `microsoft/playwright` and public user `octocat` remain available and stable enough for UI tests.
- A2. GitHub UI labels/structure can change (Spec §4); tests use user-facing locators to reduce fragility, but may need maintenance.
- A3. Create/delete scenarios run only when `ALLOW_REPO_CREATION=true` **and** the PAT has Administration: write; otherwise they are skipped and the alternative integrated scenario (INT-02) is used.
- A4. The Capstone repository is **private** (Quick Start Step 3); therefore UI validation of it needs an authenticated session (storage state).
- A5. API version `2022-11-28` is supported for the duration of the project.
- A6. Test-created repositories use the prefix `aiqe-capstone-` and no real repository uses that prefix.

### 5.3 Questions (open)
- Q1. Is creating and deleting a temporary repository acceptable under the organization's policy? (Default: gated behind `ALLOW_REPO_CREATION=true`.)
- Q2. Is a manually produced Playwright storage state an approved authentication method for the authenticated UI scenario?
- Q3. Should the repository created in the integrated scenario be public (visible in UI without login) or private (needs storage state)? Default chosen: public, deleted at end of test.
- Q4. Which branch should trigger CI on push? Default chosen: `main`.

### 5.4 Ambiguities
- AM1. Brief Part 8 names variables `GITHUB_USER_ID` / `GITHUB_TEST_REPO`; Quick Start Step 7 uses `GITHUB_USERNAME` / `GITHUB_TEST_REPOSITORY`. **Decision:** follow the Quick Start names (they match the values actually used).
- AM2. "Validate repository visibility" (UI Scenario 4) does not state whether the Capstone repo must be private or public; Quick Start Step 3 says Private.
- AM3. "Repository Count is Valid" (API Scenario 3) has no defined rule. **Interpretation:** count ≥ 1 and equals the number of items returned across all pages.
- AM4. "Authenticate using the approved approach" (UI Scenario 3) – the approved approach is not named; storage state is permitted but not mandated.
- AM5. "Run on Push to Selected Branch" (Part 12) – the branch is not specified.

### 5.5 Recommendations
- RC1. Keep the default PAT **read-only** (Metadata: read) scoped to the Capstone repository; enable write permissions only for the duration of create/delete testing (see §8).
- RC2. Keep destructive scenarios opt-in (`ALLOW_REPO_CREATION`) and guarded by prefix + owner + captured-name checks.
- RC3. Disable Playwright traces for API tests and review all reports/traces before sharing (token and cookie exposure).
- RC4. Use INT-02 (API ↔ UI comparison of a public repo) as the always-on correlation example; INT-01 adds the create → validate → delete correlation when enabled.
- RC5. Prefer user-facing locators and avoid asserting exact marketing/empty-state wording that GitHub may change.
- RC6. Confirm open questions Q1–Q4 with the trainer before implementing write scenarios.

## 6. Dependencies
- GitHub service availability and status (NFR-AVAIL-01).
- GitHub REST API rate limits (60/h unauthenticated, 5,000/h authenticated).
- Validity and permissions of the PAT; token expiry.
- GitHub Actions runners and secrets configuration.
- Third-party public data (`microsoft/playwright`, `octocat`).

## 7. Risks
| ID | Risk | Impact | Likelihood | Mitigation |
|---|---|---|---|---|
| R1 | MFA/CAPTCHA blocks scripted UI login | Auth UI tests fail | High | Use storage state from manual login; never commit it; skip if absent |
| R2 | Token leaked via commit, log, report or trace | Security breach | Medium | `.env` git-ignored, GitHub secrets, no token logging, review artifacts |
| R3 | Cleanup deletes a real repository | Data loss | Low | Delete only names with test prefix and created in same test; verify owner before delete |
| R4 | GitHub UI changes break locators | Flaky tests | Medium | User-facing locators, centralized in page objects |
| R5 | Rate limiting / secondary limits | Intermittent 403/429 | Low–Med | Authenticated API calls, limited parallelism, retries in CI only |
| R6 | Public test data changes (repo renamed/archived) | False failures | Low | Data in JSON, easy to change |
| R7 | Bot detection on CI runners for UI pages | CI-only failures | Medium | Retries, traces on failure; API tests independent of UI |
| R8 | Repo creation propagation delay before UI shows it | Integrated test flakiness | Medium | Poll API for availability before UI navigation; Playwright auto-wait |
| R9 | AI-generated code/assertions incorrect | Wrong tests | Medium | Generate → Review → Validate → Use; AI log |

## 8. Authentication Requirements
- API: fine-grained PAT in `Authorization: Bearer <token>` header (API-AUTH-01), read from `GITHUB_TOKEN` env var only.
- UI (authenticated scenario only): Playwright storage state file created once by manual login, stored under `playwright/.auth/` (git-ignored). Public UI scenarios need no authentication.
- Negative auth: an intentionally invalid token is generated at runtime (not a real secret).
- **PAT least privilege:**
  - *Default (read-only) token:* fine-grained, **Only select repositories → `aiqe-github-capstone-v2`**, permission **Metadata: read** only (sufficient for `GET /user`, `GET /repos/{owner}/{repo}`, `GET /user/repos`). Expiry ≤ 30 days.
  - *Optional create/delete:* `POST /user/repos` and `DELETE /repos/...` require **Administration: write** with **All repositories** access – such a token can delete *any* of the participant's repositories. Use it only when `ALLOW_REPO_CREATION=true`, with the shortest practical expiry (e.g. 7 days), and revoke it afterwards (either as a second token or by temporarily widening the default one).
  - Contents permission is **not** required by any core scenario and is not granted.
- **Traces:** API test traces are disabled because they record the `Authorization` header; UI traces for the authenticated scenario may contain session cookies and must not be shared.

## 9. Test Data Requirements
| Data | Source | Secret? |
|---|---|---|
| Public repo owner/name, search keyword | `testdata/uiData.json` | No |
| Public user profile | `testdata/uiData.json` | No |
| Capstone repo name, expected branch, description | `.env` (name) + `testdata/apiData.json` | No |
| Non-existing repo/owner names | `testdata/negativeApiData.json` | No |
| Unique test repo name `aiqe-capstone-<timestamp>` | Generated by `DataUtil` | No |
| Username, token | `.env` / GitHub secrets | Token: **Yes** |

## 10. Cleanup Requirements
- Every repository created by a test is deleted in the same test's `finally`/`afterEach` block.
- Before deletion: name starts with `aiqe-capstone-`, owner equals `GITHUB_USERNAME`, and name matches the one captured at creation.
- Cleanup result (status code) is logged; failure to clean up is reported, never silently ignored.
- If deletion permission is not granted, creation tests are skipped and manual cleanup is documented.

## 11. Testable Acceptance Criteria
| ID | Criterion | Ref |
|---|---|---|
| AC-01 | Searching a known public repo shows it in results and opening it lands on `/{owner}/{repo}` with name, owner, README and Code/Issues/Pull requests tabs visible | FR-SRCH-01, FR-REP-02 |
| AC-02 | Opening a public profile shows the username, URL `/{user}` and a Repositories tab | FR-PROF-01 |
| AC-03 | Searching a random non-existent term shows an empty-results state; an invalid repo URL shows GitHub's 404 page | FR-SRCH-01, §18 |
| AC-04 | `GET /user` with valid token returns 200, JSON, and `login` equal to configured username | API-AUTH-01 |
| AC-05 | `GET /repos/{owner}/{repo}` returns 200 with matching `name`, `owner.login`, `full_name`, `private`, `default_branch`, `html_url` | FR-REP-02 |
| AC-06 | `GET /user/repos` returns an array that contains the Capstone repo | FR-REP-02, API-PAGE-01 |
| AC-07 | `POST /user/repos` with unique name returns 201 with matching name/owner; `DELETE` returns 204 and subsequent GET returns 404 | FR-REP-01, FR-REP-04 |
| AC-08 | Non-existing repo returns 404 with `message`; invalid/absent token on `/user` returns 401; no resource is created | API-STAT-01, API-ERR-01 |
| AC-09 | Repo created via API is visible in the UI with the same name, owner and visibility | BR-07 |
| AC-10 | Missing mandatory env var produces a clear error that does not contain any secret value | NFR-SEC-03 |

## 12. Automation Opportunities
**UI:** public repo search; public profile validation; repository tabs/README/file listing; negative search & 404 page; authenticated dashboard + private Capstone repo (storage state).
**API:** authenticated user; repository details; list repositories; create + delete repository; negative (404, 401); response headers (content type, rate-limit, API version).
**Integrated UI + API:** create repo via API → validate in UI → delete via API (primary); get public repo via API → compare with UI (alternative, no write permission required).
