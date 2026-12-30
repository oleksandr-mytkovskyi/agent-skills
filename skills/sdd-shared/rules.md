# Shared SDD rules

Every `sdd-*` skill follows these rules.

## Files

```
.sdd/
  config.json                 { "github": bool, "context7": bool }; missing means both off
  project.md                  stack, conventions, commands
  roadmap.md                  ordered list of features
  features/001-short-name/
    spec.md                   what and why
    architecture.md           how
    tickets.md                order, approval, pull request
    tickets/01-short-name.md  one unit of work
```

`.sdd/` is the source of truth for the project. Read `project.md` before any other step. If the code and a document disagree, say so and ask which is right. Don't pick one silently.

## Which feature

Use the feature named in the arguments (number or name). Otherwise use the only feature whose `tickets.md` has no `pr` value yet. If several match, list them with their next step and ask.

## Status

- `spec.md`, `architecture.md`, `tickets.md`: `draft` → `approved`
- Tickets: `todo` → `doing` → `done`

Status is in the frontmatter. The one exception: with `"github": true`, ticket status is in GitHub, as described in [github.md](github.md). If a ticket file has no `status` while sync is off, see the same file.

## Gates

- A step needs the previous document to be `approved`. If it isn't, stop, say which document is missing or still a draft, and name the command to run.
- Only the user approves. Show a short summary and the file path, then ask for approval. Set `status: approved` only after the user clearly says yes to that document. Silence, a question or a request for changes is not approval.
- Changing an approved document sets it back to `draft`, along with every later document of that feature. Tell the user before you do it. Finished tickets stay finished; point out any that the change affects.

## Questions

Ask only what you can't learn from the repo or `.sdd/`. Ask a few at a time and suggest an answer for each. Put anything still unknown under "Open questions" instead of guessing. A document with open questions that would change the result isn't ready for approval.

## Library docs

With `"context7": true`, look up a library through the Context7 MCP tools when you depend on an API you aren't sure of, or one that may differ in the installed version. Skip it for things the repo already shows. The free plan has a monthly limit. If the tools are missing or the limit is reached, say so and use the library's official docs.

## Finishing a step

End with what you wrote, what needs the user's decision, and the next command.
