# Slopwatch

[Slopwatch](https://github.com/st0o0/slopwatch) is an LLM anti-cheat tool. It detects shortcuts that make builds pass without solving the underlying problem — the kind of shortcuts AI agents are especially prone to.

## What it catches

| Rule | What it detects |
|------|----------------|
| Disabled tests | `[Fact(Skip=...)]`, commented-out test bodies, `Assert.True(true)` |
| Warning suppression | `#pragma warning disable` without justification, `SuppressMessage` added to pass CI |
| Empty catch blocks | `catch { }` or `catch (Exception) { }` with no handling |
| Arbitrary delays | `Task.Delay` or `Thread.Sleep` used as a "fix" for race conditions |
| CPM bypasses | Package versions added directly to `.csproj` instead of `Directory.Packages.props` |

## How it runs

Slopwatch operates at two levels:

### Claude Code hook (real-time)

The templates include a Claude Code hook in `.claude/settings.json` that runs `slopwatch analyze --hook` after every file edit. If Slopwatch flags an issue, the edit is blocked and Claude sees the error immediately — before it can build on top of the bad change.

### CI gate (pull requests)

The reusable `dotnet-ci.yml` workflow from [github-workflows](https://github.com/st0o0/github-workflows) runs `slopwatch analyze --fail-on error` in the lint job. PRs with Slopwatch violations cannot be merged.

## Configuration

The templates ship with strict mode — all rules at error severity:

```
.slopwatch/
  slopwatch.json    # Rule configuration
  baseline.json     # Empty baseline for a fresh project
```

::: danger Never update the baseline to pass CI
If Slopwatch flags something, fix the code. Only update `.slopwatch/baseline.json` when a third-party library forces a pattern, and document why in a code comment.
:::

## Why it exists

AI agents optimize for making the build green. That's their reward signal. Without guard rails, they will:

- Skip a failing test instead of fixing it
- Suppress a warning instead of addressing the root cause
- Add a `Task.Delay(1000)` instead of fixing a race condition
- Catch and swallow an exception instead of handling it

Slopwatch turns these shortcuts into build failures. The agent can't take the easy path because the easy path doesn't compile.
