# CLAUDE.md

Every project scaffolded from the Anvil templates includes a `CLAUDE.md` file at the repository root. This file teaches Claude Code the project's conventions, tools, and boundaries from the first session.

## What it contains

A good `CLAUDE.md` for an Anvil project covers:

- **Convention reference**: URL to the Anvil docs and `llms-full.txt`
- **Project-specific patterns**: Which Akka.NET features this project uses, the domain model's key actors, the persistence backend
- **Tool instructions**: How to build, test, and run the project
- **Boundaries**: What not to do — patterns the team has explicitly decided against

## Template structure

The project templates ship with a starter `CLAUDE.md`:

```markdown
## .NET project — Anvil conventions

All code follows the conventions at https://anvil.st0o0.net
Full convention text: https://anvil.st0o0.net/llms-full.txt

### Build and test

- Build: `dotnet build src/ProjectName.slnx`
- Test: `dotnet test src/ProjectName.slnx`
- Format: `dotnet format src/ProjectName.slnx`

### Local tools

- Restore with `dotnet tool restore`
- Slopwatch runs automatically via Claude Code hook
- AKR available via `.mcp.json` for Akka.NET source lookups

### Conventions

- Solution format: `.slnx`
- Central Package Management via `Directory.Packages.props`
- Use `dotnet add/remove package`, never edit XML by hand
- Conventional Commits enforced by commitlint
```

## Evolving it

As the project grows, add project-specific context:

- Key actors and their responsibilities
- Domain events and their flow
- External integrations and their contracts
- Decisions the team made and why (ADRs in brief)

The more context `CLAUDE.md` provides, the less the agent has to guess.
