# lean-agent-setup

Installer, templates and docs that give coding agents a small, current setup. Node 20+, no npm dependencies.

## Commands
- Test: `node --test "tests/*.test.mjs"` (add `NETWORK_TESTS=1` to run the real GitHub install test)
- Validate the manifest against upstream: `node scripts/validate.mjs --remote`
- Lint instruction files: `npm run lint`
- Check upstream updates without writing: `node scripts/check-updates.mjs`

## Layout
- `skills.json`: the only list of skills. Every source is pinned to a full commit SHA.
- `scripts/lib/`: manifest resolution, installer, linter. `scripts/setup.mjs` is the CLI entry.
- `templates/`: files copied into users' projects and home folders. Keep them short; the linter runs on them in CI.
- `docs/`: research and process notes. Each claim cites its source.

## Rules for changes
- A skill enters `skills.json` only if its upstream license is MIT. Proprietary, unlicensed and share-alike sources stay out, including AgentKit `ak-*`.
- The installer never deletes a folder it did not create; it moves it to `.skill-backups/`.
- Keep `node --test "tests/*.test.mjs"` and `node scripts/validate.mjs --remote` green before opening a PR.
