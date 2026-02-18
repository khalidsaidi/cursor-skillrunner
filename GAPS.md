# Gaps and Bugs — Cursor SkillRunner

Verification against the spec in AGENTS.md (as of 2025-02-17).

---

## Resolved (2025-02-17)

- **Install success check** — Parses `{ success, error }` from CLI; shows error when `success === false`
- **try/catch for runSkill** — search, plan, run, cursorInstall wrap `runSkill` in try/catch with user-facing messages
- **Empty skills list** — Shows "No skills found" (search) or "No skills installed" (run, plan, cursorInstall)

## M2 UX Polish (2025-02-17)

- **QuickPick icons** — `$(search)` for search results, `$(extensions)` for installed skills
- **QuickPick descriptions** — description/version from list; search shows description
- **Progress feedback** — withProgress for search, install, plan, cursorInstall

## M3 Sidebar (2025-02-17)

- **Installed Skills** — TreeView, click to run, context menu "View Plan"
- **Recent Runs** — TreeView, last 10 runs, click to run again

---

## Verification summary

| Spec item | Status |
|-----------|--------|
| package.json: name, displayName, publisher, engines | ✅ Match |
| All 6 commands registered | ✅ Match |
| runSkill, parseJson, checkCli implementation | ✅ Match |
| Each command calls checkCli() first | ✅ Match |
| search flow (InputBox → skill search → QuickPick → install) | ✅ Match |
| install flow (optional name, InputBox fallback) | ✅ Match |
| run flow (skill list → QuickPick → terminal skill run) | ✅ Match |
| plan flow (skill list → QuickPick → skill plan → open doc) | ✅ Match |
| openDashboard flow (terminal skill open) | ✅ Match |
| cursorInstall flow (list → QuickPick → scope → skill cursor install) | ✅ Match |
| .gitignore includes .ai/logs/, .ai/sandboxes/ | ✅ Match |

---

## Remaining gaps (minor)

### plan: displays raw stdout

**Note:** `skill plan <name>` output is passed as-is to `openTextDocument`. If the CLI returns non-JSON, that raw text is shown. Usually `skill plan --json` returns valid JSON. No change needed unless we want to format/validate.
