import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { renderStatus } from "../src/render.js";
import type { SuccessMetrics } from "../src/metrics.js";
import type { State } from "../src/state.js";
import type { Config } from "../src/config.js";

const metrics: SuccessMetrics = {
  ok: true,
  repoRoot: "/test",
  branch: "main",
  ci: { provider: "github", available: true, status: "completed", conclusion: "success" },
  ciHistory: { available: true, runs: [], streak: 5, flakyTransitions: 1 },
  coverage: 85,
  docsExists: true,
  docsCommitsStale: 3,
  docsFile: "README.md",
  timestamp: "2026-01-01T00:00:00Z"
};

const state: State = {
  mood: "calm",
  stage: "Gatekeeper",
  score: 78,
  message: "CIberus is calm. The gates are secure.",
  wins: ["CI passed"],
  problems: []
};

describe("renderStatus", () => {
  it("includes stage name in output", () => {
    const output = renderStatus(metrics, state, { theme: "mythic" } as Config);
    assert.ok(output.includes("Gatekeeper"));
  });

  it("includes score bar", () => {
    const output = renderStatus(metrics, state, { theme: "mythic" } as Config);
    assert.ok(output.includes("78/100"));
  });

  it("includes wins section", () => {
    const output = renderStatus(metrics, state, { theme: "mythic" } as Config);
    assert.ok(output.includes("CI passed"));
  });

  it("renders different art per stage", () => {
    const pup = renderStatus(metrics, { ...state, stage: "Pup" }, { theme: "mythic" } as Config);
    const ascended = renderStatus(metrics, { ...state, stage: "Ascended Cerberus" }, { theme: "mythic" } as Config);
    assert.notEqual(pup, ascended, "Different stages should look different");
  });

  it("renders different output per theme", () => {
    const mythic = renderStatus(metrics, state, { theme: "mythic" } as Config);
    const corporate = renderStatus(metrics, state, { theme: "corporate" } as Config);
    const minimal = renderStatus(metrics, state, { theme: "minimal" } as Config);
    const chaos = renderStatus(metrics, state, { theme: "chaos" } as Config);

    assert.ok(corporate.includes("CIBERUS STATUS REPORT"), "Corporate should have formal title");
    assert.ok(minimal.includes("ciberus"), "Minimal should have lowercase title");
    assert.notEqual(mythic, chaos, "Mythic and chaos should differ");
  });

  it("shows metrics when available", () => {
    const output = renderStatus(metrics, state, { theme: "mythic" } as Config);
    assert.ok(output.includes("Coverage:"));
    assert.ok(output.includes("85%"));
    assert.ok(output.includes("Green streak:"));
  });

  it("uses corporate labels in corporate theme", () => {
    const output = renderStatus(metrics, state, { theme: "corporate" } as Config);
    assert.ok(output.includes("METRICS"));
    assert.ok(output.includes("PASSING:"));
  });

  it("defaults to mythic when no config provided", () => {
    const output = renderStatus(metrics, state);
    assert.ok(output.includes("CIberus"));
  });
});
