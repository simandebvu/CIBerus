# CIberus

![CIberus Banner](./CIBERUS%20Banner.png)

The three-headed guardian of your pipeline.

CIberus is a terminal-native DevOps companion that monitors repository health and reflects it as a living ASCII creature.

## MVP (Challenge Build)

Implemented commands in this repo right now:

- `ciberus init`
- `ciberus status`
- `ciberus feed`
- `ciberus evolve`
- `ciberus watch --interval 30`
- `ciberus connect github`
- `ciberus theme list`
- `ciberus theme set <theme>`
- `ciberus copilot check`
- `ciberus copilot prompt`
- `ciberus copilot run [--model <id>] [--allow-all-tools]`
- `ciberus copilot chat [--model <id>] [--allow-all-tools]`

Health signals currently included:

- Latest GitHub Actions run status (via `gh run list`)
- Green streak from recent GitHub Actions history
- Flaky transitions heuristic from recent success/failure changes
- Coverage from `coverage/coverage-summary.json` or `coverage/lcov.info`
- Docs freshness: commits since `README.md` was last updated

## Why It Exists

Dashboards are ignored.
Slack alerts are muted.
Broken builds become background noise.

A suffering three-headed guardian in your terminal gets attention.

## Install

Node.js 18+ is required.

```bash
npm install
npm link
```

Then run:

```bash
ciberus init
ciberus status
```

If you do not use `npm link`, run with:

```bash
node src/cli.js status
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

## Roadmap

- Streak tracking from CI history
- Flaky test scoring
- PR quality signal
- GitLab CI provider
- Plugin system for custom metrics
- Richer Copilot task automation flow

## License

MIT
