import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { computeState } from "../src/state.js";
import type { Config } from "../src/config.js";
import type { Metrics, SuccessMetrics } from "../src/metrics.js";

const DEFAULT_CONFIG: Config = {
  ciProvider: "github",
  theme: "mythic",
  watchIntervalSec: 30,
  coverageGoal: 80,
  highCoverageGoal: 90,
  flakyThreshold: 3,
  docsFile: "README.md"
};

function makeMetrics(overrides: Partial<SuccessMetrics> = {}): SuccessMetrics {
  return {
    ok: true,
    repoRoot: "/test",
    branch: "main",
    ci: { provider: "github", available: true, status: "completed", conclusion: "success" },
    ciHistory: { available: true, runs: [], streak: 5, flakyTransitions: 1 },
    coverage: 85,
    docsExists: true,
    docsCommitsStale: 3,
    docsFile: "README.md",
    timestamp: new Date().toISOString(),
    ...overrides
  };
}

describe("computeState", () => {
  it("returns critical state when metrics are unavailable", () => {
    const state = computeState({ ok: false, reason: "Not a git repo" }, DEFAULT_CONFIG);
    assert.equal(state.mood, "critical");
    assert.equal(state.stage, "Pup");
    assert.equal(state.score, 0);
  });

  it("scores a healthy repo above 70", () => {
    const state = computeState(makeMetrics(), DEFAULT_CONFIG);
    assert.ok(state.score >= 70, `Expected score >= 70 but got ${state.score}`);
    assert.ok(["calm", "alert"].includes(state.mood));
  });

  it("penalizes CI failure heavily", () => {
    const healthy = computeState(makeMetrics(), DEFAULT_CONFIG);
    const failed = computeState(makeMetrics({
      ci: { provider: "github", available: true, status: "completed", conclusion: "failure" }
    }), DEFAULT_CONFIG);
    assert.ok(healthy.score - failed.score >= 40, "CI failure should cause major score drop");
    assert.equal(failed.mood, "angry");
  });

  it("rewards high coverage", () => {
    const high = computeState(makeMetrics({ coverage: 95 }), DEFAULT_CONFIG);
    const low = computeState(makeMetrics({ coverage: 50 }), DEFAULT_CONFIG);
    assert.ok(high.score > low.score, "High coverage should score higher");
  });

  it("penalizes missing coverage", () => {
    const state = computeState(makeMetrics({ coverage: null }), DEFAULT_CONFIG);
    assert.ok(state.problems?.some(p => p.includes("coverage")), "Should report missing coverage");
  });

  it("penalizes stale docs", () => {
    const state = computeState(makeMetrics({ docsCommitsStale: 100 }), DEFAULT_CONFIG);
    assert.ok(state.problems?.some(p => p.includes("stale")), "Should report stale docs");
  });

  it("penalizes flaky transitions above threshold", () => {
    const flaky = computeState(makeMetrics({
      ciHistory: { available: true, runs: [], streak: 2, flakyTransitions: 5 }
    }), DEFAULT_CONFIG);
    assert.ok(flaky.problems?.some(p => p.includes("flaky") || p.includes("Flaky")));
  });

  it("achieves Ascended Cerberus with perfect signals", () => {
    const state = computeState(makeMetrics({
      coverage: 95,
      ciHistory: { available: true, runs: [], streak: 10, flakyTransitions: 0 },
      docsCommitsStale: 1
    }), DEFAULT_CONFIG);
    assert.equal(state.stage, "Ascended Cerberus");
  });

  it("bounds score between 0 and 100", () => {
    const terrible = computeState(makeMetrics({
      ci: { provider: "github", available: true, status: "completed", conclusion: "failure" },
      coverage: 10,
      docsExists: false,
      ciHistory: { available: true, runs: [], streak: 0, flakyTransitions: 8 }
    }), DEFAULT_CONFIG);
    assert.ok(terrible.score >= 0);
    assert.ok(terrible.score <= 100);
  });
});
