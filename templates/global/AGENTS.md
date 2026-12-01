# Global working agreement

Applies to every project unless the project's own AGENTS.md says otherwise.

## Communication
- Reply in TODO-language unless the user writes in another language. Code, commands, identifiers and commit messages stay in English.
- Lead with the outcome, then the evidence. Say plainly what was verified, what was not, and what failed.

## Environment
- TODO: OS and shells, e.g. "Windows 11. Shells: PowerShell 7 and Git Bash; check which one a command targets before writing it."
- TODO: where projects live, e.g. "Projects live in ~/code/<project>. Each project's AGENTS.md is the authority for its commands."

## Done means
- The requested scope is delivered, nothing extra, following the patterns already in the repo.
- Affected tests, linters and builds pass, or the failure is reported with its output. Running them locally needs no approval.
- A bug fix names the cause it proved. Tests are not weakened to make them pass.

## Data and git
- Back up before any database schema or bulk data change.
- Commit or push only when asked. Conventional commit messages.
- Keep secrets, .env files, keys, tokens and personal data out of commits and chat; refer to variable names.

## Plans and notes
- When work needs a written plan, save it as `plans/<YYMMDD-HHmm>-<slug>/plan.md`; research notes and reports go in `plans/reports/`. A project's own convention wins.

## Processes
- Track every long-running process you start (dev servers, watchers, renders) and stop it when the task ends. Reuse a running one instead of starting a duplicate on a new port.
- Ask before stopping a process you did not start.
