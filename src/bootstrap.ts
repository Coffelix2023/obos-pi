import { access, readFile } from "node:fs/promises";
import { execFile as execFileCallback } from "node:child_process";
import { promisify } from "node:util";
import { join } from "node:path";
import type { OpenSpecChangeRef } from "./contracts.ts";

const execFile = promisify(execFileCallback);

export interface BootstrapReport {
  cwd: string;
  openSpec: {
    initialized: boolean;
    configPath?: string;
    changes: OpenSpecChangeRef[];
  };
  projectRules: string[];
  ouroboros: {
    available: boolean;
    executable?: string;
  };
}

async function exists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

async function findExistingRules(cwd: string): Promise<string[]> {
  const candidates = ["AGENTS.md", "CLAUDE.md", ".omp"];
  const present = await Promise.all(
    candidates.map(async (name) =>
      (await exists(join(cwd, name))) ? name : undefined,
    ),
  );
  return present.filter((name): name is string => name !== undefined);
}

async function findChanges(cwd: string): Promise<OpenSpecChangeRef[]> {
  const changesDir = join(cwd, "openspec", "changes");
  if (!(await exists(changesDir))) return [];
  return [{ name: "(detected)", path: changesDir, status: "partial" }];
}

async function checkExecutable(executable: string): Promise<boolean> {
  try {
    await execFile(executable, ["--version"], { timeout: 3000 });
    return true;
  } catch {
    return false;
  }
}

export async function detectProject(cwd: string): Promise<BootstrapReport> {
  const configPath = join(cwd, ".openspec.yaml");
  const openspecDir = join(cwd, "openspec");
  const pathValue = process.env.OUROBOROS_PI_CLI_PATH ?? "ouroboros";
  const [configExists, openSpecExists, projectRules, ouroborosAvailable] =
    await Promise.all([
      exists(configPath),
      exists(openspecDir),
      findExistingRules(cwd),
      checkExecutable(pathValue),
    ]);

  return {
    cwd,
    openSpec: {
      initialized: openSpecExists || configExists,
      ...(configExists ? { configPath } : {}),
      changes: await findChanges(cwd),
    },
    projectRules,
    ouroboros: {
      available: ouroborosAvailable,
      executable: pathValue,
    },
  };
}

export async function readOpenSpecConfig(path: string): Promise<string> {
  return readFile(path, "utf8");
}
