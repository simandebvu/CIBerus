import React, { useState, useEffect } from "react";
import { render, Box, Text, useInput, useApp } from "ink";
import { loadConfig, saveConfig, THEMES, type Theme } from "./config.js";
import { collectMetrics } from "./metrics.js";
import { computeState } from "./state.js";
import type { State } from "./state.js";
import type { Metrics } from "./metrics.js";

interface DashboardProps {
  cwd: string;
  interval: number;
}

function Dashboard({ cwd, interval: initialInterval }: DashboardProps) {
  const { exit } = useApp();
  const [state, setState] = useState<State | null>(null);
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [updateCount, setUpdateCount] = useState(0);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [currentTheme, setCurrentTheme] = useState<Theme>("mythic");
  const [interval, setInterval] = useState(initialInterval);
  const [isPaused, setIsPaused] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  const update = () => {
    const config = loadConfig(cwd);
    const newMetrics = collectMetrics(config, cwd);
    const newState = computeState(newMetrics, config);
    setMetrics(newMetrics);
    setState(newState);
    setUpdateCount((c) => c + 1);
    setLastUpdate(new Date());
    setCurrentTheme(config.theme);
  };

  useEffect(() => {
    update();

    if (!isPaused) {
      const timer = global.setInterval(() => {
        update();
      }, interval * 1000);
      return () => global.clearInterval(timer);
    }
    return undefined;
  }, [interval, isPaused]);

  useInput((input, key) => {
    if (input === "q" || key.escape) {
      exit();
    } else if (input === "h") {
      setShowHelp(!showHelp);
    } else if (input === "t") {
      // Cycle through themes
      const currentIndex = THEMES.indexOf(currentTheme);
      const nextIndex = (currentIndex + 1) % THEMES.length;
      const nextTheme = THEMES[nextIndex];
      if (nextTheme) {
        const config = loadConfig(cwd);
        saveConfig({ ...config, theme: nextTheme }, cwd);
        setCurrentTheme(nextTheme);
      }
    } else if (input === "r") {
      // Manual refresh
      update();
    } else if (input === "p") {
      // Pause/resume
      setIsPaused(!isPaused);
    } else if (input === "+" || input === "=") {
      // Increase interval
      setInterval(Math.min(interval + 1, 60));
    } else if (input === "-" || input === "_") {
      // Decrease interval
      setInterval(Math.max(interval - 1, 1));
    }
  });

  if (!state || !metrics) {
    return (
      <Box flexDirection="column" padding={1}>
        <Text color="cyan">🐕‍🔥 Loading CIberus dashboard...</Text>
      </Box>
    );
  }

  const moodColors: Record<string, string> = {
    calm: "green",
    alert: "yellow",
    worried: "magenta",
    angry: "red",
    critical: "redBright"
  };

  const color = moodColors[state.mood] || "white";

  if (showHelp) {
    return (
      <Box flexDirection="column" padding={1} borderStyle="round" borderColor="cyan">
        <Box marginBottom={1}>
          <Text bold color="cyan">
            ⌨️  Keyboard Shortcuts
          </Text>
        </Box>

        <Box flexDirection="column" marginBottom={1}>
          <Text><Text bold color="cyan">t</Text> - Cycle themes (mythic → minimal → corporate → chaos)</Text>
          <Text><Text bold color="cyan">r</Text> - Refresh metrics manually</Text>
          <Text><Text bold color="cyan">p</Text> - Pause/Resume auto-refresh</Text>
          <Text><Text bold color="cyan">+</Text> - Increase refresh interval</Text>
          <Text><Text bold color="cyan">-</Text> - Decrease refresh interval</Text>
          <Text><Text bold color="cyan">h</Text> - Toggle this help screen</Text>
          <Text><Text bold color="cyan">q</Text> - Quit dashboard</Text>
        </Box>

        <Box borderStyle="single" borderColor="dim" padding={1}>
          <Text dimColor>Press <Text bold>h</Text> again to return to dashboard</Text>
        </Box>
      </Box>
    );
  }

  return (
    <Box flexDirection="column" padding={1} borderStyle="round" borderColor={color}>
      <Box marginBottom={1} justifyContent="space-between">
        <Text bold color={color}>
          🐕‍🔥 CIberus Live Dashboard {isPaused && <Text color="yellow">[PAUSED]</Text>}
        </Text>
        <Text dimColor>Theme: {currentTheme}</Text>
      </Box>

      <Box flexDirection="column" marginBottom={1}>
        <Box>
          <Text dimColor>Stage: </Text>
          <Text bold>{state.stage}</Text>
        </Box>
        <Box>
          <Text dimColor>Mood: </Text>
          <Text color={color}>{state.mood.toUpperCase()}</Text>
        </Box>
        <Box>
          <Text dimColor>Score: </Text>
          <Text bold color={state.score >= 70 ? "green" : state.score >= 40 ? "yellow" : "red"}>
            {state.score}/100
          </Text>
        </Box>
      </Box>

      {metrics.ok && (
        <Box flexDirection="column" marginBottom={1}>
          <Text bold underline>
            Metrics
          </Text>
          <Box>
            <Text dimColor>CI Status: </Text>
            <Text>{metrics.ci.available ? `${metrics.ci.status}/${metrics.ci.conclusion}` : "unavailable"}</Text>
          </Box>
          <Box>
            <Text dimColor>Coverage: </Text>
            <Text>{typeof metrics.coverage === "number" ? `${metrics.coverage}%` : "n/a"}</Text>
          </Box>
          <Box>
            <Text dimColor>Green Streak: </Text>
            <Text>{metrics.ciHistory?.available ? metrics.ciHistory.streak : "n/a"}</Text>
          </Box>
          <Box>
            <Text dimColor>Branch: </Text>
            <Text>{metrics.branch}</Text>
          </Box>
        </Box>
      )}

      {state.wins && state.wins.length > 0 && (
        <Box flexDirection="column" marginBottom={1}>
          <Text bold color="green">
            ✓ Wins
          </Text>
          {state.wins.map((win, i) => (
            <Text key={i} color="green">
              {"  "}+ {win}
            </Text>
          ))}
        </Box>
      )}

      {state.problems && state.problems.length > 0 && (
        <Box flexDirection="column" marginBottom={1}>
          <Text bold color="yellow">
            ⚠ Risks
          </Text>
          {state.problems.map((problem, i) => (
            <Text key={i} color="yellow">
              {"  "}- {problem}
            </Text>
          ))}
        </Box>
      )}

      <Box borderStyle="single" borderColor="dim" padding={1} marginTop={1}>
        <Box flexDirection="column">
          <Text dimColor>{state.message}</Text>
          <Text dimColor>
            Updates: {updateCount} │ Last: {lastUpdate.toLocaleTimeString()} │ Interval: {interval}s {isPaused ? "(Paused)" : ""}
          </Text>
          <Text dimColor>
            Press <Text bold>h</Text> for help │ <Text bold>q</Text> to quit
          </Text>
        </Box>
      </Box>
    </Box>
  );
}

export function startDashboard(cwd: string, interval: number) {
  render(<Dashboard cwd={cwd} interval={interval} />);
}
