#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { loadConfig, saveConfig, CONFIG_PATH, DEFAULT_CONFIG, type Theme } from "./config.js";
import { collectMetrics } from "./metrics.js";
import { computeState } from "./state.js";
import { renderStatus } from "./render.js";
import { run } from "./shell.js";
import { startDashboard } from "./dashboard.js";

const [command = "help", ...args] = process.argv.slice(2);
const cwd = process.cwd();

function printHelp(): void {
  console.log(`CIberus - Guard your gates

Usage:
  ciberus init
  ciberus status
  ciberus feed
  ciberus evolve
  ciberus watch [--interval <sec>]
  ciberus dashboard [--interval <sec>]     Interactive live dashboard with shortcuts!
  ciberus connect github
  ciberus copilot check
  ciberus copilot prompt
  ciberus copilot run [--model <id>] [--allow-all-tools]
  ciberus copilot chat [--model <id>] [--allow-all-tools]
  ciberus theme list
  ciberus theme set <mythic|minimal|corporate|chaos>
`);
}

function getIntervalArg(defaultSec: number): number {
  const idx = args.indexOf("--interval");
  if (idx === -1 || !args[idx + 1]) {
    return defaultSec;
  }
  const parsed = Number(args[idx + 1]);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : defaultSec;
}

function runStatus(): void {
  const config = loadConfig(cwd);
  const metrics = collectMetrics(config, cwd);
  const state = computeState(metrics, config);
  console.log(renderStatus(metrics, state, config));
  process.exitCode = state.score < 40 ? 1 : 0;
}

function hasFlag(flags: string[], name: string): boolean {
  return flags.includes(name);
}

function valueForFlag(flags: string[], name: string): string | null {
  const idx = flags.indexOf(name);
  if (idx === -1) {
    return null;
  }
  const value = flags[idx + 1];
  return value ?? null;
}

function buildCopilotPrompt(): string {
  const metrics = collectMetrics(loadConfig(cwd), cwd);
  if (!metrics.ok) {
    return [
      "Plan remediation for repository health.",
      "Repository context unavailable (not a git repo).",
      "Suggest a checklist for CI setup, coverage reporting, and docs freshness policy."
    ].join("\n");
  }

  return [
    "Plan remediation for repository health.",
    `Branch: ${metrics.branch}`,
    `CI: ${metrics.ci.status}/${metrics.ci.conclusion}`,
    `Green streak: ${metrics.ciHistory?.available ? metrics.ciHistory.streak : "n/a"}`,
    `Flaky transitions: ${metrics.ciHistory?.available ? metrics.ciHistory.flakyTransitions : "n/a"}`,
    `Coverage: ${typeof metrics.coverage === "number" ? metrics.coverage + "%" : "n/a"}`,
    `Docs freshness: ${metrics.docsExists ? metrics.docsCommitsStale + " commits since " + metrics.docsFile : "missing docs file"}`,
    "Return: 1) top risks, 2) prioritized fixes, 3) exact terminal commands."
  ].join("\n");
}

function runCopilotPrompt(mode: "run" | "chat", flags: string[]): void {
  const prompt = buildCopilotPrompt();
  const model = valueForFlag(flags, "--model");
  const allowAllTools = hasFlag(flags, "--allow-all-tools");

  const baseArgs: string[] = [];
  if (model) {
    baseArgs.push("--model", model);
  }
  if (allowAllTools) {
    baseArgs.push("--allow-all-tools");
  }

  if (mode === "run") {
    const argsForRun = [...baseArgs, "-p", prompt, "--stream", "off", "-s"];
    const result = run("copilot", argsForRun, { cwd });
    if (!result.ok) {
      const errorText = result.error?.message ? `\n${result.error.message}` : "";
      const details = [result.stderr, result.stdout].filter(Boolean).join("\n");
      if (details.includes("No authentication information found")) {
        console.error(`${details}${errorText}\n\nAuthenticate first with: copilot login (or gh auth login)`);
      } else {
        console.error((details || "Failed to execute copilot.") + errorText);
      }
      process.exit(1);
    }
    console.log(result.stdout);
    return;
  }

  const argsForChat = [...baseArgs, "-i", prompt];
  const result = spawnSync("copilot", argsForChat, { cwd, stdio: "inherit" });
  if (result.error) {
    console.error(`Failed to execute copilot: ${result.error.message}`);
    process.exit(1);
  }
  if (result.status !== 0) {
    process.exit(result.status || 1);
  }
}

if (command === "help" || command === "--help" || command === "-h") {
  printHelp();
} else if (command === "init") {
  const existing = fs.existsSync(path.join(cwd, CONFIG_PATH));
  const config = saveConfig(DEFAULT_CONFIG, cwd);
  console.log(existing ? "Updated CIberus configuration." : "Initialized CIberus configuration.");
  console.log(`Config: ${path.join(cwd, CONFIG_PATH)}`);
  console.log(`Theme: ${config.theme}`);
} else if (command === "status" || command === "feed" || command === "evolve") {
  runStatus();
} else if (command === "watch") {
  const config = loadConfig(cwd);
  const intervalSec = getIntervalArg(config.watchIntervalSec);
  console.log(`Watching repository health every ${intervalSec}s. Press Ctrl+C to stop.`);
  runStatus();
  setInterval(() => {
    console.log("\n---");
    runStatus();
  }, intervalSec * 1000);
} else if (command === "dashboard") {
  const config = loadConfig(cwd);
  const intervalSec = getIntervalArg(config.watchIntervalSec);
  startDashboard(cwd, intervalSec);
} else if (command === "connect") {
  const provider = args[0];
  if (provider !== "github") {
    console.error("Only 'github' is supported in this MVP.");
    process.exit(1);
  }
  const config = loadConfig(cwd);
  saveConfig({ ...config, ciProvider: "github" }, cwd);
  console.log("Connected to GitHub CI provider (via gh CLI).");
} else if (command === "copilot") {
  const action = args[0];
  if (action === "check") {
    const version = run("copilot", ["--version"], { cwd });
    if (!version.ok) {
      console.error("Copilot CLI not found. Install from https://github.com/github/copilot-cli");
      process.exit(1);
    }
    console.log(version.stdout || "Copilot CLI is available.");
  } else if (action === "prompt") {
    console.log(buildCopilotPrompt());
  } else if (action === "run") {
    runCopilotPrompt("run", args.slice(1));
  } else if (action === "chat") {
    runCopilotPrompt("chat", args.slice(1));
  } else {
    console.error("Usage: ciberus copilot check | ciberus copilot prompt | ciberus copilot run [--model <id>] [--allow-all-tools] | ciberus copilot chat [--model <id>] [--allow-all-tools]");
    process.exit(1);
  }
} else if (command === "theme") {
  const action = args[0];
  if (action === "list") {
    console.log("mythic\nminimal\ncorporate\nchaos");
  } else if (action === "set") {
    const theme = args[1] as Theme;
    if (!["mythic", "minimal", "corporate", "chaos"].includes(theme)) {
      console.error("Theme must be one of: mythic, minimal, corporate, chaos");
      process.exit(1);
    }
    const config = loadConfig(cwd);
    saveConfig({ ...config, theme }, cwd);
    console.log(`Theme set to ${theme}.`);
  } else {
    console.error("Usage: ciberus theme list | ciberus theme set <theme>");
    process.exit(1);
  }
} else {
  printHelp();
  process.exit(1);
}
