# GitHub Issues sync

Applies only when `.sdd/config.json` has `"github": true`.

Ticket files hold the content. GitHub holds the status. Content goes one way, from files to issues: never copy issue text back into the files.

## Before the first GitHub command in a run

1. `gh auth status` must succeed.
2. `gh issue create --help` must list `--parent` and `--blocked-by`. If it doesn't, ask the user to update `gh`.
3. `gh repo view --json nameWithOwner` must show the expected repo.

If any check or later GitHub command fails, stop and report the error. Don't fall back to status in files: the two would drift apart.

## If sync was switched during a feature

- **Turned on:** approved tickets have a `status` line but no `issue:` number. Don't start work. Tell the user to run `/sdd-tickets`, which creates the missing issues. Copy each file's status to its issue with the labels below before removing the line.
- **Turned off:** ticket files have an `issue:` number but no `status` line. Read the status from GitHub once and write it back to the files. If GitHub can't be reached, ask the user for the status instead of guessing.

## Status

| Ticket status | In GitHub |
| --- | --- |
| `todo` | open, no `sdd:` label |
| `doing` | open, label `sdd:doing` |
| `done` | open with label `sdd:done`, or closed as completed |

Read it with `gh issue view <number> --json state,stateReason,labels`. An issue closed as "not planned" is a cancelled ticket: ask the user what to do with it.

## Create issues (after `tickets.md` is approved)

Creating issues is visible to others, so tell the user the repo and how many issues you'll create, and get a yes first.

1. Create the labels if they're missing: `gh label create sdd:doing`, `gh label create sdd:done`.
2. Create the feature issue. Save its number as `issue:` in `tickets.md`.
3. Create each ticket in order: `gh issue create --title "..." --body-file <ticket body> --parent <feature> --blocked-by <numbers>`. Leave out `--blocked-by` if nothing blocks it. Save the number as `issue:` in the ticket file **right after each one**, and remove the file's `status` line.

Write bodies to a temporary file, without the frontmatter, and pass it with `--body-file`. Skip any file that already has an `issue:` number, so an interrupted run can be repeated safely. If a ticket's content changed later, update its issue with `gh issue edit <number> --body-file`.

## Change status

- Start: `gh issue edit <number> --add-label sdd:doing`
- Finish: `gh issue edit <number> --remove-label sdd:doing --add-label sdd:done`

Don't close issues by hand. The pull request body has one `Closes #<number>` line for each ticket and one for the feature, so merging into the default branch closes them.
