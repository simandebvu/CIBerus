import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { loadConfig, saveConfig, DEFAULT_CONFIG } from "../src/config.js";

describe("config", () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ciberus-test-"));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it("returns defaults when no config file exists", () => {
    const config = loadConfig(tmpDir);
    assert.deepEqual(config, DEFAULT_CONFIG);
  });

  it("saves and loads config", () => {
    const custom = { ...DEFAULT_CONFIG, theme: "chaos" as const, watchIntervalSec: 10 };
    saveConfig(custom, tmpDir);
    const loaded = loadConfig(tmpDir);
    assert.equal(loaded.theme, "chaos");
    assert.equal(loaded.watchIntervalSec, 10);
  });

  it("merges saved config with defaults", () => {
    saveConfig({ theme: "minimal" }, tmpDir);
    const loaded = loadConfig(tmpDir);
    assert.equal(loaded.theme, "minimal");
    assert.equal(loaded.coverageGoal, DEFAULT_CONFIG.coverageGoal);
  });
});
