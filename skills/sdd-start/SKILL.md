---
name: sdd-start
description: Start spec-driven development in a project. Interviews the user about a new idea, or reads an existing codebase, then writes .sdd/project.md and a feature roadmap.
argument-hint: "[idea]"
disable-model-invocation: true
allowed-tools: Read(~/.claude/skills/sdd-shared/**)
---

# Start a project

Idea, if given: $ARGUMENTS

Read [the shared rules](../sdd-shared/rules.md) first.

1. If `.sdd/project.md` exists, summarize it and the roadmap, then ask what to update. Never overwrite it with a fresh one.
2. Find out which case this is:
   - **New project** (no real code yet): ask about the users, the problem, the smallest useful version, constraints (budget, hosting, deadline) and stack preferences. If the user has no preference, recommend one stack and give the reason.
   - **Existing code**: read the README, package files, config, tests and main folders. Find the real commands and conventions. Ask only about what the code can't show, such as goals and what comes next.
3. Write `.sdd/project.md` from [the template](../sdd-shared/project-template.md). In an existing repo, run the test command once if it's safe, and say if it fails. In a new project, mark commands that don't work yet as planned.
4. Write `.sdd/roadmap.md`: a numbered list of features in build order, each with one line on what the user gets. For a new project, the first feature is the thinnest version that runs end to end, including the project setup.
5. Show both to the user and fix what they correct.

Don't write application code, install packages or create feature folders in this step.

Next: `/sdd-spec <first feature>`.
