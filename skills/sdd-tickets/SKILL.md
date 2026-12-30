---
name: sdd-tickets
description: Split an approved architecture into small ordered tickets with dependencies, linked acceptance criteria and a check for each. Creates GitHub issues if sync is on.
argument-hint: "[feature]"
disable-model-invocation: true
allowed-tools: Read(~/.claude/skills/sdd-shared/**)
---

# Write tickets

Feature: $ARGUMENTS

Read [the shared rules](../sdd-shared/rules.md), `.sdd/project.md`, `spec.md` and `architecture.md` first. The architecture must be approved.

If the tickets are already approved and only their GitHub issues are missing, go straight to step 7.

1. Split the work into tickets that each leave the project working and can be finished in one session. Prefer thin slices that work end to end over one ticket per layer.
2. Give each ticket a check that proves it's done: a command with its expected result, or exact manual steps if a command can't show it. Tests belong in the ticket that adds the behavior.
3. Set `depends_on` only where one ticket really needs another. Order them so the riskiest part comes early.
4. Write `tickets.md` and the files in `tickets/` from [the templates](../sdd-shared/tickets-template.md).
5. Check that every acceptance criterion is covered by a ticket, every change in `architecture.md` belongs to one, and no dependencies form a loop.
6. Show the list and ask for approval.
7. After approval, if `.sdd/config.json` has `"github": true`, create the issues as [the GitHub guide](../sdd-shared/github.md) describes.

When you revise existing tickets, keep finished ones and their numbers unchanged.

Next: `/sdd-implement`.
