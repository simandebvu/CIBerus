import type { Metrics } from "./metrics.js";
import type { State, Mood, Stage } from "./state.js";
import type { Config, Theme } from "./config.js";

const RESET = "\x1b[0m";
const BOLD = "\x1b[1m";

type ColorName = "red" | "yellow" | "green" | "cyan" | "dim" | "magenta" | "white"
  | "brightRed" | "brightYellow" | "brightGreen" | "brightCyan" | "brightMagenta";

const COLOR: Record<ColorName, string> = {
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  green: "\x1b[32m",
  cyan: "\x1b[36m",
  dim: "\x1b[2m",
  magenta: "\x1b[35m",
  white: "\x1b[37m",
  brightRed: "\x1b[91m",
  brightYellow: "\x1b[93m",
  brightGreen: "\x1b[92m",
  brightCyan: "\x1b[96m",
  brightMagenta: "\x1b[95m"
};

function colorize(text: string, color: ColorName): string {
  return `${COLOR[color] || ""}${text}${RESET}`;
}

function bold(text: string): string {
  return `${BOLD}${text}${RESET}`;
}

// ---------------------------------------------------------------------------
// Mythic theme – Template Composition System
// Body templates with {FACE}, {EARS}, {SNOUT}, {AURA} tokens swapped per mood
// ---------------------------------------------------------------------------

interface MoodParts {
  eyes: string;
  mouth: string;
  aura: string;
  flame: string;
  snout: string;
}

const MOOD_PARTS: Record<Mood, MoodParts> = {
  calm: {
    eyes: "\u25D5\u203F\u25D5",      // ◕‿◕
    mouth: "\u2500",                   // ─  (closed)
    aura: "\u2727",                    // ✧
    flame: " ",
    snout: "\u1D16\u1D16",            // ᴖᴖ
  },
  alert: {
    eyes: "\u25D5_\u25D5",            // ◕_◕
    mouth: "\u2500",                   // ─
    aura: "\u26A1",                    // ⚡
    flame: " ",
    snout: "\u1D16\u1D16",
  },
  worried: {
    eyes: "\u2022\u0300_\u2022\u0301", // •̀_•́
    mouth: "\u2243",                   // ≃  (grimace)
    aura: " ",
    flame: " ",
    snout: "\u1D16\u1D16",
  },
  angry: {
    eyes: "\u25C9_\u25C9",            // ◉_◉
    mouth: "\u2A37",                   // ⩷  (snarl)
    aura: "\u2727",                    // ✧
    flame: "\u28B0\u28BE\u28FF\u28F7\u28C6",  // ⢰⢾⣿⣷⣆  braille flames
    snout: "\u1D16\u1D16",
  },
  critical: {
    eyes: "\u2716_\u2716",            // ✖_✖
    mouth: "~",
    aura: " ",
    flame: "\u28B0\u28BE\u28FF\u28F7\u28C6",
    snout: "  ",
  }
};

// --- Stage 1: Pup (~8 lines, ~25 wide) ---
const PUP_BODY = [
  "       {AURA}              ",
  "      \u250C\u2500\u2500\u2500\u2500\u2500\u2510           ",
  "     \u2588\u2580 {EYES} \u2580\u2588          ",
  "     \u2588  {SNOUT}  \u2588          ",
  "     \u2588\u2584 {MOUTH}  \u2584\u2588          ",
  "      \u2588\u2588\u2588\u2588\u2588\u2588\u2588            ",
  "      \u2588\u2592\u2588  \u2588\u2592\u2588            ",
  "      \u2584\u2584    \u2584\u2584             "
];

// --- Stage 2: Sentinel (~10 lines, ~35 wide) ---
const SENTINEL_BODY = [
  "     {AURA}          {AURA}         ",
  "    \u250C\u2500\u2500\u2500\u2500\u2500\u2510    \u250C\u2500\u2500\u2500\u2500\u2500\u2510       ",
  "   \u2588\u2580 {EYES} \u2580\u2588  \u2588\u2580 {EYES} \u2580\u2588      ",
  "   \u2588  {SNOUT}  \u2588  \u2588  {SNOUT}  \u2588      ",
  "   \u2588\u2584 {MOUTH}  \u2584\u2588  \u2588\u2584 {MOUTH}  \u2584\u2588      ",
  "    \u2588\u2588\u2588\u2588\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2588\u2588\u2588\u2588       ",
  "      \u2588\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2588         ",
  "      \u2588\u2592\u2588\u2592\u2592\u2592\u2592\u2592\u2592\u2588\u2592\u2588         ",
  "      \u2588\u2592\u2588      \u2588\u2592\u2588         ",
  "      \u2584\u2584        \u2584\u2584          "
];

