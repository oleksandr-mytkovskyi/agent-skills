---
name: sdd-architect
description: Design how an approved spec will be built in this codebase, and write architecture.md with the approach, changes, decisions and risks.
argument-hint: "[feature]"
disable-model-invocation: true
allowed-tools: Read(~/.claude/skills/sdd-shared/**)
---

# Design the architecture

Feature: $ARGUMENTS

Read [the shared rules](../sdd-shared/rules.md), `.sdd/project.md` and the feature's `spec.md` first. The spec must be approved.

1. Read the code this feature touches, and similar features already built. Follow the existing patterns unless there's a reason not to.
2. Choose the simplest design that meets every acceptance criterion. Don't add layers, options or dependencies for needs the spec doesn't have.
3. Check library APIs you aren't sure of, as the shared rules describe.
4. If a choice is hard to undo or costs money (database, hosting, paid service, public API), show the options with your recommendation and let the user decide.
5. Write `architecture.md` from [the template](../sdd-shared/architecture-template.md). Use real paths. Every acceptance criterion needs a line saying how it's met and tested.
6. If the spec turns out to be wrong or incomplete, stop and say so. Don't work around it in the design.
7. Ask for approval. After approval, add decisions that affect the whole project to `.sdd/project.md`.

Don't write application code in this step.

Next: `/sdd-tickets`.
