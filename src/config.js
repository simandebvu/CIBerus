import fs from "node:fs";
import path from "node:path";

export const APP_DIR = ".ciberus";
export const CONFIG_PATH = path.join(APP_DIR, "config.json");

export const DEFAULT_CONFIG = {
  ciProvider: "github",
  theme: "mythic",
  watchIntervalSec: 30,
  coverageGoal: 80,
  highCoverageGoal: 90,
  flakyThreshold: 3,
  docsFile: "README.md"
};

export function ensureAppDir(cwd = process.cwd()) {
  const dir = path.join(cwd, APP_DIR);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

export function loadConfig(cwd = process.cwd()) {
  const configPath = path.join(cwd, CONFIG_PATH);
  if (!fs.existsSync(configPath)) {
    return { ...DEFAULT_CONFIG };
  }

  try {
    const parsed = JSON.parse(fs.readFileSync(configPath, "utf8"));
    return { ...DEFAULT_CONFIG, ...parsed };
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}

export function saveConfig(nextConfig, cwd = process.cwd()) {
  ensureAppDir(cwd);
  const configPath = path.join(cwd, CONFIG_PATH);
  const merged = { ...DEFAULT_CONFIG, ...nextConfig };
  fs.writeFileSync(configPath, JSON.stringify(merged, null, 2) + "\n", "utf8");
  return merged;
}
