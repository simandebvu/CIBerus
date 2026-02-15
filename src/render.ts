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
// Animation System - Each creature has multiple frames
// ---------------------------------------------------------------------------

export interface CreatureFrame {
  lines: string[];
  colors?: ColorName[]; // Per-line color overrides
}

export interface AnimatedCreature {
  frames: CreatureFrame[];
  frameDelay?: number; // ms between frames (optional)
}

// ---------------------------------------------------------------------------
// Mythic Theme - Beautiful detailed creatures with animations
// ---------------------------------------------------------------------------

// Eyes for different moods
const EYES = {
  calm: {
    open: "◕‿◕",
    half: "◔‿◔",
    closed: "─‿─"
  },
  alert: {
    open: "◕_◕",
    half: "◔_◔",
    closed: "─_─"
  },
  worried: {
    open: "•́_•̀",
    half: "·́_·̀",
    closed: "─́_─̀"
  },
  angry: {
    open: "◉益◉",
    half: "◉益◉",
    closed: "◉益◉"
  },
  critical: {
    open: "✖_✖",
    half: "✕_✕",
    closed: "✖_✖"
  }
};

// Mythic Pup - Young guardian learning its duties
const MYTHIC_PUP_FRAMES: CreatureFrame[] = [
  {
    lines: [
      "        ✧                    ",
      "      ╭─────╮               ",
      "     █▀ {E} ▀█              ",
      "     █  ᴖᴖ  █  ♪            ",
      "     █▄ ─  ▄█               ",
      "      ███████                ",
      "      █▒█  █▒█   \\          ",
      "      ▔▔    ▔▔    \\         "
    ]
  },
  {
    lines: [
      "        ✧                    ",
      "      ╭─────╮               ",
      "     █▀ {E} ▀█              ",
      "     █  ᴖᴖ  █               ",
      "     █▄ ─  ▄█               ",
      "      ███████                ",
      "     \\  █▒█  █▒█            ",
      "      \\ ▔▔    ▔▔            "
    ]
  },
  {
    lines: [
      "        ✧                    ",
      "      ╭─────╮               ",
      "     █▀ {E} ▀█  ~           ",
      "     █  ᴖᴖ  █               ",
      "     █▄ ─  ▄█               ",
      "      ███████                ",
      "      █▒█  █▒█              ",
      "      ▔▔    ▔▔              "
    ]
  }
];

// Mythic Sentinel - Two-headed watchful guardian
const MYTHIC_SENTINEL_FRAMES: CreatureFrame[] = [
  {
    lines: [
      "     ✧          ✧            ",
      "   ╭─────╮  ╭─────╮         ",
      "  █▀ {E1} ▀██▀ {E2} ▀█        ",
      "  █  ᴖᴖ  ██  ᴖᴖ  █         ",
      "  █▄ ─  ▄██▄ ─  ▄█         ",
      "   ████▓▓▓▓▓▓▓████          ",
      "     █▓▓▓▓▓▓▓▓▓█            ",
      "     █▒█▒▒▒▒▒█▒█            ",
      "     █▒█      █▒█           ",
      "     ▔▔        ▔▔           "
    ]
  },
  {
    lines: [
      "     ⚡          ✧            ",
      "   ╭─────╮  ╭─────╮         ",
      "  █▀ {E1} ▀██▀ {E2} ▀█        ",
      "  █  ᴖᴖ  ██  ᴖᴖ  █         ",
      "  █▄ ─  ▄██▄ ─  ▄█         ",
      "   ████▓▓▓▓▓▓▓████          ",
      "     █▓▓▓▓▓▓▓▓▓█            ",
      "     █▒█▒▒▒▒▒█▒█            ",
      "     █▒█      █▒█           ",
      "     ▔▔        ▔▔           "
    ]
  }
];

