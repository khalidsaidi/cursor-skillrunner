import * as vscode from 'vscode';
import { runSkill, parseJson, checkCli } from './skillCli';
import type { SkillItem } from './types';
import { SkillsTreeDataProvider } from './views/skillsTree';
import { RecentRunsTreeDataProvider, addRecentRun } from './views/recentRunsTree';

function toQuickPickItems(skills: SkillItem[]): vscode.QuickPickItem[] {
  return skills.map((s) => ({
    label: `$(extensions) ${s.name}`,
    description: s.description ?? s.version ?? '',
    detail: s.version ? `v${s.version}` : undefined,
  }));
}

function showCliError(): void {
  vscode.window.showErrorMessage('Skill CLI not found. Install: npm i -g @khalidsaidi/skillrunner');
}

export function activate(context: vscode.ExtensionContext) {
  const skillsProvider = new SkillsTreeDataProvider();
  const recentProvider = new RecentRunsTreeDataProvider(context);

  const skillsTree = vscode.window.createTreeView('skillrunner.installedSkillsView', {
    treeDataProvider: skillsProvider,
    showCollapseAll: false,
  });

  const recentTree = vscode.window.createTreeView('skillrunner.recentRunsView', {
    treeDataProvider: recentProvider,
    showCollapseAll: false,
  });

  context.subscriptions.push(skillsTree, recentTree);

  const refreshViews = (): void => {
    skillsProvider.refresh();
    recentProvider.refresh();
  };

  context.subscriptions.push(
    vscode.commands.registerCommand('skillrunner.search', async () => {
      if (!(await checkCli())) {
        showCliError();
        return;
      }
      const q = await vscode.window.showInputBox({ prompt: 'Search skills' });
      if (!q) return;
      try {
        const { stdout } = await vscode.window.withProgress(
          { location: vscode.ProgressLocation.Notification, title: `Searching for "${q}"...` },
          async () => runSkill('search', q)
        );
        const data = parseJson<{ skills: { name: string; description?: string }[] }>(stdout);
        const items = (data.skills || []).map((s) => ({
          label: `$(search) ${s.name}`,
          description: s.description ?? '',
        }));
        if (items.length === 0) {
          vscode.window.showInformationMessage('No skills found');
          return;
        }
        const picked = await vscode.window.showQuickPick(items);
        if (picked) {
          const name = String(picked.label).replace(/^\$\(search\)\s+/, '');
          vscode.commands.executeCommand('skillrunner.install', name);
        }
      } catch (e) {
        vscode.window.showErrorMessage(`Search failed: ${e}`);
      }
    }),

    vscode.commands.registerCommand('skillrunner.install', async (name?: string) => {
      if (!(await checkCli())) {
        showCliError();
        return;
      }
      const skillName = name || (await vscode.window.showInputBox({ prompt: 'Skill name' }));
      if (!skillName) return;
      try {
        await vscode.window.withProgress(
          { location: vscode.ProgressLocation.Notification, title: `Installing ${skillName}...` },
          async () => {
            const { stdout } = await runSkill('install', skillName);
            const data = parseJson<{ success?: boolean; error?: string }>(stdout);
            if (data.success === false) {
              vscode.window.showErrorMessage(data.error ?? `Install failed for ${skillName}`);
              return;
            }
            vscode.window.showInformationMessage(`Installed: ${skillName}`);
          }
        );
        refreshViews();
      } catch (e) {
        vscode.window.showErrorMessage(`Install failed: ${e}`);
      }
    }),

    vscode.commands.registerCommand('skillrunner.run', async (skillName?: string) => {
      if (!(await checkCli())) {
        showCliError();
        return;
      }
      let runName = skillName;
      if (!runName) {
        try {
          const { stdout } = await runSkill('list');
          const data = parseJson<{ skills: SkillItem[] }>(stdout);
          const items = toQuickPickItems(data.skills || []);
          if (items.length === 0) {
            vscode.window.showInformationMessage('No skills installed');
            return;
          }
          const picked = await vscode.window.showQuickPick(items);
          if (!picked) return;
          runName = String(picked.label).replace(/^\$\(extensions\)\s+/, '');
        } catch (e) {
          vscode.window.showErrorMessage(`Failed to list skills: ${e}`);
          return;
        }
      }
      addRecentRun(context, runName);
      recentProvider.refresh();
      const term = vscode.window.createTerminal({ name: `skill run ${runName}` });
      term.show();
      term.sendText(`skill run ${runName}`);
    }),

    vscode.commands.registerCommand('skillrunner.runFromTree', (item: { skillName: string }) => {
      vscode.commands.executeCommand('skillrunner.run', item.skillName);
    }),

    vscode.commands.registerCommand('skillrunner.plan', async (skillName?: string) => {
      if (!(await checkCli())) {
        showCliError();
        return;
      }
      let planName = skillName;
      if (!planName) {
        try {
          const { stdout } = await runSkill('list');
          const data = parseJson<{ skills: SkillItem[] }>(stdout);
          const items = toQuickPickItems(data.skills || []);
          if (items.length === 0) {
            vscode.window.showInformationMessage('No skills installed');
            return;
          }
          const picked = await vscode.window.showQuickPick(items);
          if (!picked) return;
          planName = String(picked.label).replace(/^\$\(extensions\)\s+/, '');
        } catch (e) {
          vscode.window.showErrorMessage(`Plan failed: ${e}`);
          return;
        }
      }
      try {
        const { stdout: out } = await vscode.window.withProgress(
          { location: vscode.ProgressLocation.Notification, title: `Loading plan for ${planName}...` },
          async () => runSkill('plan', planName)
        );
        const doc = await vscode.workspace.openTextDocument({
          content: out,
          language: 'json',
        });
        vscode.window.showTextDocument(doc);
      } catch (e) {
        vscode.window.showErrorMessage(`Plan failed: ${e}`);
      }
    }),

    vscode.commands.registerCommand('skillrunner.planFromTree', (item: { skillName: string }) => {
      vscode.commands.executeCommand('skillrunner.plan', item.skillName);
    }),

    vscode.commands.registerCommand('skillrunner.openDashboard', async () => {
      if (!(await checkCli())) {
        showCliError();
        return;
      }
      const term = vscode.window.createTerminal({ name: 'Skill Dashboard' });
      term.show();
      term.sendText('skill open');
    }),

    vscode.commands.registerCommand('skillrunner.cursorInstall', async () => {
      if (!(await checkCli())) {
        showCliError();
        return;
      }
      try {
        const { stdout } = await runSkill('list');
        const data = parseJson<{ skills: SkillItem[] }>(stdout);
        const items = toQuickPickItems(data.skills || []);
        if (items.length === 0) {
          vscode.window.showInformationMessage('No skills installed');
          return;
        }
        const picked = await vscode.window.showQuickPick(items);
        if (!picked) return;
        const cursorName = String(picked.label).replace(/^\$\(extensions\)\s+/, '');
        const scope = await vscode.window.showQuickPick(['project', 'global'], {
          placeHolder: 'Scope',
        });
        if (!scope) return;
        await vscode.window.withProgress(
          { location: vscode.ProgressLocation.Notification, title: `Installing ${cursorName} to Cursor (${scope})...` },
          async () => runSkill('cursor', 'install', cursorName, '--scope', scope)
        );
        vscode.window.showInformationMessage(`Installed to Cursor (${scope}): ${cursorName}`);
        refreshViews();
      } catch (e) {
        vscode.window.showErrorMessage(`Cursor install failed: ${e}`);
      }
    }),

    vscode.commands.registerCommand('skillrunner.refreshSkills', () => {
      skillsProvider.refresh();
      recentProvider.refresh();
    })
  );
}

export function deactivate(): void {
  // Extension cleanup if needed
}
