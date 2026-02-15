# Changelog

All notable changes to CIberus will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2025-02-15

### 🎉 Initial Release

The three-headed guardian of your pipeline is here! CIberus monitors repository health and reflects it as a living, breathing ASCII creature in your terminal.

### ✨ Features

#### Interactive Dashboard
- **Live TUI Dashboard** - Real-time terminal UI built with React + Ink
  - Auto-refreshing health metrics
  - Keyboard shortcuts for theme switching, pause/resume, manual refresh
  - Color-coded mood indicators (calm, alert, worried, angry, critical)
  - Professional bordered layout
  - Interval controls (+/- keys to adjust refresh rate)
  - Help screen (press `h`)

#### Animated ASCII Art
- **Frame-by-frame animations** - Creatures blink, breathe, and come alive
  - Blinking eyes with 6-frame animation cycle
  - Tail wagging for Pup stage
  - Flickering flames for higher-tier guardians
  - Alternating aura symbols (✧/⚡)
- **Color gradients & pulsing effects**
  - Mood-based color pulsing (angry = red pulse, worried = magenta pulse)
  - Gradient effects on creature art
  - Dynamic color changes synchronized with animations
- **Decorative frames** - Each creature wrapped in themed borders with stage labels

#### Health Monitoring
- **CI Status Tracking** - Latest GitHub Actions run status via `gh` CLI
- **Green Streak Counter** - Consecutive successful builds
- **Flaky Detection** - Success/failure transition analysis
- **Test Coverage** - Automatic detection from `coverage-summary.json` or `lcov.info`
- **Docs Freshness** - Commits since README.md last updated
- **Branch Awareness** - Monitors current git branch

#### Multiple Themes
Four distinct visual styles:
- `mythic` - Detailed ASCII art guardian with Unicode box-drawing
- `minimal` - Clean, simple cat-inspired design
- `corporate` - Professional status report aesthetic
- `chaos` - Glitch-corrupted procedurally generated art

#### Creature Evolution
Five evolution stages based on repository health:
- **Pup** - Entry level (score < 40)
- **Sentinel** - Two heads (score 40-59)
- **Gatekeeper** - Three heads (score 60-79)
- **Infernal Guardian** - Powered form (score 80-94)
- **Ascended Cerberus** - Ultimate form (score 95-100)

#### TypeScript Excellence
- **Strict Mode** - All TypeScript strict flags enabled
  - `noUncheckedIndexedAccess`
  - `exactOptionalPropertyTypes`
  - `noUnusedLocals`
  - `noUnusedParameters`
  - `noPropertyAccessFromIndexSignature`
- **Branded Types** - Type-safe `HealthScore` prevents numeric misuse
- **Const Assertions** - Compile-time guarantees for themes and configs
- **Readonly Modifiers** - Immutable state objects
- **JSX/TSX Support** - React components for terminal UI
- **Auto-Generated Docs** - TypeDoc API documentation

#### GitHub Copilot Integration
- `ciberus copilot check` - Verify Copilot CLI installation
- `ciberus copilot prompt` - Generate context-rich remediation prompts
- `ciberus copilot run` - Non-interactive AI analysis with custom models
- `ciberus copilot chat` - Interactive Copilot session with CIberus context

### 🛠️ Commands

```bash
ciberus init                          # Initialize configuration
ciberus status                        # Show current health (one-time)
ciberus dashboard [--interval <sec>]  # Interactive live dashboard
ciberus watch [--interval <sec>]      # Continuous monitoring mode
ciberus theme set <name>              # Change visual theme
ciberus theme list                    # List available themes
ciberus copilot run                   # AI-powered analysis
ciberus copilot chat                  # Interactive AI session
```

### 📦 Technical Details

- **Language**: TypeScript 5.9 with strict mode
- **Runtime**: Node.js 18+
- **Dependencies**:
  - `ink` ^6.7.0 - React for CLIs
  - `react` ^19.2.4 - UI rendering
- **DevDependencies**:
  - `typescript` ^5.9.3
  - `tsx` ^4.21.0 - TypeScript execution
  - `typedoc` ^0.28.17 - Documentation generation
  - `c8` ^10.1.3 - Code coverage
- **Test Coverage**: 95%+ coverage (20/20 tests passing)

### 🏗️ Architecture

- **Modular Design** - Separate modules for config, metrics, state, rendering
- **Shell Integration** - Safe shell command execution with typed results
- **Git Integration** - Native git operations for branch and commit tracking
- **CI Provider System** - Extensible architecture (currently GitHub Actions)
- **Metrics Collection** - Pluggable metric sources
- **State Computation** - Deterministic health scoring algorithm
- **Multi-Theme Rendering** - Theme-specific ASCII art generation

### 🎨 What Makes This Special

1. **Dogfooding** - CIberus monitors its own CI pipeline in GitHub Actions
2. **Production TypeScript** - Demonstrates advanced patterns beyond basics
3. **Interactive Experience** - Not just a CLI, but a living dashboard
4. **Animation System** - Frame-by-frame animations in the terminal
5. **Visual Polish** - Multiple themes with attention to aesthetic detail
6. **Self-Documenting** - TypeScript types serve as API documentation
7. **High Test Coverage** - 95%+ coverage with comprehensive test suite

### 📚 Documentation

- Comprehensive README with examples
- TypeDoc-generated API documentation
- In-code JSDoc comments
- Help command with usage examples

### 🚀 CI/CD

- GitHub Actions workflow with self-monitoring
- Automated TypeScript type checking
- Test suite execution with coverage reporting
- Build artifact archiving
- CIberus monitoring its own health

### 🎯 Use Cases

- **Local Development** - Monitor repo health while coding
- **CI Debugging** - Quick insights into pipeline status
- **Team Dashboards** - Display in team areas or on developer machines
- **Git Hook Integration** - Pre-commit health checks
- **DevOps Monitoring** - Track build reliability over time

### 📋 Requirements

- Node.js 18 or higher
- Git repository
- GitHub CLI (`gh`) for CI status (optional but recommended)
- GitHub Actions workflows (for CI metrics)

### 🙏 Credits

Built with:
- [Ink](https://github.com/vadimdemedes/ink) - React for interactive CLIs
- [TypeScript](https://www.typescriptlang.org/) - Type-safe development
- [TypeDoc](https://typedoc.org/) - Documentation generation
- ASCII art inspired by terminal art traditions

### 📄 License

MIT License - See LICENSE file for details

---

**Next Steps:**
- Try `ciberus dashboard` for the interactive experience
- Set up GitHub CLI with `gh auth login`
- Run `ciberus copilot run` for AI-powered health analysis
- Explore different themes with `ciberus theme set <name>`

[0.1.0]: https://github.com/simandebvu/CIBerus/releases/tag/v0.1.0