// Mythic Gatekeeper - Three-headed protector of the gates
const MYTHIC_GATEKEEPER_FRAMES: CreatureFrame[] = [
  {
    lines: [
      "   ✧       ⚡       ✧         ",
      "  ╭────╮ ╭─────╮ ╭────╮    ",
      " █▀{E1}▀█▀{E2}▀█▀{E3}▀█   ",
      " █ ᴖᴖ █ ᴖᴖ █ ᴖᴖ █    ",
      " █▄ ─ ▄█▄ ─ ▄█▄ ─ ▄█   ",
      "  ██▓▓▓▓▓▓▓▓▓▓▓▓▓▓██     ",
      "    █▓▓▓▓▓▓▓▓▓▓▓▓▓█       ",
      "    █▓▓▓▓▓▓▓▓▓▓▓▓▓█       ",
      "    █▒█▒▒▒▒▒▒▒▒█▒█        ",
      "    █▒█   ██   █▒█        ",
      "   ▔▔▔   ▔▔▔▔   ▔▔▔       ",
      "  ══════════════════       "
    ]
  },
  {
    lines: [
      "   ⚡       ✧       ⚡         ",
      "  ╭────╮ ╭─────╮ ╭────╮    ",
      " █▀{E1}▀█▀{E2}▀█▀{E3}▀█   ",
      " █ ᴖᴖ █ ᴖᴖ █ ᴖᴖ █    ",
      " █▄ ─ ▄█▄ ─ ▄█▄ ─ ▄█   ",
      "  ██▓▓▓▓▓▓▓▓▓▓▓▓▓▓██     ",
      "    █▓▓▓▓▓▓▓▓▓▓▓▓▓█       ",
      "    █▓▓▓▓▓▓▓▓▓▓▓▓▓█       ",
      "    █▒█▒▒▒▒▒▒▒▒█▒█        ",
      "    █▒█   ██   █▒█        ",
      "   ▔▔▔   ▔▔▔▔   ▔▔▔       ",
      "  ══════════════════       "
    ]
  }
];

// Mythic Infernal - Powerful three-headed beast with flames
const MYTHIC_INFERNAL_FRAMES: CreatureFrame[] = [
  {
    lines: [
      "    ⢰⢾⣿     ⣿⢷⡆     ⢰⣾⣿       ",
      "   ✧       ⚡       ✧        ",
      "  ╭────╮ ╭─────╮ ╭────╮   ",
      " █▛{E1}▜█▛{E2}▜█▛{E3}▜█  ",
      " █ ᴖᴖ █ ᴖᴖ █ ᴖᴖ █   ",
      " █▄ ⩷ ▄█▄ ⩷ ▄█▄ ⩷ ▄█  ",
      "  ██▓══════════════▓██    ",
      "    █▓▓▓▓▓▓▓▓▓▓▓▓▓█      ",
      "    █▓▓▓████████▓▓▓█      ",
      "    █▓▓█▒▒▒▒▒▒▒▒█▓▓█      ",
      "    █▒█▒▒   ▒▒▒█▒█▒█      ",
      "   ▔▔▔▔     ▔▔▔▔▔▔▔       ",
      " ═══════════════════════   "
    ]
  },
  {
    lines: [
      "    ⣾⢷⡆     ⢰⣾⣿     ⣿⢾⡄       ",
      "   ⚡       ✧       ⚡        ",
      "  ╭────╮ ╭─────╮ ╭────╮   ",
      " █▛{E1}▜█▛{E2}▜█▛{E3}▜█  ",
      " █ ᴖᴖ █ ᴖᴖ █ ᴖᴖ █   ",
      " █▄ ⩷ ▄█▄ ⩷ ▄█▄ ⩷ ▄█  ",
      "  ██▓══════════════▓██    ",
      "    █▓▓▓▓▓▓▓▓▓▓▓▓▓█      ",
      "    █▓▓▓████████▓▓▓█      ",
      "    █▓▓█▒▒▒▒▒▒▒▒█▓▓█      ",
      "    █▒█▒▒   ▒▒▒█▒█▒█      ",
      "   ▔▔▔▔     ▔▔▔▔▔▔▔       ",
      " ═══════════════════════   "
    ]
  },
  {
    lines: [
      "    ⢰⣾⣿     ⣿⢾⡄     ⢰⢾⣿       ",
      "   ✧       ⚡       ✧        ",
      "  ╭────╮ ╭─────╮ ╭────╮   ",
      " █▛{E1}▜█▛{E2}▜█▛{E3}▜█  ",
      " █ ᴖᴖ █ ᴖᴖ █ ᴖᴖ █   ",
      " █▄ ⩷ ▄█▄ ⩷ ▄█▄ ⩷ ▄█  ",
      "  ██▓══════════════▓██    ",
      "    █▓▓▓▓▓▓▓▓▓▓▓▓▓█      ",
      "    █▓▓▓████████▓▓▓█      ",
      "    █▓▓█▒▒▒▒▒▒▒▒█▓▓█      ",
      "    █▒█▒▒   ▒▒▒█▒█▒█      ",
      "   ▔▔▔▔     ▔▔▔▔▔▔▔       ",
      " ═══════════════════════   "
    ]
  }
];

