# Codex models per tier

[tiers.md](tiers.md) says which tier fits the work. `codex -m` takes exact model IDs, not
aliases; edit this file when a model changes. Pass both on every call:
`codex exec -m <model> -c model_reasoning_effort=<effort> ...`. Always set the effort.

| Tier     | Model         | Effort |
| -------- | ------------- | ------ |
| trivial  | gpt-6-luna    | medium |
| routine  | gpt-6-luna    | high   |
| focused  | gpt-6.1-terra | low    |
| coupled  | gpt-6.1-terra | low    |
| judgment | gpt-6.1-terra | medium |
| executor | gpt-6.1-terra | medium |
| planner  | gpt-6.1-terra | medium |

## Running codex

- In Claude Code, run every `codex` Bash call with `dangerouslyDisableSandbox: true`. Inside Claude's sandbox codex fails with `failed to initialize in-process app-server client: Operation not permitted`, because its own Seatbelt cannot nest.
- Start a long job with Bash `run_in_background: true`. Never put `&` inside the command: the shell exits at once, the harness reports the launch as done, and no signal comes when codex ends.
- Use `-o <file>` to save the last message and read that file, instead of parsing stdout.
- Set the sandbox with `-s`: `read-only` for review and research, `workspace-write` for edits. Never pass `--dangerously-bypass-approvals-and-sandbox`.
- Give the prompt as the argument or on stdin. Piped stdin plus a prompt appends the stdin as a `<stdin>` block.
- Codex starts with no context. Put the goal, the file paths and the done condition in the prompt.
- Parallel jobs that edit files need separate worktrees (`--worktree`), or they overwrite each other.
