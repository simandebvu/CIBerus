import React, { useState, useEffect } from "react";
import { render, Box, Text } from "ink";
import { loadConfig } from "./config.js";
import { collectMetrics } from "./metrics.js";
import { computeState } from "./state.js";
import type { State } from "./state.js";
import type { Metrics } from "./metrics.js";

interface DashboardProps {
  cwd: string;
  interval: number;
}

function Dashboard({ cwd, interval }: DashboardProps) {
  const [state, setState] = useState<State | null>(null);
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [updateCount, setUpdateCount] = useState(0);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  useEffect(() => {
    const update = () => {
      const config = loadConfig(cwd);
      const newMetrics = collectMetrics(config, cwd);
      const newState = computeState(newMetrics, config);
      setMetrics(newMetrics);
      setState(newState);
      setUpdateCount((c) => c + 1);
      setLastUpdate(new Date());
    };

    update();
    const timer = setInterval(update, interval * 1000);
    return () => clearInterval(timer);
  }, [cwd, interval]);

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

  return (
    <Box flexDirection="column" padding={1} borderStyle="round" borderColor={color}>
      <Box marginBottom={1}>
        <Text bold color={color}>
          🐕‍🔥 CIberus Live Dashboard
        </Text>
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
            Updates: {updateCount} │ Last: {lastUpdate.toLocaleTimeString()} │ Interval: {interval}s
          </Text>
        </Box>
      </Box>
    </Box>
  );
}

export function startDashboard(cwd: string, interval: number) {
  render(<Dashboard cwd={cwd} interval={interval} />);
}
