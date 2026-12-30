---
name: sdd-ship
description: Verify a finished feature against its acceptance criteria, then commit it and open a pull request after the user confirms.
argument-hint: "[feature]"
disable-model-invocation: true
allowed-tools: Read(~/.claude/skills/sdd-shared/**)
---

# Ship a feature

Feature: $ARGUMENTS

Read [the shared rules](../sdd-shared/rules.md), `.sdd/project.md`, `spec.md`, `architecture.md` and `tickets.md` first. If GitHub sync is on, also read [the GitHub guide](../sdd-shared/github.md).

1. Every ticket must be `done`. If any isn't, list them and stop.
2. Check each acceptance criterion against the code as it is now, not against the tickets. For each one, give pass or fail with evidence: a test, a command's output or something you saw in the running app. "The code looks right" is not evidence. If you can't check one, mark it "not verified" and say why.
3. Run the full tests, lint, type check and build.
4. Read the whole diff. Look for bugs, leftover debug code, secrets and changes that don't belong to the feature.
5. If a criterion or check fails, stop. Report it and suggest a fix or a new ticket. The user decides whether something not verified may ship.
6. Show the results, the files to commit, the commit message, the target branch and the pull request text. Ask the user to confirm.
7. After a yes, make sure you're on a feature branch and not the default one. Commit only the feature's files, including its `.sdd/` files. Then push and open the pull request with `gh pr create`. The body has a summary, the results for each criterion, and the `Closes` lines if GitHub sync is on.
8. Save the pull request's URL as `pr:` in `tickets.md` and mark the feature as shipped in `roadmap.md`. Commit and push that too.

If there's no remote or `gh` isn't available, commit locally, set `pr: local`, and tell the user what's left to do. If they said yes to only part of this, do only that part. Never merge the pull request.

Next: `/sdd-spec` for the next roadmap item.
