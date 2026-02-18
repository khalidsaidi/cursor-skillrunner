# ROADMAP — khalidsaidi/cursor-skillrunner

**Purpose:** Cursor extension to browse, install, and run skills. Uses `skill` CLI from `@khalidsaidi/skillrunner` as backend.

**Non-negotiables:**
- Depends on npm package `@khalidsaidi/skillrunner` (bin: skill). Must be installed globally or in PATH.
- `.ai/` for agent artifacts. Gitignore `.ai/logs/` + `.ai/sandboxes/`.
- All commands call `skill ... --json` for data; `skill run` in terminal.

---

## M0 — Extension Bootstrap + Conventions
- VS Code extension scaffold, TS, `.ai/` policy, CI

## M1 — Core Commands
- Search, Install, Run, Plan, Open Dashboard, Cursor Install
- checkCli() before each command; show install message if missing

## M2 — UX Polish ✅
- QuickPick with icons ($(extensions), $(search)), descriptions
- Error handling, progress feedback (install, plan, cursorInstall)

## M3 — Sidebar / Tree Views ✅
- Installed skills list (tree, click to run)
- Recent runs list (tree, click to run)

## M4 — Release + Distribution
- VSIX package, GitHub release, optional Open VSX
