const STAGES = {
  PUP: "Pup",
  SENTINEL: "Sentinel",
  GATEKEEPER: "Gatekeeper",
  INFERNAL: "Infernal Guardian",
  ASCENDED: "Ascended Cerberus"
};

export function computeState(metrics, config) {
  if (!metrics.ok) {
    return {
      mood: "critical",
      message: metrics.reason,
      stage: STAGES.PUP,
      score: 0
    };
  }

  const problems = [];
  const wins = [];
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

  const bounded = Math.max(0, Math.min(100, score));
  const stage = stageForScore(bounded, metrics, config);

  return {
    mood: moodForScore(bounded, ciFailed),
    stage,
    score: bounded,
    wins,
    problems,
    message: summaryForMood(moodForScore(bounded, ciFailed))
  };
}

function stageForScore(score, metrics, config) {
  const docsFresh = (metrics.docsCommitsStale ?? 9999) <= 40;
  const highCoverage = typeof metrics.coverage === "number" && metrics.coverage >= config.highCoverageGoal;

  if (score >= 90 && highCoverage && docsFresh) {
    return STAGES.ASCENDED;
  }
  if (score >= 75 && highCoverage) {
    return STAGES.INFERNAL;
  }
  if (score >= 60) {
    return STAGES.GATEKEEPER;
  }
  if (score >= 40) {
    return STAGES.SENTINEL;
  }
  return STAGES.PUP;
}

function moodForScore(score, ciFailed) {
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

function summaryForMood(mood) {
  if (mood === "calm") return "CIberus is calm. The gates are secure.";
  if (mood === "alert") return "One head is watching. Tighten quality signals.";
  if (mood === "worried") return "Two heads are growling. Health is slipping.";
  if (mood === "angry") return "All heads are awake. The build has fallen.";
  return "CIberus is suffering. Restore the ritual.";
}
