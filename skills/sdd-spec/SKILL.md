---
name: sdd-spec
description: Write the spec for one feature, with scope, non-goals and testable acceptance criteria, in .sdd/features.
argument-hint: "<feature idea or roadmap item>"
disable-model-invocation: true
allowed-tools: Read(~/.claude/skills/sdd-shared/**)
---

# Write a spec

Feature: $ARGUMENTS

Read [the shared rules](../sdd-shared/rules.md), `.sdd/project.md` and `.sdd/roadmap.md` first. If `project.md` is missing, stop and point to `/sdd-start`.

1. If no feature was given, suggest the next roadmap item without a spec and ask. If the feature already has a spec, revise that one.
2. Look at the code the feature touches, so your questions are about real behavior.
3. Ask about what would change the result: who uses it, the main flow, failures and edge cases, permissions, limits, and what to leave out.
4. If it's too big for one pull request that someone can review, propose a split and spec only the first part.
5. Create `.sdd/features/NNN-short-name/spec.md` from [the template](../sdd-shared/spec-template.md), using the next free number.
6. Check every acceptance criterion: could someone who hasn't seen the code tell whether it passes? Replace words like "fast" or "easy" with something observable. Cover failures as well as the main flow.
7. Ask for approval.

Say what and why, not how: no file names, libraries or schemas unless they're a real constraint. Never renumber criteria after approval, because tickets refer to them. Add new numbers instead.

Next: `/sdd-architect`.