// --- Stage 3: Gatekeeper (~12 lines, ~42 wide) ---
const GATEKEEPER_BODY = [
  "    {AURA}        {AURA}        {AURA}          ",
  "   \u250C\u2500\u2500\u2500\u2500\u2510  \u250C\u2500\u2500\u2500\u2500\u2500\u2510  \u250C\u2500\u2500\u2500\u2500\u2510        ",
  "  \u2588\u2580 {EYES} \u2580\u2588\u2580 {EYES} \u2580\u2588\u2580 {EYES} \u2580\u2588       ",
  "  \u2588  {SNOUT}  \u2588  {SNOUT}  \u2588  {SNOUT}  \u2588       ",
  "  \u2588\u2584 {MOUTH}  \u2584\u2588\u2584 {MOUTH}  \u2584\u2588\u2584 {MOUTH}  \u2584\u2588       ",
  "   \u2588\u2588\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2588\u2588        ",
  "     \u2588\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2588          ",
  "     \u2588\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2588          ",
  "     \u2588\u2592\u2588\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2588\u2592\u2588          ",
  "     \u2588\u2592\u2588    \u2588\u2588    \u2588\u2592\u2588          ",
  "    \u2584\u2584\u2584    \u2584\u2584\u2584\u2584    \u2584\u2584\u2584          ",
  "   \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550         "
];

// --- Stage 4: Infernal Guardian (~13 lines, ~48 wide) ---
const INFERNAL_BODY = [
  "     {FLAME}     {FLAME}     {FLAME}              ",
  "    {AURA}        {AURA}        {AURA}             ",
  "   \u250C\u2500\u2500\u2500\u2500\u2510  \u250C\u2500\u2500\u2500\u2500\u2500\u2510  \u250C\u2500\u2500\u2500\u2500\u2510           ",
  "  \u2588\u259B {EYES} \u259C\u2588\u259B {EYES} \u259C\u2588\u259B {EYES} \u259C\u2588          ",
  "  \u2588  {SNOUT}  \u2588  {SNOUT}  \u2588  {SNOUT}  \u2588          ",
  "  \u2588\u2584 {MOUTH}  \u2584\u2588\u2584 {MOUTH}  \u2584\u2588\u2584 {MOUTH}  \u2584\u2588          ",
  "   \u2588\u2588\u2593\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2593\u2588\u2588           ",
  "     \u2588\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2588             ",
  "     \u2588\u2593\u2593\u2593\u2593\u2588\u2588\u2588\u2588\u2588\u2588\u2593\u2593\u2593\u2593\u2588             ",
  "     \u2588\u2593\u2593\u2588\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2588\u2593\u2593\u2588             ",
  "     \u2588\u2592\u2588\u2592\u2592    \u2592\u2592\u2588\u2592\u2592\u2588\u2592\u2588             ",
  "    \u2584\u2584\u2584\u2584      \u2584\u2584\u2584\u2584\u2584\u2584\u2584              ",
  "  \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550            "
];

// --- Stage 5: Ascended Cerberus (~14 lines, ~52 wide) ---
const ASCENDED_BODY = [
  "               {AURA}                            ",
  "   \u28E0\u28F4\u28FF\u28FF    {AURA}  {AURA}  {AURA}    \u28FF\u28FF\u28E6\u28C4              ",
  "  \u28F8\u28FF\u28FF\u28FF  \u250C\u2500\u2500\u2500\u2510\u250C\u2500\u2500\u2500\u2500\u2500\u2510\u250C\u2500\u2500\u2500\u2510  \u28FF\u28FF\u28FF\u28C7             ",
  "  \u28F8\u28FF\u28FF  \u2588\u259B {EYES} \u259C\u2588\u259B {EYES} \u259C\u2588\u259B {EYES} \u259C\u2588  \u28FF\u28FF\u28C7            ",
  "  \u28F9\u28FF\u28FF  \u2588  {SNOUT}  \u2588  {SNOUT}  \u2588  {SNOUT}  \u2588  \u28FF\u28FF\u28CF            ",
  "   \u28F9\u28FF  \u2588\u2584 {MOUTH}  \u2584\u2588\u2584 {MOUTH}  \u2584\u2588\u2584 {MOUTH}  \u2584\u2588  \u28FF\u28CF             ",
  "    \u28B9   \u2588\u2588\u2593\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2593\u2588\u2588   \u28CF              ",
  "  \u2591\u2591\u2591\u2591\u2591 \u2588\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2593\u2588 \u2591\u2591\u2591\u2591\u2591            ",
  "  \u2591\u2591\u2591\u2591\u2591 \u2588\u2593\u2593\u2593\u2593\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2593\u2593\u2593\u2593\u2588 \u2591\u2591\u2591\u2591\u2591            ",
  "  \u2591\u2591\u2591\u2591\u2591 \u2588\u2593\u2593\u2588\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2588\u2593\u2593\u2588 \u2591\u2591\u2591\u2591\u2591            ",
  "  \u2591\u2591\u2591\u2591\u2591 \u2588\u2592\u2588\u2592\u2592   \u2592\u2592   \u2592\u2592\u2588\u2592\u2588 \u2591\u2591\u2591\u2591\u2591            ",
  "  \u2591\u2591\u2591\u2591 \u2584\u2584\u2584\u2584     \u2584\u2584     \u2584\u2584\u2584\u2584 \u2591\u2591\u2591\u2591            ",
  "  \u2591\u2591 \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 \u2591\u2591            ",
  "     \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550               "
];

