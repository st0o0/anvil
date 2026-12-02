#!/usr/bin/env node
// Anvil enforcement hook. One script, three modes:
//   anvil.mjs start   -> SessionStart / SubagentStart: inject the binding notice (+ Terp sheet)
//   anvil.mjs gate    -> PreToolUse Edit|Write|MultiEdit: deny the first C# edit per topic and hand over the Anvil page
//   anvil.mjs reset   -> PreCompact: forget what was delivered, the pages are gone from context after compaction
// Fails open: any internal error lets the tool call through and is written to the log.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const docs = process.env.ANVIL_DOCS ?? path.join(here, '..', 'docs');
const stateDir = path.join(os.tmpdir(), 'anvil-gate');
const mode = process.argv[2];

const TOPICS = [
  // id, pages, test(path, text)
  ['csharp', ['csharp/coding-standards.md', 'csharp/type-design.md'], () => true],
  ['async', ['csharp/async-patterns.md'], (p, t) => /\basync\b|\bTask\b|CancellationToken/.test(t)],
  ['enum', ['csharp/enum-conventions.md'], (p, t) => /\benum\s+\w+|\)\s*\(\s*int\s*\)|JsonStringEnum/.test(t)],
  ['actor', ['akka/actor-design.md', 'akka/state-management.md'], (p, t) => /(Actor|Manager|Worker|State)\.cs$/.test(p) || /:\s*(Receive|Untyped)(Persistent)?Actor\b|\bIActorRef\b|Props\.Create/.test(t)],
  ['persistence', ['akka/persistence.md'], (p, t) => /\.Persistence[\\/]/.test(p) || /PersistentActor\b|\bPersist(All|Async)?\(|SaveSnapshot|DeferAsync/.test(t)],
  ['messaging', ['akka/messaging.md'], (p, t) => /\.Messages[\\/]/.test(p) || /\.(Tell|Ask(<[^>]+>)?|PipeTo|Forward)\(/.test(t)],
  ['streams', ['akka/streams.md'], (p, t) => /(?<![.\w])(Source|Flow|Sink|MergeHub|BroadcastHub|RestartSource)\s*[.<]|\.RunWith\(|SelectAsync|ISourceRef|ISinkRef|Akka\.Streams/.test(t)],
  ['supervision', ['akka/supervision.md'], (p, t) => /SupervisorStrategy|Backoff|Directive\./.test(t)],
  ['cluster', ['akka/cluster.md'], (p, t) => /ShardRegion|ClusterSingleton|WithSingleton|MessageExtractor|Passivat/.test(t)],
  ['api', ['api/minimal-api.md', 'api/models-and-mapping.md'], (p, t) => /\.Map(Get|Post|Put|Delete|Patch|Group)\(|Endpoints\.cs$|[\\/]Models[\\/]/.test(p + '\n' + t)],
  ['options', ['config/options-pattern.md'], (p, t) => /IOptions|IValidateOptions|BindConfiguration|Options\.cs$|Config\.cs$/.test(p + '\n' + t)],
  ['di', ['config/dependency-injection.md'], (p, t) => /IServiceCollection|ServiceCollectionExtensions/.test(t)],
  ['logging', ['observability/logging.md'], (p, t) => /ILogger\b|ILoggingAdapter|GetLogger\(|\.Log(Information|Warning|Error|Debug)|_log\./.test(t)],
  ['metrics', ['observability/metrics.md'], (p, t) => /\bMeter\b|CreateCounter|CreateHistogram|ObservableGauge/.test(t)],
  ['tests', ['testing/philosophy.md', 'testing/assertions.md'], (p) => /Tests?[\\/]|Tests?\.cs$/.test(p)],
  ['actor-tests', ['testing/actor-testing.md'], (p, t) => /TestKit|TestProbe|ExpectMsg/.test(t)],
  ['arch-tests', ['testing/architecture-tests.md'], (p, t) => /ArchUnit|Architecture\.Tests/.test(p + '\n' + t)],
  ['terp', ['terp/usage.md'], (p, t) => /Program\.cs$|Setup\.cs$/.test(p) || /\bTerp\b|\bServus\b|ISetup\b|ActorSystemSetup|IActorRegistration|GetActor<|ResolveChildActor|BackoffOnFailure|BackoffOnStop|ResumeOnError|AddAkka\(|WebApplication\.CreateBuilder/.test(t)],
];

const log = (o) => { try { fs.mkdirSync(stateDir, { recursive: true }); fs.appendFileSync(path.join(stateDir, 'hook.log'), JSON.stringify({ at: new Date().toISOString(), mode, ...o }) + '\n'); } catch { /* ignore */ } };
const readStdin = () => { try { return JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch { return {}; } };
const page = (rel) => { const f = path.join(docs, rel); return fs.existsSync(f) ? fs.readFileSync(f, 'utf8').replace(/^---[\s\S]*?---\s*/, '').replace(/^:::.*$/gm, '').trim() : null; };
const emit = (o) => process.stdout.write(JSON.stringify(o));

// A repo opts in by naming Anvil in its AGENTS.md or CLAUDE.md. Foreign .NET repos are left alone.
function isAnvilRepo(cwd) {
  for (let d = cwd, i = 0; d && i < 6; i++, d = path.dirname(d) === d ? null : path.dirname(d)) {
    for (const f of ['AGENTS.md', 'CLAUDE.md']) {
      const p = path.join(d, f);
      if (fs.existsSync(p) && /anvil\.st0o0\.net/i.test(fs.readFileSync(p, 'utf8'))) return true;
    }
    if (fs.existsSync(path.join(d, '.git'))) break;
  }
  return false;
}
// Terp rules only matter where the packages are referenced (central package management).
function usesTerp(cwd) {
  for (let d = cwd, i = 0; d && i < 6; i++, d = path.dirname(d) === d ? null : path.dirname(d)) {
    for (const rel of ['Directory.Packages.props', path.join('src', 'Directory.Packages.props')]) {
      const p = path.join(d, rel);
      if (fs.existsSync(p)) return /Include="Terp(\.Akka)?"/.test(fs.readFileSync(p, 'utf8'));
    }
    if (fs.existsSync(path.join(d, '.git'))) break;
  }
  return false;
}
const stateFile = (i) => path.join(stateDir, `${i.session_id ?? 'nosession'}__${i.agent_id ?? 'main'}.json`);
const loadState = (i) => { try { return new Set(JSON.parse(fs.readFileSync(stateFile(i), 'utf8'))); } catch { return new Set(); } };
const saveState = (i, s) => { fs.mkdirSync(stateDir, { recursive: true }); fs.writeFileSync(stateFile(i), JSON.stringify([...s])); };

try {
  const input = readStdin();
  const cwd = input.cwd ?? process.cwd();
  const who = { session: input.session_id?.slice(0, 8), agent: input.agent_id ?? 'main', agentType: input.agent_type, event: input.hook_event_name };

  if (mode === 'reset') {
    fs.rmSync(stateFile(input), { force: true });
    log({ ...who, reset: true });
  } else if (!isAnvilRepo(cwd)) {
    log({ ...who, skipped: 'not an anvil repo', cwd });
  } else if (mode === 'start') {
    if (input.source === 'compact' || input.source === 'clear') fs.rmSync(stateFile(input), { force: true });
    const terp = usesTerp(cwd) ? page('terp/usage.md') : null;
    const text = [
      `BINDING: this repository follows the Anvil conventions (https://anvil.st0o0.net)${terp ? ' and builds on Terp / Terp.Akka' : ''}.`,
      'They are requirements, not suggestions. The project AGENTS.md may override single rules; where it is silent, Anvil applies.',
      'How it is enforced: the first time you edit a C# file touching a topic (actors, streams, enums, endpoints, options, tests, ...),',
      'the edit is rejected once and the matching Anvil page is handed to you. Read it, then redo the edit so it complies.',
      'Write C# files with Edit/Write, not with shell redirection, so this check can run.',
      terp ? 'Before hand-rolling hosting, actor registration, actor lookup, backoff, entity regions or metrics timers: use Terp (page below).' : '',
      terp ? `\n${terp}` : '',
    ].join('\n');
    if (terp) { const seen = loadState(input); seen.add('terp'); saveState(input, seen); } // sheet is already in context, do not block for it again
    emit({ hookSpecificOutput: { hookEventName: input.hook_event_name ?? 'SessionStart', additionalContext: text } });
    log({ ...who, injected: text.length });
  } else if (mode === 'gate') {
    const ti = input.tool_input ?? {};
    const file = ti.file_path ?? '';
    if (!/\.cs$/i.test(file)) process.exit(0);
    let existing = ''; try { existing = fs.readFileSync(file, 'utf8'); } catch { /* new file */ }
    const incoming = [ti.content, ti.new_string, ...(ti.edits ?? []).map((e) => e.new_string)].filter(Boolean).join('\n');
    const text = `${existing}\n${incoming}`;
    const seen = loadState(input);
    const terpRepo = usesTerp(cwd);
    const due = TOPICS.filter(([id, , test]) => !seen.has(id) && (id !== 'terp' || terpRepo) && test(file, text));
    if (!due.length) { log({ ...who, file: path.basename(file), allow: true }); process.exit(0); }
    const body = due.flatMap(([, pages]) => pages).map((rel) => { const c = page(rel); return c ? `\n\n===== Anvil: ${rel} =====\n${c}` : ''; }).join('');
    due.forEach(([id]) => seen.add(id));
    saveState(input, seen);
    if (!body.trim()) { log({ ...who, file: path.basename(file), allow: 'no pages found', docs }); process.exit(0); }
    const reason = `Anvil check: this edit to ${path.basename(file)} touches conventions you have not been given yet in this context (${due.map(([id]) => id).join(', ')}). ` +
      'It was NOT applied. Read the rules below, check your intended change against them (project AGENTS.md overrides win), then make the edit again. ' +
      `These topics will not block again.${body}`;
    emit({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason } });
    log({ ...who, file: path.basename(file), deny: due.map(([id]) => id), bytes: reason.length });
  }
} catch (e) {
  log({ error: String(e?.stack ?? e) });
}
process.exit(0);
