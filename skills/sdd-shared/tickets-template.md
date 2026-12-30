# Templates for tickets

## tickets.md

```markdown
---
feature: 001-short-name
status: draft
pr:
---

# Tickets: <Feature name>

1. [01-short-name](tickets/01-short-name.md): <result>. Covers AC-1.
2. [02-short-name](tickets/02-short-name.md): <result>. Covers AC-1, AC-2. After 01.
```

## tickets/01-short-name.md

```markdown
---
ticket: 01-short-name
status: todo
depends_on: []
covers: [AC-1]
---

# <Result, not activity>

## Do

- <Concrete change, with file paths from architecture.md>

## Check

- `<command>`: <expected result>

## Notes

<Anything a new session needs that isn't in the spec or architecture. Remove if empty.>
```
