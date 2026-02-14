import fs from "node:fs";
import path from "node:path";
import { run } from "./shell.js";
import { getCurrentBranch, getRepoRoot, getCommitsSinceFileTouched, fileExists } from "./git.js";

function parseCoverageSummary(repoRoot) {
  const summaryPath = path.join(repoRoot, "coverage", "coverage-summary.json");
  if (!fs.existsSync(summaryPath)) {
    return null;
  }

  try {
    const data = JSON.parse(fs.readFileSync(summaryPath, "utf8"));
    const pct = data?.total?.lines?.pct;
    return Number.isFinite(pct) ? pct : null;
  } catch {
    return null;
  }
}

function parseLcov(repoRoot) {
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

function getCoverage(repoRoot) {
  return parseCoverageSummary(repoRoot) ?? parseLcov(repoRoot);
}

function getGithubCiStatus(cwd, branch) {
  const res = run("gh", ["run", "list", "--branch", branch, "--limit", "1", "--json", "status,conclusion,headBranch"], { cwd });

  if (!res.ok || !res.stdout) {
    return {
      provider: "github",
      available: false,
      status: "unknown",
      conclusion: "unknown"
    };
  }

  try {
    const runs = JSON.parse(res.stdout);
    const latest = Array.isArray(runs) ? runs[0] : null;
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

function getGithubCiHistory(cwd, branch, limit = 20) {
  const res = run("gh", ["run", "list", "--branch", branch, "--limit", String(limit), "--json", "status,conclusion,name"], { cwd });
  if (!res.ok || !res.stdout) {
    return {
      available: false,
      runs: [],
      streak: 0,
      flakyTransitions: null
    };
  }

  try {
    const runs = JSON.parse(res.stdout);
    const normalized = Array.isArray(runs)
      ? runs.map((runItem) => ({
          status: runItem.status || "unknown",
          conclusion: runItem.conclusion || "unknown",
          name: runItem.name || "workflow"
        }))
      : [];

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

export function collectMetrics(config, cwd = process.cwd()) {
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
