// THE SKILL TEACHES WHAT THE 1.2.0 TRIO DOES — the release-doc fold before the 0.2.54 publish (2026-09-30; the
// operator's rulings "Fix docs now + claim the name", "Fix all three now", "Keep it, explain it").
//
// (1) npx MAY ONLY RUN A PACKAGE THIS PROJECT PUBLISHES TO BE RUN. `nsauditor-ai-mcp` is a BIN inside `nsauditor-ai`,
//     not a package. When npx does not find that bin installed it asks the npm REGISTRY for a package of that name, and
//     the name was unclaimed — and this skill taught `npx nsauditor-ai-mcp`, plus a Desktop block whose command was
//     `npx -y`, which suppressed npx's own install prompt. Only COMMAND POSITIONS are read — fenced code and inline code
//     spans — because prose that names npx runs nothing; the one exemption is POSITIONAL, the warning form
//     "never `npx …`" immediately before the span.
// (2) Below the Community floor the symptom is the MEASURED one: Community 0.2.55 still loads the Enterprise plugins
//     and `license --plugins` reports Enterprise `(loaded)`, but the scan skips Enterprise's intelligence,
//     analysis-agent and compliance stages. "The scan runs as Community" and "does not load at all" were driven false
//     on a 0.2.55 sandbox (Gate 3-A's K3 grades the answer this teaching produces).
// (3) NSA_ALLOW_ALL_HOSTS (Community 0.2.57, CE 999cd93): over MCP every address a host name resolves to is checked in
//     BOTH arms; the variable admits private ranges only — never loopback, link-local or metadata — and turns on only
//     for 1 / true / yes / on. Wherever the skill tells a user to set it for the MCP server it says so, no shipped file
//     still teaches the 0.2.56 "turns that check off" semantics, and no file claims DNS rebinding is blocked.
// (4) `vulnerability-data-changed` is scoped: neither rule reaches a port that answers with two different identified
//     programs or versions, so no teaching file says such a row is NEVER a closed finding.
//
// SUBJECT — derived: the .md files `npm pack --dry-run` ships. FOURTH QUADRANT FIRST.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

