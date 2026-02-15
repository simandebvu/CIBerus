import fs from "node:fs";
import path from "node:path";
import { run } from "./shell.js";

export function getRepoRoot(cwd = process.cwd()): string | null {
  const res = run("git", ["rev-parse", "--show-toplevel"], { cwd });
  if (!res.ok) {
    return null;
  }
  return res.stdout;
}

export function getCurrentBranch(cwd = process.cwd()): string {
  const res = run("git", ["rev-parse", "--abbrev-ref", "HEAD"], { cwd });
  return res.ok ? res.stdout : "unknown";
}

export function getCommitsSinceFileTouched(filePath: string, cwd = process.cwd()): number {
  const lastTouch = run("git", ["log", "-1", "--format=%H", "--", filePath], { cwd });
  if (!lastTouch.ok || !lastTouch.stdout) {
    const total = run("git", ["rev-list", "--count", "HEAD"], { cwd });
    return total.ok ? Number(total.stdout) : 0;
  }

  const countSince = run("git", ["rev-list", "--count", "HEAD", `^${lastTouch.stdout}`], { cwd });
  return countSince.ok ? Number(countSince.stdout) : 0;
}

export function fileExists(repoRoot: string | null, relativePath: string): boolean {
  if (!repoRoot) {
    return false;
  }
  return fs.existsSync(path.join(repoRoot, relativePath));
}
