---
name: sdd-implement
description: Build one ticket from an approved ticket list, run its check and mark it done.
argument-hint: "[feature] [ticket]"
disable-model-invocation: true
allowed-tools: Read(~/.claude/skills/sdd-shared/**)
---

# Implement one ticket

Feature and ticket, if given: $ARGUMENTS

Read [the shared rules](../sdd-shared/rules.md), `.sdd/project.md`, the feature's `spec.md`, `architecture.md` and `tickets.md` first. `tickets.md` must be approved. If GitHub sync is on, also read [the GitHub guide](../sdd-shared/github.md); it tells you where ticket status is.

1. Pick the ticket: the one named, else one already `doing` (continue it), else the first `todo` whose dependencies are all `done`. If the named ticket is blocked, say by what and stop.
2. Run `git status`. If there are changes that don't belong to this feature, ask before going on. If you're on the default branch, create and switch to `sdd/<feature>`.
3. Set the ticket to `doing`.
4. Build what the ticket says, and nothing from later tickets. Follow the conventions in `project.md`.
5. Run the ticket's check and the project's tests, lint and type check. Fix what you broke. If something failed before your change, report it and leave it.
6. Set the ticket to `done` only if its check passed. If it didn't, leave it at `doing`, write what's left under "Notes", and tell the user.
7. Update `project.md` if a command or convention changed.

If the design doesn't work in practice, stop and explain what you found and which document needs to change. Never weaken a check or a test to make a ticket pass.

Do one ticket per run. Don't commit; `/sdd-ship` does that.

Next: `/sdd-implement` for the next ticket, or `/sdd-ship` when all are done.