// Mythic Ascended - Supreme three-headed guardian with divine aura
const MYTHIC_ASCENDED_FRAMES: CreatureFrame[] = [
  {
    lines: [
      "              ★              ",
      "  ⢠⣴⣿   ✧   ⚡   ✧   ⣿⣦⡄  ",
      " ⢸⣿⣿ ╭───╮╭────╮╭───╮ ⣿⣿⡇ ",
      " ⢸⣿⣿█▛{E1}▜█▛{E2}▜█▛{E3}▜█⣿⣿⡇",
      " ⢹⣿⣿█ᴖᴖ█ ᴖᴖ █ ᴖᴖ█⣿⣿⡏ ",
      "  ⢹⣿█▄⩷▄█▄ ⩷ ▄█▄⩷▄█⣿⡏  ",
      "   ⢻  ██▓═════════▓██  ⡟   ",
      " ░░░░ █▓▓▓▓▓▓▓▓▓▓▓▓█ ░░░░ ",
      " ░░░░ █▓▓▓████████▓▓█ ░░░░ ",
      " ░░░░ █▓▓█▒▒▒▒▒▒▒▒█▓█ ░░░░ ",
      " ░░░░ █▒█▒▒  ▒▒  ▒▒█▒█ ░░░░",
      " ░░░ ▔▔▔▔    ▔▔    ▔▔▔▔░░░ ",
      " ░░═══════════════════════░░",
      "    ═══════════════════════ "
    ]
  },
  {
    lines: [
      "              ⭐              ",
      "  ⢠⣴⣿   ⚡   ✧   ⚡   ⣿⣦⡄  ",
      " ⢸⣿⣿ ╭───╮╭────╮╭───╮ ⣿⣿⡇ ",
      " ⢸⣿⣿█▛{E1}▜█▛{E2}▜█▛{E3}▜█⣿⣿⡇",
      " ⢹⣿⣿█ᴖᴖ█ ᴖᴖ █ ᴖᴖ█⣿⣿⡏ ",
      "  ⢹⣿█▄⩷▄█▄ ⩷ ▄█▄⩷▄█⣿⡏  ",
      "   ⢻  ██▓═════════▓██  ⡟   ",
      " ░░░░ █▓▓▓▓▓▓▓▓▓▓▓▓█ ░░░░ ",
      " ░░░░ █▓▓▓████████▓▓█ ░░░░ ",
      " ░░░░ █▓▓█▒▒▒▒▒▒▒▒█▓█ ░░░░ ",
      " ░░░░ █▒█▒▒  ▒▒  ▒▒█▒█ ░░░░",
      " ░░░ ▔▔▔▔    ▔▔    ▔▔▔▔░░░ ",
      " ░░═══════════════════════░░",
      "    ═══════════════════════ "
    ]
  }
];

