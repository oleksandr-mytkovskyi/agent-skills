# agent-skills

Spec-driven development for Claude Code. One command installs a set of skills that take a feature from idea to pull request. Each step leaves a Markdown file you review and approve before the next one starts.

```
/sdd-start → /sdd-spec → /sdd-architect → /sdd-tickets → /sdd-implement → /sdd-ship
```

## Install

Needs Node 20.17 or later. In your project:

```
npx github:oleksandr-mytkovskyi/agent-skills init
```

`init` copies the skills to `.claude/skills/` and asks about the two optional integrations below. Restart Claude Code, then run `/sdd-start`.

To install for all your projects, add `--global`. That installs only the skills; run `init` inside a project if you want the integrations there.

## Workflow

| Command | What it does | Writes |
| --- | --- | --- |
| `/sdd-start [idea]` | Interviews you about a new idea, or reads existing code | `project.md`, `roadmap.md` |
| `/sdd-spec <feature>` | Agrees on scope and acceptance criteria | `spec.md` |
| `/sdd-architect` | Designs how to build it in this codebase | `architecture.md` |
| `/sdd-tickets` | Splits the design into small, checkable tickets | `tickets.md`, `tickets/*.md` |
| `/sdd-implement` | Builds the next ticket and runs its check | code |
| `/sdd-ship` | Tests every criterion, then commits and opens a PR after you confirm | pull request |

Run `/sdd-implement` once per ticket. Everything is saved in `.sdd/`, so you can start a new session at any point.

You approve the spec, the architecture and the tickets. A step stops if the document before it isn't approved.

## Optional integrations

Both are off by default. Change them at any time by running `init` again.

- **GitHub Issues** (`--github`, `--no-github`): each feature becomes an issue with its tickets as sub-issues, and GitHub holds the ticket status. Needs a logged-in [`gh` CLI](https://cli.github.com), recent enough to have `gh issue create --parent`. Edits to issue text in GitHub aren't copied back to the files.
- **Context7** (`--context7`, `--no-context7`): current docs for the libraries you use. Adds the server to `.mcp.json` without a key. If you have a Context7 key, add the server to your user settings instead, so the key stays out of the repo.

## Update

```
npx github:oleksandr-mytkovskyi/agent-skills update
```

Skill files you edited are kept and listed. Add `--force` to overwrite them. Use `--global` if you installed that way.

## Develop

```
npm test
```

The skills are in `skills/`. Rules shared by every step are in `skills/sdd-shared/rules.md`.
