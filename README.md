# CIberus 🐕‍🔥

![CIberus Banner](./CIBERUS%20Banner.png)

[![CI Status](https://github.com/shingy/CIberus/workflows/CIberus%20Self-Monitor/badge.svg)](https://github.com/shingy/CIberus/actions)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18-green.svg)](https://nodejs.org/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**The three-headed guardian of your pipeline.**

CIberus is a terminal-native DevOps companion that monitors repository health and reflects it as a living ASCII creature. Built with **TypeScript**, featuring strict type safety, advanced patterns, and an interactive TUI dashboard.

## ✨ Features

### 🎨 Interactive Dashboard (NEW!)
Real-time terminal UI built with React + Ink:
```bash
ciberus dashboard --interval 5
```
- Live-updating health metrics
- Color-coded mood indicators
- Auto-refreshing display
- Professional bordered layout

### 📊 Health Monitoring
- **CI Status**: Latest GitHub Actions run status
- **Green Streak**: Consecutive successful builds
- **Flaky Detection**: Success/failure transition analysis
- **Test Coverage**: From coverage reports (coverage-summary.json or lcov.info)
- **Docs Freshness**: Commits since README.md last updated

### 🎭 Multiple Themes
- `mythic` - Detailed ASCII art guardian
- `minimal` - Clean, simple design
- `corporate` - Professional status report
- `chaos` - Glitch-corrupted aesthetics

### 🔧 TypeScript Excellence
- **Strict Mode**: All strict compiler flags enabled
- **Branded Types**: Type-safe health scores
- **Const Assertions**: Compile-time guarantees
- **Auto-Generated Docs**: TypeDoc API documentation

### 🤖 GitHub Copilot Integration
```bash
ciberus copilot run    # Non-interactive analysis
ciberus copilot chat   # Interactive session
```

## 📋 Commands

| Command | Description |
|---------|-------------|
| `ciberus init` | Initialize CIberus configuration |
| `ciberus status` | Show current repository health |
| `ciberus dashboard` | 🆕 Interactive live dashboard |
| `ciberus watch` | Continuous monitoring mode |
| `ciberus theme set <name>` | Change visual theme |
| `ciberus copilot run` | AI-powered health analysis |

## Why It Exists

Dashboards are ignored.
Slack alerts are muted.
Broken builds become background noise.

A suffering three-headed guardian in your terminal gets attention.

## Install

### From npm (Recommended)

Node.js 18+ is required.

```bash
npm install -g ciberus
```

Then run:

```bash
ciberus init
ciberus dashboard
```

### From Source

```bash
git clone https://github.com/simandebvu/CIBerus.git
cd CIBerus
npm install
npm run build
npm link
```

Then run:

```bash
ciberus init
ciberus status
```

For development (without building):

```bash
npm run dev -- status
npm run status
npm run watch
```

## Setup

1. Authenticate GitHub CLI so CI status can be read:

```bash
gh auth status
```

2. Initialize CIberus:

```bash
ciberus init
```

3. Optional provider command (currently GitHub only):

```bash
ciberus connect github
```

4. Start live monitoring:

```bash
ciberus watch --interval 30
```

## Copilot CLI Synergy

This project targets the standalone `copilot` CLI workflow.

- `gh-copilot` extension is deprecated and no longer the correct integration path.
- Use `ciberus copilot check` to verify `copilot` CLI is installed.
- Use `ciberus copilot prompt` to generate a context-rich remediation prompt.
- Use `ciberus copilot run` to execute a non-interactive Copilot analysis directly from CIberus.
- Use `ciberus copilot chat` to open an interactive Copilot session pre-seeded with CIberus context.

Example:

```bash
ciberus copilot run --model gpt-5
ciberus copilot chat --model gpt-5
```

If Copilot is not authenticated yet:

```bash
copilot login
```

## Creature Stages

- Pup
- Sentinel
- Gatekeeper
- Infernal Guardian
- Ascended Cerberus

Stage progression currently depends on overall health score, coverage thresholds, and docs freshness.

## Theme Modes

- `mythic`
- `minimal`
- `corporate`
- `chaos`

## 🛠️ Development

This project is built with **TypeScript 5.9** using strict mode and advanced patterns.

```bash
# Install dependencies
npm install

# Run in development mode (no build needed)
npm run dev -- status
npm run dev -- dashboard

# Build TypeScript to JavaScript
npm run build

# Run tests (20/20 passing)
npm test

# Generate API documentation
npm run docs

# Try the interactive dashboard
npm run dev -- dashboard --interval 5
```

### Project Structure
```
src/
  cli.ts          - Main CLI entry point
  dashboard.tsx   - Interactive TUI dashboard (React + Ink)
  config.ts       - Configuration with branded types
  state.ts        - Health scoring with branded HealthScore
  metrics.ts      - Metrics collection
  render.ts       - ASCII art rendering engine
  git.ts          - Git operations
  shell.ts        - Shell command utilities
test/
  *.test.ts       - TypeScript test files
dist/
  *.js            - Compiled JavaScript
  *.d.ts          - Type declarations
docs/
  index.html      - Generated API documentation
```

### TypeScript Features Showcased

- ✅ **Strict Mode**: `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`
- ✅ **Branded Types**: Type-safe `HealthScore` prevents misuse
- ✅ **Const Assertions**: Compile-time theme validation
- ✅ **Readonly Modifiers**: Immutable state objects
- ✅ **JSX/TSX**: React components for TUI
- ✅ **Module Resolution**: Bundler mode for modern imports

## Roadmap

- Streak tracking from CI history ✓ (implemented)
- Flaky test scoring ✓ (implemented)
- PR quality signal
- GitLab CI provider
- Plugin system for custom metrics
- Richer Copilot task automation flow

## License

MIT

## 🚀 Production Features

### Self-Monitoring CI Pipeline
CIberus monitors its own build in GitHub Actions:
```yaml
- name: 🐕‍🔥 CIberus Self-Monitor
  run: node dist/cli.js status
```

### Type-Safe Architecture
```typescript
// Branded types prevent misuse
export type HealthScore = Brand<number, "HealthScore">;

// Const assertions for compile-time safety
const THEMES = ["mythic", "minimal", "corporate", "chaos"] as const;
export type Theme = typeof THEMES[number];
```

### Auto-Generated Documentation
```bash
npm run docs  # Generates TypeDoc API docs from TypeScript types
```

## 📸 Screenshots

**Interactive Dashboard:**
```
╭──────────────────────────────────────────────────────╮
│ 🐕‍🔥 CIberus Live Dashboard                            │
│                                                      │
│ Stage: Gatekeeper                                    │
│ Mood: CALM                                           │
│ Score: 78/100                                        │
│                                                      │
│ Metrics                                              │
│ CI Status: completed/success                         │
│ Coverage: 85%                                        │
│ Green Streak: 12                                     │
│                                                      │
│ ✓ Wins                                               │
│   + Latest CI run passed                             │
│   + High code coverage                               │
│                                                      │
│ Updates: 5 │ Last: 2:15:30 PM │ Interval: 5s        │
╰──────────────────────────────────────────────────────╯
```

**Mythic Theme:**
```
CIberus

    ⚡        ⚡        ⚡          
   ┌────┐  ┌─────┐  ┌────┐        
  █▀ ◕‿◕ ▀█▀ ◕‿◕ ▀█▀ ◕‿◕ ▀█       
  █  ᴖᴖ  █  ᴖᴖ  █  ᴖᴖ  █       
  █▄ ─  ▄█▄ ─  ▄█▄ ─  ▄█       
   ██▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓██        
     █▓▓▓▓▓▓▓▓▓▓▓▓▓▓█          

CIberus is calm. The gates are secure.
```

## 🏆 What Makes This Stand Out

1. **Dogfooding** - CIberus monitors its own CI pipeline
2. **TypeScript Mastery** - Demonstrates advanced patterns beyond basics
3. **Interactive UX** - Real-time React-based TUI dashboard
4. **Production Ready** - Strict types, CI/CD, auto-generated docs
5. **Self-Documenting** - TypeScript types serve as API documentation