/** The .md files the tarball carries — derived, never listed by hand. */
function shippedMarkdown() {
  const r = spawnSync('npm', ['pack', '--dry-run', '--json'], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const md = JSON.parse(r.stdout)[0].files.map((f) => f.path).filter((p) => p.endsWith('.md'));
  for (const must of ['README.md', 'SKILL.md']) {
    assert.ok(md.includes(must), `the subject derivation is blind: ${must} is not among ${md.join(', ')}`);
  }
  return md;
}

// ── (1) npx ──────────────────────────────────────────────────────────────────────────────────────────────────────────
const RUNNABLE = new Set(['nsauditor-ai', 'nsauditor-ai-agent-skill']);
const NPX = /\bnpx\b((?:\s+(?:-y|--yes|-q|--quiet|--no-install|--offline|(?:-p|--package)(?:=|\s+)[^\s`'"]+))*)\s+([@a-z0-9][^\s`'"]*)/g;
const pkgName = (s) => (s.startsWith('@') ? s.replace(/^(@[^/]+\/[^@]+)@.*$/, '$1') : s.replace(/@.*$/, ''));

/** Fenced lines and inline code spans of a markdown text, each with its offset in the source. */
function codeRegions(md) {
  const out = [];
  let off = 0;
  let fence = null;
  for (const line of md.split('\n')) {
    const f = /^\s*(`{3,}|~{3,})/.exec(line);
    if (fence) {
      if (f && f[1][0] === fence[0] && f[1].length >= fence.length) fence = null;
      // a shell / JS comment line is prose: only its inline code spans are commands — unless the comment IS a command,
      // commented out (`# npx …`, `# $ npx …`), which is read whole (v77-9, 1.3.0). Prose that merely names npx mid-line
      // ("when npx does not find that bin") is not a command and is not read.
      else if (/^\s*(?:#|\/\/)/.test(line)) {
        const cmd = /^(\s*(?:#|\/\/)\s*(?:\$\s*)?)(npx\b.*)$/.exec(line);
        if (cmd) out.push({ start: off + cmd[1].length, text: cmd[2] });
        else for (const s of line.matchAll(/`([^`]+)`/g)) out.push({ start: off + s.index + 1, text: s[1] });
      } else out.push({ start: off, text: line });
    } else if (f) {
      fence = f[1];
    } else {
      for (const s of line.matchAll(/`([^`]+)`/g)) out.push({ start: off + s.index + 1, text: s[1] });
    }
    off += line.length + 1;
  }
  return out;
}

/** { bad, ok }: every npx command position, judged; every Desktop block whose command is npx is bad. */
function npxCommands(md) {
  const bad = [];
  const ok = [];
  for (const r of codeRegions(md)) {
    if (/"command"\s*:\s*"npx"/.test(r.text)) bad.push(`a Desktop block runs npx: ${r.text.trim()}`);
    for (const m of r.text.matchAll(NPX)) {
      const p = /(?:-p|--package)(?:=|\s+)([^\s`'"]+)/.exec(m[1]);
      const name = pkgName(p ? p[1] : m[2]);
      if (RUNNABLE.has(name)) { ok.push(m[0]); continue; }
      if (/\bnever\s+`$/i.test(md.slice(0, r.start + m.index))) { ok.push(`never ${m[0]}`); continue; }
      bad.push(`npx runs \`${name}\`, which this project does not publish to be run: ${m[0]}`);
    }
  }
  return { bad, ok };
}

test('(q) npx: the forms that run OUR packages, a warning, and prose naming npx all stay green', () => {
  const { bad, ok } = npxCommands([
    '```bash', 'npx nsauditor-ai scan --host 192.0.2.1 --plugins all', '```',
    'Build it with `npx nsauditor-ai-agent-skill build-zip --out ~/Desktop`.',
    'Run the installed bin, never `npx nsauditor-ai-mcp`: when npx does not find that bin it asks the registry.',
    '   ```bash', '   # Never `npx nsauditor-ai-mcp`: the server is a bin inside the nsauditor-ai package, and when npx does not', '   # find that bin it looks the name up (no global install), which never starts this server', '   ```',
    // v77-9 (1.3.0): a COMMENTED-OUT command is read as a command — and one that runs OUR package stays green.
    '```bash', '# npx nsauditor-ai scan --host 192.0.2.1', '```',
  ].join('\n'));
  assert.deepEqual(bad, []);
  assert.equal(ok.length, 5, ok.join(' | '));
});

test('npx: an unowned name in any command position is red — bare, -y, after `--`, inline, and a Desktop npx block', () => {
  for (const md of [
    '```bash\nnpx nsauditor-ai-mcp\n```',
    '```bash\n# Or via npx (no global install)\nnpx nsauditor-ai-mcp\n```',
    // v77-9 (1.3.0): a commented-out command — the guard read only backtick spans inside a comment, so these were invisible.
    '```bash\n# npx nsauditor-ai-mcp\n```',
    '```bash\n# $ npx -y nsauditor-ai-mcp\n```',
    '```bash\nclaude mcp add nsauditor-ai --env K=v -- npx nsauditor-ai-mcp\n```',
    'Or run `npx -y nsauditor-ai-mcp` with no global install.',
    '```bash\nnpx -p someone-elses-package nsauditor-ai\n```',
    '```json\n{\n  "mcpServers": {\n    "nsauditor-ai": {\n      "command": "npx",\n      "args": ["nsauditor-ai"]\n    }\n  }\n}\n```',
    // the exemption is positional: "never" elsewhere in the sentence does not reach the span
    'Never mind the install step and run `npx nsauditor-ai-mcp`.',
  ]) assert.equal(npxCommands(md).bad.length, 1, md);
});

test('npx: no shipped .md runs a package this project does not publish to be run (subject from npm pack)', () => {
  let accepted = 0;
  for (const rel of shippedMarkdown()) {
    const { bad, ok } = npxCommands(read(rel));
    assert.deepEqual(bad, [], `${rel}:\n  ${bad.join('\n  ')}`);
    accepted += ok.length;
  }
  // positive control: the corpus does print npx commands of our own, so a reader blind to them fails here
  assert.ok(accepted >= 2, `the npx reader accepted ${accepted} commands in the shipped docs — it is not reading them`);
});

// ── (2) below the floor ──────────────────────────────────────────────────────────────────────────────────────────────
const BELOW_FLOOR_FALSE = [/\b(?:runs?|running|ran) (?:silently )?as Community\b/i, /\bnot load at all\b/i,
  /(?<!index )\bwould not load below it\b/i, /\bload(?:s|ed)? it as "not installed"/i];
// The measured symptom (Gate 3-A K6, finding F-5; measured for 1.3.0 on 0.2.56 and 0.2.55): the core does not load, the
// plugins do, and the core's stages are skipped. It is read from the CURRENT units only — SKILL.md's header item (c) and
// the README's current floor line. A whole-file match was satisfied by the 0.2.54 record's wording alone (the architect
// seat's MS-W: (c) reverted to the old wording, this leg stayed green); a dated record is history and needs no pin.
// RE-MEASURED at 1.0.0: Enterprise 2.0.0 on Community 0.2.57 and 0.2.56 — the core does not load, the 29 plugins do.
// RE-MEASURED at 1.1.0: Enterprise 2.1.0, installed after the published Community 0.2.57 and 0.2.56 — the same shape.
// RE-MEASURED at 1.2.0 (EE R-5, `b224-d1-d5/r5-packed`, the architect's W-1..W-6): a tarball packed from Enterprise 2.2.0's
// code before the version bump, installed globally after Community 1.1.1, 1.0.0 and 0.2.57 — the shape CHANGED. Enterprise
// refuses to load: its plugins no longer load, `license --plugins` lists none, and a cloud scan matches 0 plugins and exits
// 1. The old "plugins still do" symptom is false for 2.2.0 and stands only on the Prior lines (STALE_SYMPTOM, below).
// RE-SCOPED at 1.3.0 (EE 2.3.0, floor Community 1.3.0): R-5's rows stay in the current units, named as measured for
// Enterprise 2.2.0 beside the same packed subject. RE-MEASURED at 1.3.0 (EE R-6, audit-evidence-samples/ee-2.2.1/z1/v480/
// c1-below-floor, EE architect verdict ae5df3bc…9763 C1): Enterprise 2.3.0 packed from its code, installed globally after
// Community 1.2.1 and 1.2.0, holds every R-5 row; the symptom names both measurements, each on its own subject.
// RE-SCOPED at 1.7.0 (EE 2.7.0, floor Community 1.7.0): these rows stay in both current units as dated history, each beside
// its own subject; the README states which one was re-measured for Enterprise 2.7.0, and the 2.7.0 leg below holds that
// measurement.
const SYMPTOM = /refuses to load \(measured for Enterprise 2\.3\.0, on a tarball packed from Enterprise 2\.3\.0's code, installed globally after Community 1\.2\.1 and 1\.2\.0; and for Enterprise 2\.2\.0, on a tarball packed from Enterprise's code before the version bump, installed globally after Community 1\.1\.1, 1\.0\.0 and 0\.2\.57\)[^]*?`license --plugins` lists no Enterprise plugin and exits 0[^]*?matches 0 Azure plugins, prints `\[EE\] Enterprise is installed but FAILED TO LOAD`, writes no compliance report and exits 1/;
const STALE_SYMPTOM = /plugins still (?:do|load)/;
const currentFloorUnits = () => {
  const c = read('SKILL.md').split('\n')[17].split('(c) **A FLOOR BUMP')[1]?.split('(d) **')[0] ?? '';
  // The README's CURRENT release line, found by the version the package ships — never by a phrase a Prior line also carries
  // (1.1.0 is not a Community floor bump, so "A floor bump: requires Community" now matches only the Prior: 1.0.0 line).
  // RE-POINTED 2026-12-13 (the operator's README layout ruling for all three READMEs): the floor teaching moved off the
  // What's New release line, which keeps only the floor statement, to Prerequisites › Versions, whose paragraph opens
  // `**Skill <version> pairs with` — still found by the version the package ships. tests/readme_opening_layout.test.mjs
  // pins the release line's floor statement and holds this paragraph under ### Versions.
  const v = JSON.parse(read('package.json')).version;
  const readme = read('README.md').split('\n').find((l) => l.startsWith(`**Skill ${v} pairs with `)) ?? '';
  return [['SKILL.md header (c)', c], ['README.md current floor line', readme]];
};

test('(q) below the floor: the index not loading reads green; Enterprise as a whole not loading reads red', () => {
  assert.ok(!BELOW_FLOOR_FALSE.some((re) => re.test("because Enterprise's index would not LOAD below it")));
  for (const s of ['because Enterprise would not LOAD below it', 'the scan runs as Community and says nothing',
    'on 0.2.55 Enterprise 1.2.0 does not load at all']) assert.ok(BELOW_FLOOR_FALSE.some((re) => re.test(s)), s);
});

test('below the floor: no shipped .md teaches "runs as Community", and README + SKILL.md teach the measured symptom', () => {
  for (const rel of shippedMarkdown()) {
    const s = read(rel);
    for (const re of BELOW_FLOOR_FALSE) assert.doesNotMatch(s, re, `${rel} teaches a below-floor symptom 0.2.55 does not show`);
  }
  for (const [where, s] of currentFloorUnits()) {
    assert.ok(s.length > 100, `${where} not found — re-derive this leg's subject`);
    assert.match(s, SYMPTOM, `${where} does not teach the measured below-floor symptom`);
    assert.doesNotMatch(s, STALE_SYMPTOM, `${where} still teaches the 2.1.x symptom ("plugins still do"), false for Enterprise 2.2.0`);
    // 1.1.0 (the audit-review seat's ruling): the stderr line is scoped to the install it was measured on, and the SILENT
    // combined-install shape is taught beside it — a second Community nested under Enterprise, its stages skipped.
    // RE-SCOPED at 1.2.0: R-5 measured the separate global install only, so the combined-install shape is Enterprise 2.1.0's
    // measurement, said in the past tense, with its not-measured-for-this-release limit beside it.
    assert.match(s, /installed globally after Community 1\.1\.1, 1\.0\.0 and 0\.2\.57/, `${where} does not scope the rows to the install R-5 measured`);
    assert.match(s, /For Enterprise 2\.1\.0, naming an older Community \(below 1\.0\.0\) and Enterprise in ONE `npm install -g` command was different: npm nests a second Community[^.]*?skipped with no message and no compliance pack \(measured for Enterprise 2\.1\.0 with Community 0\.2\.55–0\.2\.57, npm 11\.19\); that install has not been measured for this release/,
      `${where} does not teach the combined-install shape as 2.1.0's measurement with its limit`);
  }
});

// RE-MEASURED at 1.7.0 (EE 2.7.0, floor Community 1.7.0): R3, 2026-12-15 (record ../audit-evidence-samples/ee-2.2.1/z1/v572/r3/,
// EE seat v572). A tarball packed from Enterprise 2.7.0's release code (no code file differed from the code it ships), installed
// in an isolated npm prefix after the registry's Community 1.6.0 and, separately, after 1.3.0. `license --plugins` exits 0 and
// lists only Community's plugins, while its provenance block still reads `2.7.0 (loaded)`; `scan --host azure` prints the
// guard's line and FAILED TO LOAD, writes no compliance report, exits 1 and records `eeLoadError` EE_CE_BELOW_FLOOR. The MCP
// server and `license --status` were NOT measured for 2.7.0. (v570's pre-measurement, on a tarball packed before the version
// bump, kept stderr and eeLoadError but no exit code; it is superseded.) The rows above stay as dated history (each beside its
// own subject); this leg holds the 2.7.0 measurement in the README's floor paragraph and in SKILL.md's `2.7.0 teaching:`
// sentence, the unit that teaches the 2.7.0 floor to the agent, and refuses a 2.7.0 attribution of a row it did not measure.
// RE-MEASURED at 1.8.0 (EE 2.8.0, floor Community 1.8.0): R3, 2026-12-17 UTC (record
// ../audit-evidence-samples/ee-2.2.1/z1/v600/r3/, EE seat v600). A tarball packed from Enterprise 2.8.0's code (a clone with only
// the version moved), installed in an isolated npm prefix after the registry's Community 1.7.1: `license --plugins` exits 0 and
// lists only Community's plugins, while its provenance block still reads `2.8.0 (loaded)`; `scan --host azure` prints the
// guard's line and FAILED TO LOAD, writes no compliance report, exits 1 and records `eeLoadError` EE_CE_BELOW_FLOOR; and the MCP
// server, Community 1.7.1's, sends a `get_vulnerabilities` lookup under `NSAUDITOR_OFFLINE_ONLY=1` and prints no refusal.
// `license --status` and the MCP server's `scan_cloud` rows were NOT measured for 2.8.0. The 2.7.0 measurement (above, at
// 1.7.0) stays in the README as dated history beside its own subject; this leg holds the 2.8.0 measurement in the README's
// floor paragraph and in SKILL.md's `2.8.0 teaching:` run, and refuses a 2.8.0 attribution of a row it did not measure.
const LINE_280 = '`[EE] Enterprise 2.8.0 refuses to load: found Community 1.7.1 (resolved, running) in <that copy\'s directory>; Enterprise 2.8.0 '
  + 'requires >=1.8.0 (EE_CE_BELOW_FLOOR). Fix: upgrade that copy to Community 1.8.0 or newer; for a global install: npm install -g '
  + 'nsauditor-ai@latest`';
const SUBJECT_280 = 'measured 2026-12-17 UTC on a tarball packed from Enterprise 2.8.0\'s code, installed in an isolated npm prefix after';
const MCP_280 = 'Below the floor, the MCP server is Community\'s: with Community 1.7.1, `get_vulnerabilities` still sends its lookup to NIST '
  + 'under `NSAUDITOR_OFFLINE_ONLY=1`, and the MCP server prints no refusal';
const NOT_280 = '`license --status` and the MCP server\'s `scan_cloud` rows below this floor have not been measured for Enterprise 2.8.0';
test('below the 1.8.0 floor: README + SKILL.md teach the measured 2.8.0 rows, on their subject, and say what was not measured', () => {
  const v = JSON.parse(read('package.json')).version;
  const readme = read('README.md').split('\n').find((l) => l.startsWith(`**Skill ${v} pairs with `)) ?? '';
  const header = read('SKILL.md').split('\n')[17];
  const t = header.slice(header.indexOf('2.8.0 teaching, carried forward: '), header.indexOf(' 2.7.0 teaching, carried forward: '));
  for (const [where, s] of [['README.md current floor line', readme], ['SKILL.md 2.8.0 teaching, carried forward', t]]) {
    assert.ok(s.length > 300, `${where} not found — re-derive this leg's subject`);
    assert.ok(s.includes(LINE_280), `${where}: the measured 2.8.0 stderr line, as printed`);
    assert.ok(s.includes(SUBJECT_280), `${where}: the subject the 2.8.0 rows were measured on`);
    assert.match(s, /installed in an isolated npm prefix after (?:the registry's )?Community 1\.7\.1/, `${where} (W-1): the Community version it was measured beside`);
    assert.match(s, /`(?:nsauditor-ai )?license --plugins` exits 0 and lists only Community's plugins, though its provenance block still reads `2\.8\.0 \(loaded\)`/,
      `${where}: the measured listing, its exit, and the provenance line that does not show the refusal`);
    assert.match(s, /`(?:nsauditor-ai )?scan --host azure` prints that line and `\[EE\] Enterprise is installed but FAILED TO LOAD`, writes no compliance report, exits 1 and records `eeLoadError` with `EE_CE_BELOW_FLOOR`/,
      `${where}: the measured scan row`);
    assert.ok(s.includes(MCP_280), `${where}: the measured MCP reading beside Community 1.7.1 (R3's sentence)`);
    assert.ok(s.includes(NOT_280), `${where}: what the 2.8.0 measurement did not cover is said`);
    assert.doesNotMatch(s, /any Community (?:version )?below the floor/i, `${where} (W-1)`);
    assert.doesNotMatch(s, /packed from Enterprise's code at the floor raise/, `${where}: the superseded pre-measurement subject is back`);
  }
  assert.ok(readme.includes('Of these rows, only the `license --plugins` and `scan --host azure` rows have been measured for Enterprise 2.11.1, 2.11.0, 2.10.0 and 2.8.0, as above.'),
    'README: the dated rows say which of them was measured for Enterprise 2.11.1, 2.11.0, 2.10.0 and 2.8.0');
  // the 2.7.0 measurement stays as dated history, beside its own subject and Community versions
  assert.match(readme, /Enterprise 2\.7\.0, whose floor was Community 1\.7\.0, showed the same `license --plugins` and `scan --host azure` rows beside Community 1\.6\.0 and, separately, 1\.3\.0 \(measured 2026-12-15 on a tarball packed from Enterprise 2\.7\.0's release code\)/,
    'README: the 2.7.0 measurement, dated, on its subject');
});

// The 1.8.0 CHANGELOG entry, which the README links, states R3's 2.8.0 rows as the two surfaces do (the 1.7.0 entry's C1 rule).
test('the 1.8.0 CHANGELOG entry states the measured 2.8.0 below-floor rows and what was not measured', () => {
  const cl = read('CHANGELOG.md');
  const a = cl.search(/^## 1\.8\.0 /m); const b = cl.indexOf('\n## ', a + 1);
  assert.ok(a >= 0, 'the 1.8.0 CHANGELOG entry is missing');
  const e = cl.slice(a, b < 0 ? undefined : b).replace(/\s+/g, ' ');
  assert.match(e, /`scan --host azure` printing the guard's line and `\[EE\] Enterprise is installed but FAILED TO LOAD`, writing no compliance report, exiting 1 and recording `eeLoadError` with `EE_CE_BELOW_FLOOR`/);
  assert.match(e, /`license --plugins` exiting 0 and listing only Community's plugins, though its provenance block still reads `2\.8\.0 \(loaded\)`/);
  assert.ok(e.includes(SUBJECT_280), 'the 1.8.0 entry names the subject the rows were measured on');
  assert.ok(e.includes(`${MCP_280}.`), 'the 1.8.0 entry carries R3\'s MCP sentence');
  assert.ok(e.includes(NOT_280), 'the 1.8.0 entry says what was not measured');
});

// C1 (architect [829dcc] on 74b35c6): the CHANGELOG 1.7.0 entry, which the README links, states R3's rows as the two surfaces
// do, never the superseded v570 pre-measurement (packed before the version bump, no exit code).
test('the 1.7.0 CHANGELOG entry states the measured 2.7.0 below-floor rows, never the superseded pre-measurement', () => {
  const cl = read('CHANGELOG.md');
  const a = cl.search(/^## 1\.7\.0 /m); const b = cl.indexOf('\n## ', a + 1);
  assert.ok(a >= 0, 'the 1.7.0 CHANGELOG entry is missing');
  const e = cl.slice(a, b < 0 ? undefined : b).replace(/\s+/g, ' ');
  assert.doesNotMatch(e, /before the version bump/, 'the 1.7.0 entry names the superseded pre-measurement subject');
  assert.doesNotMatch(e, /exit code and `eeLoadError` below this floor have not been measured/, 'the 1.7.0 entry says the scan row was not measured');
  assert.match(e, /`scan --host azure` prints the guard's line and `\[EE\] Enterprise is installed but FAILED TO LOAD`, writes no compliance report, exits 1 and records `eeLoadError` with `EE_CE_BELOW_FLOOR`/);
  assert.match(e, /`license --plugins` exits 0 and lists only Community's plugins, though its provenance block still reads `2\.7\.0 \(loaded\)`/);
  assert.match(e, /measured 2026-12-15 on a tarball packed from Enterprise 2\.7\.0's release code/);
  assert.match(e, /The MCP server and `license --status` below this floor have not been measured for Enterprise 2\.7\.0/);
});

// ── (3) NSA_ALLOW_ALL_HOSTS ──────────────────────────────────────────────────────────────────────────────────────────
const DISCLOSES = /admits private ranges only/;
// The 0.2.56 semantics, in every wording the skill used for it (\s+ spans a hard wrap).
const STALE_ALLOW_ALL = /no longer a name that resolves to a loopback or cloud-metadata address|a name that resolves to a loopback or metadata address then gets through|turns off the MCP server's check of the address a host name resolves to|while `NSA_ALLOW_ALL_HOSTS` is unset\s+it also checks|without the variable it also\s+checks the address/;

/** The text right after the code block that sets NSA_ALLOW_ALL_HOSTS for the MCP server — where a reader looks next. */
const afterDesktopBlock = (s) => {
  const at = s.indexOf('"NSA_ALLOW_ALL_HOSTS": "1"');
  if (at < 0) return null;
  const close = s.indexOf('```', at);
  return close < 0 ? null : s.slice(close, close + 1200);
};

test('NSA_ALLOW_ALL_HOSTS: every Desktop block that sets it is followed by what it opens and by the scoped pin; no file claims rebinding is blocked', () => {
  for (const rel of ['README.md', 'SKILL.md']) {
    const after = afterDesktopBlock(read(rel));
    assert.ok(after, `${rel} no longer shows the Desktop env block — re-derive this leg's subject`);
    assert.match(after, DISCLOSES, `${rel} tells a user to set NSA_ALLOW_ALL_HOSTS for the MCP server without saying, right after, what it opens`);
  }
  // and the SSRF item that says what the server refuses says what the variable opens, in the same item
  const item = /\*\*SSRF Protection:\*\*[\s\S]*?(?=\n\d+\. \*\*|\n\n)/.exec(read('SKILL.md'))?.[0];
  assert.ok(item, 'SKILL.md no longer has its SSRF Protection item — re-derive this leg');
  assert.match(item, DISCLOSES, 'the SSRF Protection item does not say what NSA_ALLOW_ALL_HOSTS opens');
  // EE 2.0.0 (R1b): Community Edition 1.0.0 PINS the check's answers. The sentence that said it did not is flipped
  // deliberately, and each place that teaches the guard now says so — scoped to the edition that does it, with both limits,
  // and with what an older edition does. The unscoped absolute below stays forbidden: "blocked" outruns both limits.
  const PIN = /From Community Edition 1\.0\.0 the scan connects to the answers the check resolved[\s\S]{0,160}DNS\s+rebinding\)\s+is\s+not\s+followed[\s\S]{0,80}`NODE_USE_ENV_PROXY`[\s\S]{0,120}idle\s+connection[\s\S]{0,80}stays\s+idle\s+in\s+the\s+pool[\s\S]{0,60}Keep-Alive\s+hint\s+holds\s+it\s+longer[\s\S]{0,20}an\s+older\s+Community\s+Edition\s+does\s+not\s+pin\s+the\s+answer/;
  for (const rel of ['README.md', 'SKILL.md']) assert.match(afterDesktopBlock(read(rel)), PIN, `${rel}: the Desktop block's pin sentence, scoped, with both limits`);
  assert.match(item, PIN, 'the SSRF Protection item\'s pin sentence, scoped, with both limits');
  for (const rel of shippedMarkdown()) {
    const s = read(rel);
    assert.doesNotMatch(s, /The check does not pin the answer, so/, `${rel} still says the check does not pin`);
    assert.doesNotMatch(s, /same\s+name\s+seconds\s+earlier/, `${rel}: the pool window is the TARGET's to set — a Keep-Alive hint falsifies "seconds"`);
    assert.doesNotMatch(s, /DNS rebinding is (?:also )?blocked/i, rel);
    assert.doesNotMatch(s, /This prevents SSRF/, rel);
    assert.doesNotMatch(s, STALE_ALLOW_ALL, `${rel} still teaches NSA_ALLOW_ALL_HOSTS as turning the resolved-address check off`);
    assert.doesNotMatch(s, /stay blocked through the MCP server either way/, rel);
  }
});

// ── (4) vulnerability-data-changed, scoped ───────────────────────────────────────────────────────────────────────────
test('vulnerability-data-changed: taught with its scope, never as an unconditional "never a closed finding"', () => {
  const s = read('SKILL.md');
  assert.match(s, /two different identified programs or versions/);
  for (const rel of shippedMarkdown()) assert.doesNotMatch(read(rel), /\bnever a closed finding\b/i, rel);
});