const MYTHIC_ANIMATIONS: Record<Stage, CreatureFrame[]> = {
  "Pup": MYTHIC_PUP_FRAMES,
  "Sentinel": MYTHIC_SENTINEL_FRAMES,
  "Gatekeeper": MYTHIC_GATEKEEPER_FRAMES,
  "Infernal Guardian": MYTHIC_INFERNAL_FRAMES,
  "Ascended Cerberus": MYTHIC_ASCENDED_FRAMES
};

function getMythicCreature(stage: Stage, mood: Mood, frame: number): CreatureFrame {
  const frames = MYTHIC_ANIMATIONS[stage] || MYTHIC_ANIMATIONS.Pup;
  const selectedFrame = frames[frame % frames.length];
  if (!selectedFrame) return { lines: ["[CIberus]"] };

  const eyes = EYES[mood] || EYES.calm;
  const eyeState = frame % 3 === 1 ? eyes.half : (frame % 6 === 5 ? eyes.closed : eyes.open);

  const processedLines = selectedFrame.lines.map(line =>
    line
      .replace("{E}", eyeState)
      .replace("{E1}", eyeState)
      .replace("{E2}", eyeState)
      .replace("{E3}", eyeState)
  );

  const result: CreatureFrame = { lines: processedLines };
  if (selectedFrame.colors) {
    result.colors = selectedFrame.colors;
  }
  return result;
}

// ---------------------------------------------------------------------------
// Minimal theme - clean elegant designs with subtle animations
// ---------------------------------------------------------------------------

const MINIMAL_PUP_FRAMES: CreatureFrame[] = [
  {
    lines: [
      "    /\\_/\\     ",
      "   ( {E} )    ",
      "    > ^ <     ",
      "    /| |\\     ",
      "   (_| |_)    "
    ]
  },
  {
    lines: [
      "    /\\_/\\     ",
      "   ( {E} )    ",
      "    > ^ <     ",
      "   \\ /| |\\    ",
      "    \\(_| |_)  "
    ]
  }
];

const MINIMAL_SENTINEL_FRAMES: CreatureFrame[] = [
  {
    lines: [
      "   /\\_/\\  /\\_/\\   ",
      "  ( {E1} )( {E2} )  ",
      "   > ^ <  > ^ <   ",
      "    \\|  \\/  |/    ",
      "     |______|     "
    ]
  }
];

const MINIMAL_GATEKEEPER_FRAMES: CreatureFrame[] = [
  {
    lines: [
      "  /\\_/\\  /\\_/\\  /\\_/\\  ",
      " ( {E1} )( {E2} )( {E3} ) ",
      "  > ^ <  > ^ <  > ^ <  ",
      "   \\|   \\/   \\/   |/   ",
      "    |______________|   ",
      "    /|    ||    |\\     "
    ]
  }
];

const MINIMAL_INFERNAL_FRAMES: CreatureFrame[] = [
  {
    lines: [
      "    ~  ~  ~  ~  ~     ",
      "  /\\_/\\  /\\_/\\  /\\_/\\  ",
      " ( {E1} )( {E2} )( {E3} ) ",
      "  > ^ <  > ^ <  > ^ <  ",
      "   \\\\    ||    //      ",
      "    \\\\===||===//       ",
      "     ============      "
    ]
  }
];

const MINIMAL_ASCENDED_FRAMES: CreatureFrame[] = [
  {
    lines: [
      "       *   *   *       ",
      "    ~  ~  ~  ~  ~  ~   ",
      "  /\\_/\\  /\\_/\\  /\\_/\\  ",
      " ( {E1} )( {E2} )( {E3} ) ",
      "  > ^ <  > ^ <  > ^ <  ",
      "   \\\\    ||    //      ",
      "    \\\\===||===//       ",
      "   ==================  "
    ]
  }
];

const MINIMAL_ANIMATIONS: Record<Stage, CreatureFrame[]> = {
  "Pup": MINIMAL_PUP_FRAMES,
  "Sentinel": MINIMAL_SENTINEL_FRAMES,
  "Gatekeeper": MINIMAL_GATEKEEPER_FRAMES,
  "Infernal Guardian": MINIMAL_INFERNAL_FRAMES,
  "Ascended Cerberus": MINIMAL_ASCENDED_FRAMES
};

