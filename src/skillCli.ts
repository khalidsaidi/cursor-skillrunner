import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export async function checkCli(): Promise<boolean> {
  try {
    await execAsync('skill doctor --json');
    return true;
  } catch {
    return false;
  }
}

export async function runSkill(...args: string[]): Promise<{ stdout: string; stderr: string }> {
  const cmd = ['skill', ...args, '--json'].join(' ');
  const { stdout, stderr } = await execAsync(cmd);
  return { stdout, stderr };
}

export function parseJson<T>(s: string): T {
  try {
    return JSON.parse(s) as T;
  } catch {
    return {} as T;
  }
}
