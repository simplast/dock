import type { CardMetadata, ProjectCard } from "../types/board";
import { createId } from "../types/board";

interface ScanResult {
  path: string;
  name: string;
  metadata: CardMetadata;
}

interface ScanOptions {
  maxDepth?: number;
}

const DEFAULT_MAX_DEPTH = 2;

async function findReposInDir(
  dirHandle: FileSystemDirectoryHandle,
  maxDepth: number
): Promise<Array<{ dirHandle: FileSystemDirectoryHandle; parentName: string }>> {
  const results: Array<{ dirHandle: FileSystemDirectoryHandle; parentName: string }> = [];

  async function traverse(dirHandle: FileSystemDirectoryHandle, depth: number, parentName: string): Promise<void> {
    if (depth > maxDepth) return;

    for await (const entry of (dirHandle as any).values()) {
      if (entry.kind === "directory") {
        if (entry.name === ".git") {
          results.push({ dirHandle: dirHandle, parentName });
          continue;
        }
        await traverse(entry, depth + 1, entry.name);
      }
    }
  }

  await traverse(dirHandle, 1, "");
  return results;
}

async function getFullPath(handle: FileSystemDirectoryHandle): Promise<string> {
  const parts: string[] = [];
  let current: FileSystemDirectoryHandle | null = handle;

  while (current) {
    parts.unshift(current.name);
    // @ts-expect-error - getParentHandle is not in stable TS types yet
    current = await current.getParentHandle?.();
  }

  return "/" + parts.join("/");
}

export async function scanDirectoryForRepos(
  dirHandle: FileSystemDirectoryHandle,
  options: ScanOptions = {}
): Promise<ScanResult[]> {
  const maxDepth = options.maxDepth ?? DEFAULT_MAX_DEPTH;
  const rawResults = await findReposInDir(dirHandle, maxDepth);

  const results: ScanResult[] = [];

  for (const { dirHandle: repoParent, parentName } of rawResults) {
    // Get the actual repo directory (parent of .git)
    const fullPath = await getFullPath(repoParent);
    const name = repoParent.name || parentName || "Unknown";

    results.push({
      path: fullPath,
      name,
      metadata: {},
    });
  }

  return results;
}

export function deduplicateScanResults(
  results: ScanResult[],
  existingPaths: Set<string>
): ScanResult[] {
  return results.filter((result) => !existingPaths.has(result.path));
}

export function scanResultsToCards(results: ScanResult[], laneId: string): ProjectCard[] {
  return results.map((result) => ({
    id: createId(),
    laneId,
    order: 0,
    name: result.name,
    path: result.path,
    editor: "cursor",
    metadata: result.metadata,
  }));
}

export async function pickDirectory(): Promise<FileSystemDirectoryHandle | null> {
  if (!("showDirectoryPicker" in window)) {
    return null;
  }

  try {
    // @ts-expect-error - showDirectoryPicker is not in stable TS types yet
    const handle = await window.showDirectoryPicker();
    return handle;
  } catch {
    // User cancelled or API failed
    return null;
  }
}