function eyesForMood(mood: Mood, frame: number): string {
  const baseEyes = {
    calm: "o.o",
    alert: "o_o",
    worried: "-_-",
    angry: "O_O",
    critical: "x_x"
  };
  const eye = baseEyes[mood] || "o.o";
  // Blink effect
  if (frame % 6 === 5) return eye.replace(/[ox.O]/gi, "-");
  return eye;
}

function getMinimalCreature(stage: Stage, mood: Mood, frame: number): CreatureFrame {
  const frames = MINIMAL_ANIMATIONS[stage] || MINIMAL_ANIMATIONS.Pup;
  const selectedFrame = frames[frame % frames.length];
  if (!selectedFrame) return { lines: ["[CIberus]"] };

  const eyes = eyesForMood(mood, frame);

  const processedLines = selectedFrame.lines.map(line =>
    line
      .replace("{E}", eyes)
      .replace("{E1}", eyes)
      .replace("{E2}", eyes)
      .replace("{E3}", eyes)
  );

  return { lines: processedLines };
}

// ---------------------------------------------------------------------------
// Corporate theme - professional status indicators
// ---------------------------------------------------------------------------

function iconForMood(mood: Mood, frame: number): string {
  const icons = {
    calm: ["✓✓", "✓✓"],
    alert: ["!!", "!!"],
    worried: ["??", "??"],
    angry: ["XX", "XX"],
    critical: ["--", "──"]
  };
  const iconFrames = icons[mood] || icons.calm;
  const icon = iconFrames[frame % iconFrames.length];
  return icon || "OK";
}

function getCorporateCreature(stage: Stage, mood: Mood, frame: number): CreatureFrame {
  const icon = iconForMood(mood, frame);

  const templates: Record<Stage, string[]> = {
    "Pup": [
      "  ┌─────────────┐",
      "  │   [{icon}]   │",
      "  │   CIberus    │",
      "  └─────────────┘"
    ],
    "Sentinel": [
      "  ┌──────────────────┐",
      "  │  [{i1}] [{i2}]   │",
      "  │     CIberus       │",
      "  └──────────────────┘"
    ],
    "Gatekeeper": [
      "  ┌─────────────────────────┐",
      "  │  [{i1}] [{i2}] [{i3}]   │",
      "  │        CIberus           │",
      "  └─────────────────────────┘"
    ],
    "Infernal Guardian": [
      "  ╔═════════════════════════╗",
      "  ║  [{i1}] [{i2}] [{i3}]   ║",
      "  ║      CIberus v2         ║",
      "  ║     ELEVATED MODE       ║",
      "  ╚═════════════════════════╝"
    ],
    "Ascended Cerberus": [
      "  ╔═══════════════════════════╗",
      "  ║ ★ [{i1}] [{i2}] [{i3}] ★ ║",
      "  ║       CIberus PRIME       ║",
      "  ║      ALL GATES SECURE     ║",
      "  ╚═══════════════════════════╝"
    ]
  };

  const template = templates[stage] || templates.Pup;
  const processedLines = template.map(line =>
    line
      .replace("{icon}", icon)
      .replace("{i1}", icon)
      .replace("{i2}", icon)
      .replace("{i3}", icon)
  );

  return { lines: processedLines };
}

// ---------------------------------------------------------------------------
// Chaos theme - glitchy corrupted versions
// ---------------------------------------------------------------------------

