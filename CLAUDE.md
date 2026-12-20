# CLAUDE.md

All project rules live in `AGENTS.md`, imported below. Edit rules there, not here, so every agent reads the same
instructions.

@AGENTS.md

## Claude Code notes

- Run `npm run validate` before committing; it mirrors CI. Fix failures instead of skipping steps.
- Reply to the maintainer in the language they write in (usually Indonesian); keep code, comments and commit messages
  in English.
- Pushing or merging to `main` deploys production through Cloudflare Pages. Do not push to `main` or merge into it
  unless the maintainer asks, and do not deploy by other means (such as `wrangler pages deploy`).