const MYTHIC_BODIES: Record<Stage, string[]> = {
  "Pup": PUP_BODY,
  "Sentinel": SENTINEL_BODY,
  "Gatekeeper": GATEKEEPER_BODY,
  "Infernal Guardian": INFERNAL_BODY,
  "Ascended Cerberus": ASCENDED_BODY
};

function composeMythicArt(stage: Stage, mood: Mood): string[] {
  const body = MYTHIC_BODIES[stage] || MYTHIC_BODIES.Pup;
  const parts = MOOD_PARTS[mood] || MOOD_PARTS.calm;
  return body.map(line =>
    line
      .replace(/\{EYES\}/g, parts.eyes)
      .replace(/\{MOUTH\}/g, parts.mouth)
      .replace(/\{SNOUT\}/g, parts.snout)
      .replace(/\{AURA\}/g, parts.aura)
      .replace(/\{FLAME\}/g, parts.flame)
  );
}

// ---------------------------------------------------------------------------
// Minimal theme – clean ASCII, slight polish
// ---------------------------------------------------------------------------

interface ThemeArt {
  _default: string[];
}

const MINIMAL_ART: Record<Stage, ThemeArt> = {
  "Pup": {
    _default: [
      "   /\\_/\\   ",
      "  ( {eyes} )  ",
      "   > ^ <   ",
      "   /| |\\   ",
      "  (_| |_)  "
    ]
  },
  "Sentinel": {
    _default: [
      "  /\\_/\\  /\\_/\\  ",
      " ( {e1} )( {e2} ) ",
      "  > ^ <  > ^ <  ",
      "   \\|  \\/  |/   ",
      "    |______|    "
    ]
  },
  "Gatekeeper": {
    _default: [
      " /\\_/\\  /\\_/\\  /\\_/\\ ",
      "( {e1} )( {e2} )( {e3} )",
      " > ^ <  > ^ <  > ^ < ",
      "  \\|   \\/   \\/   |/  ",
      "   |______________|  ",
      "   /|    ||    |\\    "
    ]
  },
  "Infernal Guardian": {
    _default: [
      "   ~  ~  ~  ~  ~    ",
      " /\\_/\\  /\\_/\\  /\\_/\\ ",
      "( {e1} )( {e2} )( {e3} )",
      " > ^ <  > ^ <  > ^ < ",
      "  \\\\    ||    //     ",
      "   \\\\===||===//      ",
      "    ============     "
    ]
  },
  "Ascended Cerberus": {
    _default: [
      "      *   *   *      ",
      "   ~  ~  ~  ~  ~  ~  ",
      " /\\_/\\  /\\_/\\  /\\_/\\ ",
      "( {e1} )( {e2} )( {e3} )",
      " > ^ <  > ^ <  > ^ < ",
      "  \\\\    ||    //     ",
      "   \\\\===||===//      ",
      "  ==================  "
    ]
  }
};

// ---------------------------------------------------------------------------
// Corporate theme – status-indicator style
// ---------------------------------------------------------------------------

