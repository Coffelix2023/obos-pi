import { access, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

export interface BootstrapPlan {
  root: string;
  files: Array<{
    path: string;
    content: string;
    action: "create" | "unchanged";
  }>;
}

const CONFIG = `schema: spec-driven\n`;
const README = `# OpenSpec\n\nProject specifications and proposed changes live here.\n`;

async function fileExists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

export async function planOpenSpecBootstrap(
  cwd: string,
): Promise<BootstrapPlan> {
  const root = join(cwd, "openspec");
  const candidates = [
    { path: join(root, "README.md"), content: README },
    { path: join(cwd, ".openspec.yaml"), content: CONFIG },
  ];
  const files = [];
  for (const candidate of candidates) {
    const exists = await fileExists(candidate.path);
    files.push({
      ...candidate,
      action: exists ? "unchanged" : "create",
    } as const);
  }
  return { root, files };
}

export async function applyOpenSpecBootstrap(
  plan: BootstrapPlan,
  signal?: AbortSignal,
): Promise<string[]> {
  const created: string[] = [];
  if (signal?.aborted)
    throw new DOMException("Bootstrap cancelled", "AbortError");
  await mkdir(plan.root, { recursive: true });
  await mkdir(join(plan.root, "specs"), { recursive: true });
  await mkdir(join(plan.root, "changes"), { recursive: true });
  for (const file of plan.files) {
    if (signal?.aborted)
      throw new DOMException("Bootstrap cancelled", "AbortError");
    if (file.action === "unchanged") continue;
    await writeFile(file.path, file.content, { flag: "wx" }).catch(
      (error: NodeJS.ErrnoException) => {
        if (error.code !== "EEXIST") throw error;
      },
    );
    created.push(file.path);
  }
  return created;
}
