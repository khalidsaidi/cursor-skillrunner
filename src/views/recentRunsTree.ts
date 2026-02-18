import * as vscode from 'vscode';

const RECENT_RUNS_KEY = 'skillrunner.recentRuns';
const MAX_RECENT = 10;

export function getRecentRuns(context: vscode.ExtensionContext): string[] {
  const raw = context.globalState.get<string[]>(RECENT_RUNS_KEY);
  return Array.isArray(raw) ? raw : [];
}

export function addRecentRun(context: vscode.ExtensionContext, skillName: string): void {
  const recent = getRecentRuns(context);
  const updated = [skillName, ...recent.filter((n) => n !== skillName)].slice(0, MAX_RECENT);
  void context.globalState.update(RECENT_RUNS_KEY, updated);
}

export class RecentRunsTreeDataProvider implements vscode.TreeDataProvider<RecentRunTreeItem> {
  private _onDidChangeTreeData = new vscode.EventEmitter<RecentRunTreeItem | undefined | null | void>();
  readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

  constructor(private readonly context: vscode.ExtensionContext) {}

  refresh(): void {
    this._onDidChangeTreeData.fire();
  }

  getTreeItem(element: RecentRunTreeItem): vscode.TreeItem {
    return element;
  }

  getChildren(_element?: RecentRunTreeItem): RecentRunTreeItem[] {
    const recent = getRecentRuns(this.context);
    return recent.map((name) => new RecentRunTreeItem(name));
  }
}

class RecentRunTreeItem extends vscode.TreeItem {
  constructor(public readonly skillName: string) {
    super(skillName, vscode.TreeItemCollapsibleState.None);
    this.iconPath = new vscode.ThemeIcon('play-circle');
    this.contextValue = 'recentRun';
    this.command = {
      command: 'skillrunner.runFromTree',
      title: 'Run',
      arguments: [{ skillName }],
    };
  }
}
