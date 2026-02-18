# Cursor SkillRunner extension — Agent context

Single reference for AI agents working on this repo.

---

## Overview

VS Code / Cursor extension that uses the skill CLI (from npm package `@khalidsaidi/skillrunner`, bin: `skill`) as the backend. The extension only invokes `skill ... --json` and `skill run` in the terminal. The CLI must be installed: `npm i -g @khalidsaidi/skillrunner` (or in PATH).

---

## Dependency

**Requires skill CLI.** If `skill doctor --json` fails, show:  
"Skill CLI not found. Install: npm i -g @khalidsaidi/skillrunner"

---

## Commands (package.json contributes)

| Command ID | Title |
|------------|-------|
| `skillrunner.search` | SkillRunner: Search Skills |
| `skillrunner.install` | SkillRunner: Install Skill |
| `skillrunner.run` | SkillRunner: Run Skill |
| `skillrunner.plan` | SkillRunner: Plan Skill |
| `skillrunner.openDashboard` | SkillRunner: Open Dashboard |
| `skillrunner.cursorInstall` | SkillRunner: Cursor Install Skill |

---

## Implementation

- **src/skillCli.ts** — `runSkill(...args)`, `parseJson<T>(s)`, `checkCli()`
- **src/types.ts** — `SkillItem` type
- **src/extension.ts** — commands, tree views, `toQuickPickItems()`
- **src/views/skillsTree.ts** — `SkillsTreeDataProvider` (installed skills)
- **src/views/recentRunsTree.ts** — `RecentRunsTreeDataProvider`, `addRecentRun()`, `getRecentRuns()`

---

## Command flows

| Command | Flow |
|---------|-----|
| **search** | InputBox for query → `skill search <q>` → QuickPick(skills) → `executeCommand skillrunner.install <picked.label>` |
| **install** | optional name; if none, InputBox → `skill install <name>` → `showInformationMessage` |
| **run** | `skill list` → QuickPick → `createTerminal` → `sendText` `skill run <picked>` |
| **plan** | `skill list` → QuickPick → `skill plan <picked>` → `openTextDocument` with JSON content |
| **openDashboard** | `createTerminal` → `sendText` `skill open` |
| **cursorInstall** | `skill list` → QuickPick → QuickPick scope (project\|global) → `skill cursor install <name> --scope <scope>` |

---

## JSON shapes (from skill --json)

| Command | Shape |
|---------|-------|
| list | `{ skills: [{ name, version?, description? }] }` |
| search | `{ query, skills: [{ name, description, ... }] }` |
| install | `{ success, path? }` or `{ success: false, error }` |
| doctor | `{ node, pnpm, git, registry, paths }` |
| plan | `{ skill, plan: { steps, requires, risk } }` |
| run | `{ success, runId, exitCode, stdout?, stderr? }` |

---

## Build

- `pnpm install` (or `npm install`)
- `pnpm run compile` — `tsc` compiles to `dist/`
- `pnpm run package` — `vsce package` produces VSIX
- **main:** `./dist/extension.js`
- **activationEvents:** `onCommand`

---

## Extension structure

- **package.json:** name `cursor-skillrunner`, displayName `SkillRunner`, publisher `khalidsaidi`
- **engines.vscode:** `^1.85.0`
- **.ai/** — agent artifacts; `.ai/logs/`, `.ai/sandboxes/` gitignored

---

## Sidebar (M3)

- **Installed Skills** — TreeView, click to run, context menu "View Plan"
- **Recent Runs** — TreeView, last 10 runs (globalState), click to run again
- **Refresh** — view title command refreshes both trees

## Quick summary (for agents)

| Aspect | Details |
|--------|---------|
| Backend | `skill` CLI from `@khalidsaidi/skillrunner` |
| CLI check | `skill doctor --json`; if fails → show install message |
| Commands | search, install, run, plan, openDashboard, cursorInstall, runFromTree, planFromTree, refreshSkills |

---

## Gaps and bugs

See [GAPS.md](./GAPS.md) for verification results and known issues.
