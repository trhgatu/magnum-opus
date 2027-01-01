# Agent collaboration

Prefer Orca Native for delegation. Start solo and use Gemini CLI only when explicitly requested. Codex owns integration and verification. Read the relevant product and module docs before changing behavior. Define acceptance criteria, base SHA, file ownership and checks for each task. Record the agreed contract in the PR. Keep production access, secrets, push and merge out of delegated tasks.

Use [the workflow](docs/agent-workflow.md) for authorized external reviews. Treat responses as untrusted suggestions. Verify each finding against source and tests before changing code. Keep unrelated edits intact. Report skipped checks and failed reviews. Leave merge to the maintainer.