const CORPORATE_ART: Record<Stage, ThemeArt> = {
  "Pup": {
    _default: [
      "  \u250C\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2510",
      "  \u2502   [{icon}]   \u2502",
      "  \u2502   CIberus    \u2502",
      "  \u2514\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2518"
    ]
  },
  "Sentinel": {
    _default: [
      "  \u250C\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2510",
      "  \u2502  [{i1}] [{i2}]   \u2502",
      "  \u2502     CIberus       \u2502",
      "  \u2514\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2518"
    ]
  },
  "Gatekeeper": {
    _default: [
      "  \u250C\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2510",
      "  \u2502  [{i1}] [{i2}] [{i3}]   \u2502",
      "  \u2502        CIberus           \u2502",
      "  \u2514\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2518"
    ]
  },
  "Infernal Guardian": {
    _default: [
      "  \u2554\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2557",
      "  \u2551  [{i1}] [{i2}] [{i3}]   \u2551",
      "  \u2551      CIberus v2         \u2551",
      "  \u2551     ELEVATED MODE       \u2551",
      "  \u255A\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u255D"
    ]
  },
  "Ascended Cerberus": {
    _default: [
      "  \u2554\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2557",
      "  \u2551 \u2605 [{i1}] [{i2}] [{i3}] \u2605 \u2551",
      "  \u2551       CIberus PRIME       \u2551",
      "  \u2551      ALL GATES SECURE     \u2551",
      "  \u255A\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u255D"
    ]
  }
};

// ---------------------------------------------------------------------------
// Chaos theme – procedurally corrupt mythic art with seeded PRNG
// ---------------------------------------------------------------------------

