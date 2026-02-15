import fs from "node:fs";
import path from "node:path";
import { run } from "./shell.js";
import { getCurrentBranch, getRepoRoot, getCommitsSinceFileTouched, fileExists } from "./git.js";
import type { Config } from "./config.js";

interface CoverageSummary {
  total?: {
    lines?: {
      pct?: number;
    };
  };
}

interface GitHubRun {
  status?: string;
  conclusion?: string;
  name?: string;
  headBranch?: string;
}

export interface CIStatus {
  provider: "github";
  available: boolean;
  status: string;
  conclusion: string;
}

export interface CIHistory {
  available: boolean;
  runs: Array<{
    status: string;
    conclusion: string;
    name: string;
  }>;
  streak: number;
  flakyTransitions: number | null;
}

export interface SuccessMetrics {
  ok: true;
  repoRoot: string;
  branch: string;
  ci: CIStatus;
  ciHistory: CIHistory;
  coverage: number | null;
  docsFile: string;
  docsExists: boolean;
  docsCommitsStale: number | null;
  timestamp: string;
}

export interface FailureMetrics {
  ok: false;
  reason: string;
}

export type Metrics = SuccessMetrics | FailureMetrics;

function parseCoverageSummary(repoRoot: string): number | null {
  const summaryPath = path.join(repoRoot, "coverage", "coverage-summary.json");
  if (!fs.existsSync(summaryPath)) {
    return null;
  }

  try {
    const data = JSON.parse(fs.readFileSync(summaryPath, "utf8")) as CoverageSummary;
    const pct = data?.total?.lines?.pct;
    return Number.isFinite(pct) ? pct! : null;
  } catch {
    return null;
  }
}

function parseLcov(repoRoot: string): number | null {
  const lcovPath = path.join(repoRoot, "coverage", "lcov.info");
  if (!fs.existsSync(lcovPath)) {
    return null;
  }

  const raw = fs.readFileSync(lcovPath, "utf8");
  let found = 0;
  let hit = 0;

  for (const line of raw.split("\n")) {
    if (line.startsWith("LF:")) {
      found += Number(line.slice(3)) || 0;
    } else if (line.startsWith("LH:")) {
      hit += Number(line.slice(3)) || 0;
    }
  }

  if (!found) {
    return null;
  }

  return Number(((hit / found) * 100).toFixed(2));
}

function getCoverage(repoRoot: string): number | null {
  return parseCoverageSummary(repoRoot) ?? parseLcov(repoRoot);
}

function getGithubCiStatus(cwd: string, branch: string): CIStatus {
  // Note: gh run list doesn't support --branch flag in older versions
  // We fetch runs and filter by headBranch instead
  const res = run("gh", ["run", "list", "--limit", "10", "--json", "status,conclusion,headBranch"], { cwd });

  if (!res.ok || !res.stdout) {
    return {
      provider: "github",
      available: false,
      status: "unknown",
      conclusion: "unknown"
    };
  }

  try {
    const runs = JSON.parse(res.stdout) as GitHubRun[];
    // Filter for current branch
    const branchRuns = Array.isArray(runs) ? runs.filter(r => r.headBranch === branch) : [];
    const latest = branchRuns[0];

    if (!latest) {
      return {
        provider: "github",
        available: true,
        status: "none",
        conclusion: "none"
      };
    }

    return {
      provider: "github",
      available: true,
      status: latest.status || "unknown",
      conclusion: latest.conclusion || "unknown"
    };
  } catch {
    return {
      provider: "github",
      available: false,
      status: "unknown",
      conclusion: "unknown"
    };
  }
}

function getGithubCiHistory(cwd: string, branch: string, limit = 20): CIHistory {
  // Note: gh run list doesn't support --branch flag in older versions
  // We fetch more runs and filter by headBranch instead
  const res = run("gh", ["run", "list", "--limit", String(limit * 2), "--json", "status,conclusion,name,headBranch"], { cwd });
  if (!res.ok || !res.stdout) {
    return {
      available: false,
      runs: [],
      streak: 0,
      flakyTransitions: null
    };
  }

  try {
    const allRuns = JSON.parse(res.stdout) as GitHubRun[];
    // Filter for current branch and limit
    const runs = Array.isArray(allRuns)
      ? allRuns.filter(r => r.headBranch === branch).slice(0, limit)
      : [];

    const normalized = runs.map((runItem) => ({
      status: runItem.status || "unknown",
      conclusion: runItem.conclusion || "unknown",
      name: runItem.name || "workflow"
    }));

    const completed = normalized.filter((item) => item.conclusion !== "unknown" && item.conclusion !== "");

    let streak = 0;
    for (const runItem of completed) {
      if (runItem.conclusion === "success") {
        streak += 1;
      } else {
        break;
      }
    }

    // Flaky heuristic: count success/failure transitions over recent completed runs.
    const successFailure = completed
      .map((item) => item.conclusion)
      .filter((c) => c === "success" || c === "failure");

    let flakyTransitions = 0;
    for (let i = 1; i < successFailure.length; i += 1) {
      if (successFailure[i] !== successFailure[i - 1]) {
        flakyTransitions += 1;
      }
    }

    return {
      available: true,
      runs: normalized,
      streak,
      flakyTransitions
    };
  } catch {
    return {
      available: false,
      runs: [],
      streak: 0,
      flakyTransitions: null
    };
  }
}

export function collectMetrics(config: Config, cwd = process.cwd()): Metrics {
  const repoRoot = getRepoRoot(cwd);
  if (!repoRoot) {
    return {
      ok: false,
      reason: "Not a git repository"
    };
  }

  const branch = getCurrentBranch(repoRoot);
  const docsFile = config.docsFile || "README.md";
  const docsExists = fileExists(repoRoot, docsFile);
  const docsCommitsStale = docsExists ? getCommitsSinceFileTouched(docsFile, repoRoot) : null;
  const coverage = getCoverage(repoRoot);
  const ci = getGithubCiStatus(repoRoot, branch);
  const ciHistory = getGithubCiHistory(repoRoot, branch);

  return {
    ok: true,
    repoRoot,
    branch,
    ci,
    ciHistory,
    coverage,
    docsFile,
    docsExists,
    docsCommitsStale,
    timestamp: new Date().toISOString()
  };
}
