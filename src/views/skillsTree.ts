import * as vscode from 'vscode';
import { runSkill, parseJson } from '../skillCli';
import type { SkillItem } from '../types';

export class SkillsTreeDataProvider implements vscode.TreeDataProvider<SkillTreeItem> {
  private _onDidChangeTreeData = new vscode.EventEmitter<SkillTreeItem | undefined | null | void>();
  readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

  refresh(): void {
    this._onDidChangeTreeData.fire();
  }

  getTreeItem(element: SkillTreeItem): vscode.TreeItem {
    return element;
  }

  async getChildren(_element?: SkillTreeItem): Promise<SkillTreeItem[]> {
    try {
      const { stdout } = await runSkill('list');
      const data = parseJson<{ skills: SkillItem[] }>(stdout);
      const skills = data.skills || [];
      return skills.map((s) => new SkillTreeItem(s.name, s.description ?? s.version ?? ''));
    } catch {
      return [];
    }
  }
}

class SkillTreeItem extends vscode.TreeItem {
  constructor(
    public readonly skillName: string,
    description: string
  ) {
    super(skillName, vscode.TreeItemCollapsibleState.None);
    this.description = description;
    this.iconPath = new vscode.ThemeIcon('extensions');
    this.contextValue = 'skill';
    this.command = {
      command: 'skillrunner.runFromTree',
      title: 'Run',
      arguments: [{ skillName }],
    };
  }
}
