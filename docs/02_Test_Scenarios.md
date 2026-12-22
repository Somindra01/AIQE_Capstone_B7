# Test Scenarios – GitHub UI + API Capstone

Legend – **Type:** P = Positive, N = Negative, B = Boundary. **Auto:** ✅ automated in core, 🔶 bonus/conditional, ⬜ documented only.

## 1. UI Scenarios
| ID | Scenario | Type | Steps (summary) | Expected Result | AC | Auto |
|---|---|---|---|---|---|---|
| UI-01 | Public repository search | P | Open GitHub → search `owner/repo` keyword → open matching result | Repo page URL `/{owner}/{repo}`; name & owner shown; Code/Issues/PR tabs and README visible | AC-01 | ✅ |
| UI-02 | Public user profile validation | P | Open `/{user}` | Username visible; URL correct; Repositories tab visible; followers section visible | AC-02 | ✅ |
| UI-03 | Repository tabs & file listing | P | Open public repo directly | Code, Issues, Pull requests, Actions tabs; file listing contains `README.md`; default branch shown | AC-01 | ✅ |
| UI-04 | Negative – search with random input | N | Search for random unique string | "Your search did not match any repositories" / 0 results; no repository card shown | AC-03 | ✅ |
| UI-05 | Negative – invalid repository URL | N | Open `/{owner}/{non-existing-repo}` | GitHub 404 page shown; no repo header/tabs shown | AC-03 | ✅ |
| UI-06 | Authenticated navigation to private Capstone repo | P | Load storage state → open dashboard → open Capstone repo | Signed-in avatar/menu visible; repo name, owner, "Private" label, README, default branch | FR-AUTH-01, FR-NAV-01 | ✅ (skips if no storage state) |
| UI-07 | Private repo without session | N / Security | Open private Capstone repo URL anonymously | 404 page (existence concealed) | BR-09 | ✅ |
| UI-08 | Boundary – search with very long / special-character input | B | Search 256-char string or `!@#$%` | Page handles gracefully: no error page, empty state | — | ⬜ |

## 2. API Scenarios
| ID | Scenario | Type | Request | Expected Result | AC | Auto |
|---|---|---|---|---|---|---|
| API-01 | Get authenticated user | P | `GET /user` | 200; JSON content type; `login` = configured user; `id` is number; required fields present | AC-04 | ✅ |
| API-02 | Get Capstone repository details | P | `GET /repos/{owner}/{repo}` | 200; `name`, `owner.login`, `full_name`, `private`, `default_branch`, `html_url` match | AC-05 | ✅ |
| API-03 | List authenticated user repositories | P | `GET /user/repos?per_page=100` | 200; array; length ≥ 1; contains Capstone repo; each item has required fields | AC-06 | ✅ |
| API-04 | Create test repository (+ cleanup) | P | `POST /user/repos` `aiqe-capstone-<ts>` → `DELETE` | 201 with name/owner/visibility/url/default branch; delete 204; then GET 404 | AC-07 | 🔶 (needs `ALLOW_REPO_CREATION=true`) |
| API-05 | Negative – non-existing repository | N | `GET /repos/{owner}/{random}` | 404; body has `message: "Not Found"` and `documentation_url` | AC-08 | ✅ |
| API-06 | Negative – invalid token | N / Security | `GET /user` with fake token | 401; `message` "Bad credentials"; no user data | AC-08 | ✅ |
| API-07 | Negative – unauthenticated protected endpoint | N / Security | `GET /user` with no token | 401; `message` "Requires authentication" | AC-08 | ✅ |
| API-08 | Negative – duplicate repository name | N | `POST /user/repos` with existing Capstone name | 422; validation error; no new repo created | §18 | 🔶 |
| API-09 | Response headers / rate limit | P | Any authenticated GET | `x-ratelimit-limit`, `x-ratelimit-remaining` present; remaining ≤ limit | API-RATE-01 | 🔶 |
| API-10 | Boundary – pagination `per_page=1` | B | `GET /user/repos?per_page=1` | Array length = 1; `Link` header present if more repos exist | API-PAGE-01 | ⬜ |

## 3. Integrated UI + API Scenarios
| ID | Scenario | Flow | Expected Result | Auto |
|---|---|---|---|---|
| INT-01 | Create via API, validate in UI, delete via API | API create public `aiqe-capstone-<ts>` → capture name & `html_url` (**correlation**) → UI open URL → validate name, owner, "Public" → API delete → API GET 404 | UI matches API; repo removed | 🔶 (needs `ALLOW_REPO_CREATION=true`) |
| INT-02 | API vs UI consistency for a public repo (alternative) | API GET `/repos/{owner}/{repo}` → UI open `html_url` → compare name, owner, URL, default branch | Same values in both channels (BR-07) | ✅ |

## 4. Authentication Scenarios
| ID | Scenario | Expected | Covered by |
|---|---|---|---|
| AUTH-01 | Valid PAT accesses protected endpoint | 200 | API-01 |
| AUTH-02 | Invalid PAT rejected | 401 | API-06 |
| AUTH-03 | No credentials rejected | 401 | API-07 |
| AUTH-04 | Valid storage state gives signed-in UI | Signed-in UI | UI-06 |
| AUTH-05 | Private resource not disclosed anonymously | 404 | UI-07 |

## 5. Configuration / Security Scenarios
| ID | Scenario | Expected | Auto |
|---|---|---|---|
| CFG-01 | Mandatory env var missing | Clear error naming the variable; no secret value printed | ⬜ (verified manually) |
| CFG-02 | Token not present in logs/reports | API logs show method, URL, status only | ✅ by design (ApiUtil logs) – manual report review |
| CFG-03 | `.env` not tracked by Git | `git check-ignore .env` succeeds | ⬜ manual |
| CFG-04 | CI uses GitHub secrets | Workflow references `secrets.*` only | ⬜ review |

## 6. Cleanup Scenarios
| ID | Scenario | Expected |
|---|---|---|
| CLN-01 | Delete only test-created repo | Deletion guarded by prefix `aiqe-capstone-`, owner check and name captured at creation |
| CLN-02 | Cleanup runs even if assertions fail | Deletion in `finally` / `afterEach` |
| CLN-03 | Cleanup verified | GET after DELETE returns 404; result logged |

## 7. CI Execution Scenarios
| ID | Scenario | Expected |
|---|---|---|
| CI-01 | Manual trigger (`workflow_dispatch`) | Workflow runs all tests |
| CI-02 | Push to `main` | Workflow runs automatically |
| CI-03 | Pull request to `main` | Workflow runs automatically |
| CI-04 | Report upload | `playwright-report` artifact available even when tests fail |
| CI-05 | Secrets masked | Token never appears in logs |

## 8. Minimum Coverage Check (brief Part 2 & 17)
| Requirement | Met by |
|---|---|
| ≥5 UI scenarios identified | UI-01…UI-08 |
| ≥5 API scenarios identified | API-01…API-10 |
| ≥2 negative scenarios | UI-04, UI-05, API-05, API-06, API-07 |
| 1 correlation example | INT-01 (name/URL from create response reused in UI and delete) |
| 1 integrated scenario | INT-01 / INT-02 |
| 1 configuration/security scenario | CFG-01…04, API-06/07 |
| 1 cleanup scenario | CLN-01…03 |
| ≥3 automated UI | UI-01…UI-07 |
| ≥3 automated API | API-01, API-02, API-03, API-05, API-06, API-07 |
