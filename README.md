# Anvil

Opinionated .NET and Akka.NET conventions, written for humans and AI agents. The site is published at [anvil.st0o0.net](https://anvil.st0o0.net); the pages live in `docs/`.

## Claude Code plugin

This repository is also a Claude Code plugin. It makes the conventions binding instead of optional reading:

- Every session and every subagent is told at start that Anvil applies. In repositories that reference Terp, the Terp page is included.
- The first time a C# file is edited on a topic (actors, streams, enums, endpoints, options, tests and so on), the edit is rejected once and the matching Anvil page is handed over as the reason. The topic does not block again in that context.
- After context compaction the pages are delivered again.

The plugin only acts in repositories whose `AGENTS.md` or `CLAUDE.md` mentions `anvil.st0o0.net`. It needs Node.js on the PATH and fails open: if the hook itself breaks, edits go through.

### Install

```bash
claude plugin marketplace add st0o0/anvil
claude plugin install anvil@anvil
```

For a local checkout use the folder path in place of `st0o0/anvil`.

### Limits

The plugin makes sure the rules are in context before code is written. It does not check the resulting code, and it cannot see files written through shell redirection. Build-time checks (analyzers, architecture tests, Slopwatch) remain the backstop.

## Local development of the site

```bash
cd docs
pnpm install
pnpm dev
```

## License

Code examples MIT, documentation CC BY 4.0. See `LICENSE` and `LICENSE-CONTENT`.
