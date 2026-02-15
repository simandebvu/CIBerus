import type { Config } from "./config.js";
import type { Metrics } from "./metrics.js";

export type Mood = "calm" | "alert" | "worried" | "angry" | "critical";
export type Stage = "Pup" | "Sentinel" | "Gatekeeper" | "Infernal Guardian" | "Ascended Cerberus";

/**
 * Branded type for health score (0-100).
 * This ensures type safety by preventing raw numbers from being used as health scores.
 * @example
 * ```ts
 * const score: HealthScore = createHealthScore(85);
 * ```
 */
declare const __brand: unique symbol;
type Brand<T, TBrand extends string> = T & { [__brand]: TBrand };
export type HealthScore = Brand<number, "HealthScore">;

/**
 * Creates a validated HealthScore from a number.
 * Automatically bounds the value between 0 and 100.
 * @param value - The raw score value
 * @returns A branded HealthScore guaranteed to be between 0-100
 */
export function createHealthScore(value: number): HealthScore {
  const bounded = Math.max(0, Math.min(100, value));
  return bounded as HealthScore;
}

export interface State {
  readonly mood: Mood;
  readonly message: string;
  readonly stage: Stage;
  readonly score: HealthScore;
  readonly wins?: readonly string[];
  readonly problems?: readonly string[];
}

// Using const assertion for stricter type checking
const STAGES = {
  PUP: "Pup",
  SENTINEL: "Sentinel",
  GATEKEEPER: "Gatekeeper",
  INFERNAL: "Infernal Guardian",
  ASCENDED: "Ascended Cerberus"
} as const satisfies Record<string, Stage>;

/**
 * Computes the repository health state based on collected metrics.
 *
 * This is the core scoring function that:
 * - Evaluates CI status, coverage, documentation freshness
 * - Calculates a health score (0-100)
 * - Determines the guardian's evolution stage
 * - Returns mood and actionable feedback
 *
 * @param metrics - Collected repository metrics from git, CI, and coverage
 * @param config - User configuration including thresholds and goals
 * @returns Computed state with score, stage, mood, wins, and problems
 */
export function computeState(metrics: Metrics, config: Config): State {
  if (!metrics.ok) {
    return {
      mood: "critical",
      message: metrics.reason,
      stage: STAGES["PUP"],
      score: createHealthScore(0)
    };
  }

  const problems: string[] = [];
  const wins: string[] = [];
  let score = 50;

  const ciFailed = metrics.ci.conclusion === "failure";
  const ciPassed = metrics.ci.conclusion === "success";

  if (ciFailed) {
    problems.push("CI failed on latest run");
    score -= 30;
  } else if (ciPassed) {
    wins.push("Latest CI run passed");
    score += 20;
  } else {
    problems.push("CI signal unavailable or pending");
    score -= 8;
  }

  if (metrics.ciHistory?.available) {
    const streak = metrics.ciHistory.streak ?? 0;
    if (streak >= 7) {
      wins.push(`Green streak is ${streak} runs`);
      score += 15;
    } else if (streak >= 3) {
      wins.push(`Green streak is ${streak} runs`);
      score += 8;
    } else if (streak === 0) {
      problems.push("No current green streak");
      score -= 6;
    }

    const flaky = metrics.ciHistory.flakyTransitions;
    if (typeof flaky === "number" && flaky >= config.flakyThreshold) {
      problems.push(`Potential flaky behavior (${flaky} success/failure transitions)`);
      score -= 12;
    } else if (typeof flaky === "number") {
      wins.push(`Flaky signal is low (${flaky} transitions)`);
      score += 4;
    }
  } else {
    problems.push("CI history unavailable for streak/flaky scoring");
    score -= 4;
  }

  if (typeof metrics.coverage === "number") {
    if (metrics.coverage >= config.highCoverageGoal) {
      wins.push(`Coverage is ${metrics.coverage}%`);
      score += 20;
    } else if (metrics.coverage >= config.coverageGoal) {
      wins.push(`Coverage is ${metrics.coverage}%`);
      score += 10;
    } else {
      problems.push(`Coverage is ${metrics.coverage}% (< ${config.coverageGoal}%)`);
      score -= 18;
    }
  } else {
    problems.push("No coverage report found");
    score -= 10;
  }

  if (!metrics.docsExists) {
    problems.push(`${metrics.docsFile} not found`);
    score -= 15;
  } else if ((metrics.docsCommitsStale ?? 0) > 40) {
    problems.push(`${metrics.docsFile} stale for ${metrics.docsCommitsStale} commits`);
    score -= 12;
  } else {
    wins.push(`${metrics.docsFile} is reasonably fresh`);
    score += 6;
  }

  const healthScore = createHealthScore(score);
  const stage = stageForScore(healthScore, metrics, config);

  return {
    mood: moodForScore(healthScore, ciFailed),
    stage,
    score: healthScore,
    wins,
    problems,
    message: summaryForMood(moodForScore(healthScore, ciFailed))
  };
}

function stageForScore(score: number, metrics: Metrics, config: Config): Stage {
  if (!metrics.ok) {
    return STAGES["PUP"];
  }

  const docsFresh = (metrics.docsCommitsStale ?? 9999) <= 40;
  const highCoverage = typeof metrics.coverage === "number" && metrics.coverage >= config.highCoverageGoal;

  if (score >= 90 && highCoverage && docsFresh) {
    return STAGES["ASCENDED"];
  }
  if (score >= 75 && highCoverage) {
    return STAGES["INFERNAL"];
  }
  if (score >= 60) {
    return STAGES["GATEKEEPER"];
  }
  if (score >= 40) {
    return STAGES["SENTINEL"];
  }
  return STAGES["PUP"];
}

function moodForScore(score: number, ciFailed: boolean): Mood {
  if (ciFailed) {
    return "angry";
  }
  if (score >= 80) {
    return "calm";
  }
  if (score >= 55) {
    return "alert";
  }
  if (score >= 30) {
    return "worried";
  }
  return "critical";
}

function summaryForMood(mood: Mood): string {
  if (mood === "calm") return "CIberus is calm. The gates are secure.";
  if (mood === "alert") return "One head is watching. Tighten quality signals.";
  if (mood === "worried") return "Two heads are growling. Health is slipping.";
  if (mood === "angry") return "All heads are awake. The build has fallen.";
  return "CIberus is suffering. Restore the ritual.";
}
