# Responsible AI Checklist (brief Part 16)

Status: ✅ verified · ☐ to confirm by the participant before submission

| # | Check | Status | Evidence |
|---|---|---|---|
| 1 | No token was shared with AI | ☐ | Token typed only into local `.env`; API tests were verified with the GitHub CLI token passed in memory, never printed. Confirm you never pasted your PAT into any chat. |
| 2 | No token was committed | ✅ | `.env`, `.env.*`, `playwright/.auth/` in `.gitignore`; `git check-ignore .env` passes; `.env.example` has placeholders only |
| 3 | AI-generated code was reviewed | ✅ | Independent review by a second model (AI log #4); participant walkthrough of fixtures, services, utils (AI log #6) |
| 4 | AI-generated assertions were validated | ✅ | Every test executed against live GitHub; locators taken from live accessibility tree, not guessed |
| 5 | AI did not invent unsupported requirements | ✅ | Facts traced to Spec IDs; external facts (rate limits, API version) labelled as assumptions; review flagged uncited items |
| 6 | Assumptions were documented | ✅ | `01_Requirement_Review.md` §5.2–5.4 |
| 7 | Suggested permissions were minimized | ✅ | Default PAT: Metadata read on one repo; write permission only for opt-in create/delete; workflow `permissions: contents: read` |
| 8 | Sensitive data removed from logs and reports | ✅ | API log prints method/path/status only; traces off for API project, INT-01, UI-06; storage state never traced/screenshotted. ☐ Review the HTML report before sharing |
| 9 | Destructive actions were controlled | ✅ | `ALLOW_REPO_CREATION` opt-in; delete guarded by prefix + owner; delete in `finally`; GET 404 confirmation |
| 10 | Final responsibility remained with the participant | ☐ | Participant decisions recorded in AI log (URL defaults, must-fix-only, separate repo) – complete "Participant notes" |
| 11 | Generate → Review → Validate → Use was followed | ✅ | AI log rows show generation, review, live execution and decisions |

**Security issue caught by review:** the first generated `playwright.config.ts` kept traces for API tests, which would have stored `Authorization: Bearer <token>` inside `trace.zip` in the uploaded report. Fixed before any token was configured.