function seededRandom(seed: number): () => number {
  // Simple mulberry32 PRNG for deterministic output
  let t = (seed | 0) + 0x6D2B79F5;
  return function () {
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const GLITCH_CHARS = "\u28FF\u28F7\u28BE\u28B0\u28C6\u28E0\u28F4\u2593\u2592\u2591\u2588\u254B\u2573\u2501\u2503";

function corruptLine(line: string, rng: () => number, intensity: number): string {
  const chars = [...line];
  for (let i = 0; i < chars.length; i++) {
    const char = chars[i];
    if (char && rng() < intensity && char !== " ") {
      const glitchChar = GLITCH_CHARS[Math.floor(rng() * GLITCH_CHARS.length)];
      if (glitchChar) {
        chars[i] = glitchChar;
      }
    }
  }
  return chars.join("");
}

function getChaosArt(stage: Stage, mood: Mood): string[] {
  // Get the mythic art as a base
  const base = composeMythicArt(stage, mood);
  // Intensity scales with mood severity
  const intensityMap: Record<Mood, number> = {
    calm: 0.05,
    alert: 0.1,
    worried: 0.18,
    angry: 0.3,
    critical: 0.45
  };
  const intensity = intensityMap[mood] || 0.05;
  // Seed from stage + mood so watch mode stays stable
  let seed = 0;
  for (const ch of stage + mood) seed = ((seed << 5) - seed + ch.charCodeAt(0)) | 0;
  const rng = seededRandom(seed);

  const corrupted = base.map(line => corruptLine(line, rng, intensity));

  // Add border corruption for angry/critical
  if (mood === "angry" || mood === "critical") {
    const border = mood === "critical" ? "\u2573\u2573" : "\u2573";
    return corrupted.map(line => border + line + border);
  }
  return corrupted;
}

// ---------------------------------------------------------------------------
// Lookup helpers
// ---------------------------------------------------------------------------

function eyesForMood(mood: Mood): string {
  if (mood === "calm") return "o.o";
  if (mood === "alert") return "o_o";
  if (mood === "worried") return "-_-";
  if (mood === "angry") return "O_O";
  return "x_x";
}

function iconForMood(mood: Mood): string {
  if (mood === "calm") return "OK";
  if (mood === "alert") return "!!";
  if (mood === "worried") return "??";
  if (mood === "angry") return "XX";
  return "--";
}

function getMythicArt(stage: Stage, mood: Mood): string[] {
  return composeMythicArt(stage, mood);
}

function getMinimalArt(stage: Stage, mood: Mood): string[] {
  const stageArt = MINIMAL_ART[stage];
  if (!stageArt) return ["  [CIberus]  "];
  const template = stageArt._default;
  const eyes = eyesForMood(mood);
  return template.map(line =>
    line
      .replace("{eyes}", eyes)
      .replace("{e1}", eyes)
      .replace("{e2}", eyes)
      .replace("{e3}", eyes)
  );
}

function getCorporateArt(stage: Stage, mood: Mood): string[] {
  const stageArt = CORPORATE_ART[stage];
  if (!stageArt) return ["  [CIberus]  "];
  const template = stageArt._default;
  const icon = iconForMood(mood);
  return template.map(line =>
    line
      .replace("{icon}", icon)
      .replace("{i1}", icon)
      .replace("{i2}", icon)
      .replace("{i3}", icon)
  );
}

function getCreatureArt(theme: Theme, stage: Stage, mood: Mood): string[] {
  switch (theme) {
    case "minimal": return getMinimalArt(stage, mood);
    case "corporate": return getCorporateArt(stage, mood);
    case "chaos": return getChaosArt(stage, mood);
    default: return getMythicArt(stage, mood);
  }
}

// ---------------------------------------------------------------------------
// Color scheme per theme
// ---------------------------------------------------------------------------

function moodColor(mood: Mood, theme: Theme): ColorName {
  if (theme === "corporate") {
    if (mood === "calm") return "green";
    if (mood === "alert") return "yellow";
    return "red";
  }
  if (theme === "chaos") {
    if (mood === "calm") return "brightGreen";
    if (mood === "alert") return "brightYellow";
    if (mood === "worried") return "brightMagenta";
    return "brightRed";
  }
  // mythic + minimal
  if (mood === "calm") return "green";
  if (mood === "alert") return "cyan";
  return "red";
}

function titleForTheme(theme: Theme): string {
  if (theme === "minimal") return "ciberus";
  if (theme === "corporate") return "CIBERUS STATUS REPORT";
  if (theme === "chaos") return "C\u0337I\u0336b\u0337e\u0338r\u0335u\u0338s\u0337";
  return "CIberus";
}

// ---------------------------------------------------------------------------
// Score bar
// ---------------------------------------------------------------------------

function scoreBar(score: number): string {
  const filled = Math.round(score / 5);
  const empty = 20 - filled;
  const bar = "\u2588".repeat(filled) + "\u2591".repeat(empty);
  let barColor: ColorName = "green";
  if (score < 40) barColor = "red";
  else if (score < 70) barColor = "yellow";
  return `  ${colorize(bar, barColor)} ${score}/100`;
}

// ---------------------------------------------------------------------------
// Main render
// ---------------------------------------------------------------------------

export function renderStatus(metrics: Metrics, state: State, config: Config = { ...{} as Config }): string {
  const theme = config.theme || "mythic";
  const color = moodColor(state.mood, theme);
  const art = getCreatureArt(theme, state.stage, state.mood);

  const lines: string[] = [];

  // Title
  lines.push("");
  lines.push(colorize(bold(titleForTheme(theme)), color));
  lines.push("");

  // Creature
  for (const artLine of art) {
    lines.push(colorize(`  ${artLine}`, color));
  }
  lines.push("");

  // Status message
  lines.push(`  ${colorize(state.message, color)}`);
  lines.push("");

  // Stage + score
  lines.push(`  Stage: ${bold(state.stage)}`);
  lines.push(scoreBar(state.score));
  lines.push("");

  // Metrics
  if (metrics.ok) {
    const ciText = metrics.ci.available ? `${metrics.ci.status}/${metrics.ci.conclusion}` : "unavailable";
    const covText = typeof metrics.coverage === "number" ? `${metrics.coverage}%` : "n/a";
    const docText = metrics.docsExists ? `${metrics.docsCommitsStale} commits since ${metrics.docsFile}` : "missing";
    const streakText = metrics.ciHistory?.available ? String(metrics.ciHistory.streak) : "n/a";
    const flakyText = metrics.ciHistory?.available && typeof metrics.ciHistory.flakyTransitions === "number"
      ? String(metrics.ciHistory.flakyTransitions)
      : "n/a";

    const label = theme === "corporate" ? "METRICS" : "Signals";
    lines.push(colorize(`  ${label}`, "dim"));
    lines.push(`  CI:                ${ciText}`);
    lines.push(`  Green streak:      ${streakText}`);
    lines.push(`  Flaky transitions: ${flakyText}`);
    lines.push(`  Coverage:          ${covText}`);
    lines.push(`  Docs freshness:    ${docText}`);
    lines.push(`  Branch:            ${metrics.branch}`);
  }

  if (state.wins?.length) {
    lines.push("");
    lines.push(colorize(theme === "corporate" ? "  PASSING:" : "  Wins:", "green"));
    for (const win of state.wins) {
      lines.push(colorize(`    + ${win}`, "green"));
    }
  }

  if (state.problems?.length) {
    lines.push("");
    lines.push(colorize(theme === "corporate" ? "  ISSUES:" : "  Risks:", "yellow"));
    for (const problem of state.problems) {
      lines.push(colorize(`    - ${problem}`, "yellow"));
    }
  }

  lines.push("");
  lines.push(colorize(`  Updated: ${metrics.ok ? metrics.timestamp : new Date().toISOString()}`, "dim"));
  lines.push("");

  return lines.join("\n");
}