function seededRandom(seed: number): () => number {
  let t = (seed | 0) + 0x6D2B79F5;
  return function () {
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const GLITCH_CHARS = "⣿⣷⢾⢰⣆⡀⡄⓿▓▒░█╋╳═║";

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

function getChaosCreature(stage: Stage, mood: Mood, frame: number): CreatureFrame {
  const base = getMythicCreature(stage, mood, frame);
  const intensityMap: Record<Mood, number> = {
    calm: 0.05,
    alert: 0.1,
    worried: 0.18,
    angry: 0.3,
    critical: 0.45
  };
  const intensity = intensityMap[mood] || 0.05;

  let seed = frame;
  for (const ch of stage + mood) seed = ((seed << 5) - seed + ch.charCodeAt(0)) | 0;
  const rng = seededRandom(seed);

  const corrupted = base.lines.map(line => corruptLine(line, rng, intensity));

  if (mood === "angry" || mood === "critical") {
    const border = mood === "critical" ? "╳╳" : "╳";
    return {
      lines: corrupted.map(line => border + line + border)
    };
  }

  return { lines: corrupted };
}

// ---------------------------------------------------------------------------
// Main API - Get creature art with animation support
// ---------------------------------------------------------------------------

export interface CreatureArtOptions {
  theme: Theme;
  stage: Stage;
  mood: Mood;
  frame?: number; // Animation frame index
  withFrame?: boolean; // Add decorative frame around creature
}

export function getCreatureArt(
  theme: Theme,
  stage: Stage,
  mood: Mood,
  frame: number = 0
): string[] {
  let creature: CreatureFrame;

  switch (theme) {
    case "minimal":
      creature = getMinimalCreature(stage, mood, frame);
      break;
    case "corporate":
      creature = getCorporateCreature(stage, mood, frame);
      break;
    case "chaos":
      creature = getChaosCreature(stage, mood, frame);
      break;
    default:
      creature = getMythicCreature(stage, mood, frame);
  }

  return creature.lines;
}

// For dashboard: get creature with frame support
export function getCreatureFrame(
  theme: Theme,
  stage: Stage,
  mood: Mood,
  frame: number = 0
): CreatureFrame {
  switch (theme) {
    case "minimal":
      return getMinimalCreature(stage, mood, frame);
    case "corporate":
      return getCorporateCreature(stage, mood, frame);
    case "chaos":
      return getChaosCreature(stage, mood, frame);
    default:
      return getMythicCreature(stage, mood, frame);
  }
}

// ---------------------------------------------------------------------------
// Decorative Box Frames
// ---------------------------------------------------------------------------

export function wrapInFrame(lines: string[], stage: Stage, theme: Theme): string[] {
  const maxWidth = Math.max(...lines.map(l => l.length));
  const stageLabel = stage;

  if (theme === "corporate") {
    return [
      "╭" + "─".repeat(maxWidth + 2) + "╮",
      "│ " + stageLabel.padEnd(maxWidth) + " │",
      "├" + "─".repeat(maxWidth + 2) + "┤",
      ...lines.map(l => "│ " + l.padEnd(maxWidth) + " │"),
      "╰" + "─".repeat(maxWidth + 2) + "╯"
    ];
  }

  if (theme === "chaos") {
    return [
      "╔" + "═".repeat(maxWidth + 2) + "╗",
      "║ " + stageLabel.padEnd(maxWidth) + " ║",
      "╠" + "═".repeat(maxWidth + 2) + "╣",
      ...lines.map(l => "║ " + l.padEnd(maxWidth) + " ║"),
      "╚" + "═".repeat(maxWidth + 2) + "╝"
    ];
  }

  // Mythic and minimal use simple frame
  return [
    "┌─ " + stageLabel + " " + "─".repeat(Math.max(0, maxWidth - stageLabel.length - 2)) + "┐",
    ...lines.map(l => "│ " + l.padEnd(maxWidth) + " │"),
    "└" + "─".repeat(maxWidth + 2) + "┘"
  ];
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
  if (theme === "chaos") return "C̷I̶b̷e̸r̵u̸s̷";
  return "CIberus";
}

// ---------------------------------------------------------------------------
// Score bar
// ---------------------------------------------------------------------------

function scoreBar(score: number): string {
  const filled = Math.round(score / 5);
  const empty = 20 - filled;
  const bar = "█".repeat(filled) + "░".repeat(empty);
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
  const art = getCreatureArt(theme, state.stage, state.mood, 0);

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
