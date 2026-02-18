import * as vscode from 'vscode';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

async function runSkill(...args: string[]): Promise<{ stdout: string; stderr: string }> {
  const cmd = ['skill', ...args, '--json'].join(' ');
  const { stdout, stderr } = await execAsync(cmd);
  return { stdout, stderr };
}

function parseJson<T>(s: string): T {
  try {
    return JSON.parse(s) as T;
  } catch {
    return {} as T;
  }
}

export function activate(context: vscode.ExtensionContext) {
  const checkCli = async () => {
    try {
      await execAsync('skill doctor --json');
      return true;
    } catch {
      return false;
    }
  };

  context.subscriptions.push(
    vscode.commands.registerCommand('skillrunner.search', async () => {
      const ok = await checkCli();
      if (!ok) {
        vscode.window.showErrorMessage('Skill CLI not found. Install: npm i -g @khalidsaidi/skillrunner');
        return;
      }
      const q = await vscode.window.showInputBox({ prompt: 'Search skills' });
      if (!q) return;
      const { stdout } = await runSkill('search', q);
      const data = parseJson<{ skills: { name: string; description: string }[] }>(stdout);
      const items = (data.skills || []).map((s) => ({ label: s.name, description: s.description }));
      const picked = await vscode.window.showQuickPick(items);
      if (picked) vscode.commands.executeCommand('skillrunner.install', picked.label);
    }),

    vscode.commands.registerCommand('skillrunner.install', async (name?: string) => {
      const ok = await checkCli();
      if (!ok) {
        vscode.window.showErrorMessage('Skill CLI not found. Install: npm i -g @khalidsaidi/skillrunner');
        return;
      }
      const skillName = name || (await vscode.window.showInputBox({ prompt: 'Skill name' }));
      if (!skillName) return;
      try {
        await runSkill('install', skillName);
        vscode.window.showInformationMessage(`Installed: ${skillName}`);
      } catch (e) {
        vscode.window.showErrorMessage(`Install failed: ${e}`);
      }
    }),

    vscode.commands.registerCommand('skillrunner.run', async () => {
      const ok = await checkCli();
      if (!ok) {
        vscode.window.showErrorMessage('Skill CLI not found. Install: npm i -g @khalidsaidi/skillrunner');
        return;
      }
      const { stdout } = await runSkill('list');
      const data = parseJson<{ skills: { name: string }[] }>(stdout);
      const items = (data.skills || []).map((s) => s.name);
      const picked = await vscode.window.showQuickPick(items);
      if (!picked) return;
      const term = vscode.window.createTerminal({ name: `skill run ${picked}` });
      term.show();
      term.sendText(`skill run ${picked}`);
    }),

    vscode.commands.registerCommand('skillrunner.plan', async () => {
      const ok = await checkCli();
      if (!ok) {
        vscode.window.showErrorMessage('Skill CLI not found. Install: npm i -g @khalidsaidi/skillrunner');
        return;
      }
      const { stdout } = await runSkill('list');
      const data = parseJson<{ skills: { name: string }[] }>(stdout);
      const items = (data.skills || []).map((s) => s.name);
      const picked = await vscode.window.showQuickPick(items);
      if (!picked) return;
      const { stdout: out } = await runSkill('plan', picked);
      const doc = await vscode.workspace.openTextDocument({
        content: out,
        language: 'json',
      });
      vscode.window.showTextDocument(doc);
    }),

    vscode.commands.registerCommand('skillrunner.openDashboard', async () => {
      const ok = await checkCli();
      if (!ok) {
        vscode.window.showErrorMessage('Skill CLI not found. Install: npm i -g @khalidsaidi/skillrunner');
        return;
      }
      const term = vscode.window.createTerminal({ name: 'Skill Dashboard' });
      term.show();
      term.sendText('skill open');
    }),

    vscode.commands.registerCommand('skillrunner.cursorInstall', async () => {
      const ok = await checkCli();
      if (!ok) {
        vscode.window.showErrorMessage('Skill CLI not found. Install: npm i -g @khalidsaidi/skillrunner');
        return;
      }
      const { stdout } = await runSkill('list');
      const data = parseJson<{ skills: { name: string }[] }>(stdout);
      const items = (data.skills || []).map((s) => s.name);
      const picked = await vscode.window.showQuickPick(items);
      if (!picked) return;
      const scope = await vscode.window.showQuickPick(['project', 'global'], {
        placeHolder: 'Scope',
      });
      if (!scope) return;
      try {
        await runSkill('cursor', 'install', picked, '--scope', scope);
        vscode.window.showInformationMessage(`Installed to Cursor (${scope}): ${picked}`);
      } catch (e) {
        vscode.window.showErrorMessage(`Cursor install failed: ${e}`);
      }
    })
  );
}

export function deactivate() {}
