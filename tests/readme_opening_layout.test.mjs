// The README's opening, in the order the operator approved on 2026-12-13 for all three READMEs (Community, Enterprise,
// this skill): the name and a two-sentence opening; a tagline, links and the badges; a GIF of what the client sees (no
// logo); Description (three sentences); Features (eight bullets); What's New (the release headline, three points, the
// install line, a CHANGELOG link); the rest as it was. What's New keeps the headline only: the per-release detail lives
// in CHANGELOG.md, which does not ship (tests/distribution.test.mjs), so every CHANGELOG link here is absolute.
//
// The cut removed the "## Current release" runs (one line per release back to 0.2.42). Every limit those runs carried
// that still holds stayed in What's New ("Still in force.") or moved to the section it belongs to; this test holds each
// one where it now lives, so a later cut cannot drop it. Compression is where hedges die: the pins are the hedges.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const README = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
const lines = README.split('\n');
const v = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;
const CHANGELOG_URL = 'https://github.com/nsasoft/nsauditor-ai-agent-skill/blob/main/CHANGELOG.md';
const GIF = '<p align="center"><img width="100%" src="https://raw.githubusercontent.com/nsasoft/nsauditor-ai/main/docs/img/scan-demo.gif" alt="A recorded terminal session: Community 1.6.0 scans a test container and prints what it found"></p>';

function headingIndex(text) {
  const i = lines.findIndex((l) => l.trim() === text);
  assert.notEqual(i, -1, `heading missing: ${text}`);
  return i;
}
// A `# comment` inside a fenced block is not a heading: mark the fenced lines once.
const fenced = (() => { let open = false; return lines.map((l) => { if (/^\s*```/.test(l)) { open = !open; return true; } return open; }); })();
/** The body under a heading, up to the next heading of the same or a higher level (outside fenced code). */
function section(heading) {
  const level = /^#+/.exec(heading)[0].length;
  const start = headingIndex(heading);
  let end = lines.findIndex((l, i) => i > start && !fenced[i] && new RegExp(`^#{1,${level}} `).test(l));
  if (end === -1) end = lines.length;
  return lines.slice(start + 1, end).join('\n');
}
// A sentence ends at . ! or ? followed by space and a capital, a bold run, a code span or a link.
const sentences = (text) => text.replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+(?=[A-Z*`[])/).filter(Boolean);
const flat = (s) => s.replace(/\s+/g, ' ');

// C2 (architect [829dcc] on 74b35c6): the retired wording of the 1.7.1 link removal ("a CVE id the scan did not find", which
// leaves out an id the scan listed but did not attribute) stays out of the README; the 1.7.1 section's words are used.
test('the README never says the 1.7.1 link removal is for "a CVE id the scan did not find"', () => {
  const r = README;
  assert.doesNotMatch(r, /CVE id the scan did not find/);
  assert.match(r, /a CVE id the check marked, one that is not among the scan's own CVE findings/);
});

test('(q) the sentence counter counts what a reader counts', () => {
  assert.equal(sentences('One sentence here. `SKILL.md` is two. [Three](#x) is three.').length, 3);
  assert.equal(sentences('Scan → CVE lookup → remediation report (see [x](#y)).').length, 1);
});

test('the opening comes in the approved order, before any second-level heading, with no logo', () => {
  const firstH2 = lines.findIndex((l) => /^## /.test(l));
  const head = lines.slice(0, firstH2).join('\n');
  assert.equal(lines[0], '# NSAuditor AI Agent Skill');
  const at = (re) => { const m = head.search(re); assert.notEqual(m, -1, `missing in the opening: ${re}`); return m; };
  const opening = at(/^\*\*NSAuditor AI Agent Skill\*\* /m);
  const tagline = at(/^\*\*Give any AI coding agent instant fluency with NSAuditor AI\.\*\*$/m);
  const links = at(/\[npm\]\(https:\/\/www\.npmjs\.com\/package\/nsauditor-ai-agent-skill\) · \[Website\]\(https:\/\/www\.nsauditor\.com\/ai\/\) · \[Docs\]\(/);
  const badges = at(/^\[!\[npm\]/m);
  const gif = at(/<img /);
  assert.ok(opening < tagline && tagline < links && links < badges && badges < gif, 'order: opening, tagline, links, badges, GIF');
  assert.equal(lines[firstH2], '## Description', 'Description is the first second-level heading');
  // No logo: the GIF is the only image in the opening, and every other picture there is a badge.
  assert.equal((head.match(/<img /g) || []).length, 1, 'one <img> in the opening: the GIF');
  assert.equal((head.match(/!\[/g) || []).length, (head.match(/\[!\[/g) || []).length, 'no markdown image outside a badge');
});

test('the opening paragraph is two sentences', () => {
  const para = lines.find((l) => l.startsWith('**NSAuditor AI Agent Skill** '));
  assert.equal(sentences(para).length, 2, para);
  assert.match(para, /any MCP-aware agent\.$/);
});

test('the GIF is the approved tag, by absolute URL (it lives in the public Community repo)', () => {
  assert.equal(lines.filter((l) => l === GIF).length, 1, 'the GIF line, byte for byte');
});

test('Description is three sentences; Features carries eight bullets; the sections run in the approved order', () => {
  const desc = section('## Description').split('\n\n').map((p) => p.trim()).filter(Boolean);
  assert.equal(desc.length, 1, 'Description is one paragraph');
  assert.equal(sentences(desc[0]).length, 3, desc[0]);
  const bullets = section('## Features').split('\n').filter((l) => /^- \*\*/.test(l));
  assert.equal(bullets.length, 8);
  const order = ['## Description', '## Features', "## What's New", "## What's Inside", '## Quick Start', '## What the Agent Learns',
    '## Prerequisites', '## Editions', '## Related', '## License'];
  const idx = order.map(headingIndex);
  assert.deepEqual([...idx].sort((a, b) => a - b), idx, `section order: ${order.join(' → ')}`);
});

test("What's New is the headline only: the release line, four points, the install line, a CHANGELOG link", () => {
  assert.equal(lines.some((l) => l.trim() === '## Current release'), false, 'the old heading is gone');
  const wn = section("## What's New");
  assert.ok(wn.split('\n').length <= 20, `What's New runs ${wn.split('\n').length} lines`);
  assert.ok(wn.length <= 4800, `What's New runs ${wn.length} characters`);
  // The release/date line keeps its form: Enterprise's agent_skill_edition_claims CENSUS reads the paragraph that opens
  // **<version>** for the Community floor, so the floor statement stays on it.
  const rel = wn.split('\n').find((l) => l.startsWith(`**${v}** `)) ?? '';
  // RE-POINTED at 1.8.3 (EE 2.11.1): no floor bump, and it says the floor it keeps. The PRE-PUBLISH marker flips to the publish date at release (CLAUDE.md, rule 7), so the date
  // position takes either form; every other byte is pinned.
  assert.match(rel, /^\*\*1\.8\.3\*\* \((?:⏳ PRE-PUBLISH — opened 2026-12-24, NOT YET ON npm|\d{4}-\d{2}-\d{2})\) — paired with \*\*Enterprise 2\.11\.1 \/ Community 1\.8\.3\*\*\. Requires Community >= 1\.8\.0, unchanged from 1\.8\.2; Node\.js 24\.24\.0 or newer\./, rel);
  assert.match(rel, /\]\(#versions\)/, 'the release line points at the floor teaching');
  assert.equal((wn.match(/^\d\. \*\*/gm) || []).length, 4, 'four numbered points');
  const point = (n) => wn.split('\n').find((l) => l.startsWith(`${n}. **`)) ?? '';
  // Point 1: the withdrawn insurer statements, and the SOC 2 figure SKILL.md's edition table kept.
  assert.match(point(1), /^1\. \*\*A CIS Controls v8 report from Enterprise 2\.11\.0 or earlier says what cyber-insurers require: never quote it \(Enterprise 2\.11\.1\)\.\*\*/);
  assert.match(point(1), /never that an insurer will accept them/);
  assert.match(point(1), /9 covered and 5 partial, where 1\.8\.2 read 10 and 4/);
  // Point 2: the no-trail failure, the sixteen partials, and the five matrices that move.
  assert.match(point(2), /^2\. \*\*An AWS account with no visible CloudTrail trail fails the logging controls, and sixteen controls that one scan cannot attest read PARTIAL, not PASS \(Enterprise 2\.11\.0\)\.\*\*/);
  assert.match(point(2), /as the changed mapping, not as a regression/);
  assert.match(point(2), /PCI DSS 10, 18 and 44;.*CIS Controls v8 12, 28 and 113\./);
  // Point 3: an unread S3 setting is a gap.
  assert.match(point(3), /^3\. \*\*An S3 setting the scan could not read is an evidence gap, never a clean bucket \(Enterprise 2\.11\.0\)\.\*\*/);
  // Point 4: the 1.8.0 changes a reader coming from 1.7.0 or earlier still needs.
  assert.match(point(4), /^4\. \*\*From skill 1\.7\.0 or earlier, two 1\.8\.0 changes still apply\.\*\*/);
  assert.match(point(4), /Build the store with `nsauditor-ai feed sync`, or import the NVD files you downloaded with `nsauditor-ai feed import`/);
  assert.match(point(4), /until a store is present, every CVE lookup is a coverage gap and no CVE row is reported/);
  assert.match(point(4), /the env block of the MCP client's config, or the file it names with `NSA_ENV_FILE`/);
  // The install line carries R3's first sentence (EE tasks/release-2.8.0-drafts.md section 4).
  const install = wn.split('\n').find((l) => l.startsWith('Install both')) ?? '';
  assert.ok(install.includes("Upgrade both packages together: beside a Community older than 1.8.0, Enterprise 2.11.1 does not load, and the command line says so (`EE_CE_BELOW_FLOOR`)."), install);
  assert.match(wn, /npm install -g nsauditor-ai@latest @nsasoft\/nsauditor-ai-ee@latest/);
  assert.match(wn, /npx nsauditor-ai-agent-skill@latest install/);
  assert.ok(wn.includes(`](${CHANGELOG_URL})`), 'the CHANGELOG link, absolute');
  // No account of who asked, and nothing internal, anywhere in the README.
  assert.doesNotMatch(README, /partners? asked|pitch PDF|isolated-network story/i);
  assert.doesNotMatch(README, /^\*\*Prior: /m, 'the Prior: runs live in CHANGELOG.md');
});

test("the 51 / 59 figures are the shipped matrix's (when the Enterprise checkout is beside this one)", (t) => {
  const data = path.join(ROOT, '..', 'nsauditor-ai-ee', 'data', 'compliance', 'nist-800-171.json');
  if (!fs.existsSync(data)) { t.skip(`no Enterprise checkout at ${data}; the figures are declared in the test above`); return; }
  const s = JSON.parse(fs.readFileSync(data, 'utf8')).coverageSummary;
  assert.equal(s.covered.length + s.partial.length, 51, 'mapped = covered + partial');
  assert.equal(s.outOfScope.reduce((n, g) => n + g.ids.length, 0), 59, 'out of scope');
});

test("the limits the old release runs carried: kept in What's New, or moved to their own sections", () => {
  const has = (where, text, ...needles) => { for (const n of needles) assert.ok(flat(text).includes(n), `${where} lost: ${n}`); };
  // What's New › Still in force: Enterprise 1.3.0's two measured limits (tests/teaching_honesty pins the wording too).
  const still = section("## What's New").split('\n').find((l) => l.startsWith('**Still in force.**')) ?? '';
  has("What's New › Still in force", still,
    'two measured limits — a scan made before Enterprise 1.3.0 could not record a plugin left out of it, so in a comparison with one an agent\'s row that scan lacks is not refused',
    'Nmap plugin (024) alone records no port oracle', 'include the port scanner (003)', '](#limits-the-agent-keeps)');
  // MOVED at 1.7.0: the Community 1.6.0 hedges the 1.6.0 What's New carried, kept whole, now under Limits › Since Community 1.6.0.
  const since160 = section('### Limits the agent keeps').split('\n').find((l) => l.startsWith('- **Since Community 1.6.0.**')) ?? '';
  has('Limits › Since Community 1.6.0', since160, 'reads a host with no open port as measured only where every TCP port the Port Scanner probed refused',
    'On a port where a later scan\'s TLS scanner wrote a TLS record',
    'a weak TLS version held out of MTTR (TLS VERSION NOT MEASURED), or a certificate or weak-cipher finding held on a port where no TLS handshake completed (TLS HANDSHAKE NOT OBSERVED), is never read as fixed',
    'the Zero Trust assessment no longer raises a false HIGH finding over a port that refused Ping Checker\'s fallback connection');
  // The grade-table hedge lives in references/workflows.md, not SKILL.md, so it moved to the What the Agent Learns row that
  // names the recipes rather than under Limits, whose opening says SKILL.md carries every limit listed there.
  const workflowRow = section('## What the Agent Learns').split('\n').find((l) => l.startsWith('| **Workflow patterns** |')) ?? '';
  has('What the Agent Learns › Workflow patterns', workflowRow, 'grades SSLv2 and SSLv3 High, as Community 1.6.0 does (graded, not detected)');
  // Prerequisites › Versions: the floor teaching, the release each change needs, the runtime.
  const versions = section('### Versions');
  // RE-POINTED at 1.7.0 (a floor bump to Community 1.7.0): the floor paragraph states the new floor, the 2.7.0 measurement
  // and what it did not cover, and the newer Community's fixes; the 1.6.0 paragraph's Community 1.5.0/1.6.0 clauses moved to
  // the dated paragraph after it (Enterprise 2.6.0 and earlier), kept whole.
  // RE-POINTED at 1.8.0 (a floor bump to Community 1.8.0): the 2.8.0 measurement (R3, EE v600) and what it did not cover; the
  // 2.7.0 measurement kept as dated history; Community 1.7.1's report fix moved from What's New to the dated paragraph.
  const floor = lines.find((l) => l.startsWith(`**Skill ${v} pairs with Enterprise 2.11.1 / Community 1.8.3.**`)) ?? '';
  assert.ok(versions.includes(floor) && floor.length > 1000, 'the floor paragraph sits under Prerequisites › Versions');
  has('Versions floor paragraph', floor, 'A Community FLOOR BUMP: requires Community >= 1.8.0',
    'The peer is optional and `npm install -g` does not enforce it', 'AWS and GCP scans below the floor were not driven',
    'Of these rows, only the `license --plugins` and `scan --host azure` rows have been measured for Enterprise 2.11.1, 2.11.0, 2.10.0 and 2.8.0, as above.',
    'Enterprise 2.11.1 showed the same `license --plugins` and `scan --host azure` rows beside Community 1.7.1 (measured 2026-12-24 on a tarball packed from Enterprise 2.11.1\'s code before its release texts were final), and loaded beside Community 1.8.0 and 1.8.3',
    'Enterprise 2.11.0 showed the same `license --plugins` and `scan --host azure` rows beside Community 1.7.1 (measured 2026-12-23 on a tarball packed from Enterprise 2.11.0\'s code before its release texts), and loaded beside Community 1.8.0 and 1.8.2',
    'Enterprise 2.10.0 showed the same `license --plugins` and `scan --host azure` rows beside Community 1.7.1 (measured 2026-12-21 on a tarball packed from Enterprise 2.10.0\'s code before its release texts), and loaded beside Community 1.8.0 and 1.8.2',
    // R3 (EE v600): the scan row measured on a tarball packed from 2.8.0's code beside Community 1.7.1; the MCP reading there; what was not.
    '`nsauditor-ai scan --host azure` prints that line and `[EE] Enterprise is installed but FAILED TO LOAD`, writes no compliance report, exits 1 and records `eeLoadError` with `EE_CE_BELOW_FLOOR` in the scan\'s conclusion.',
    'Below the floor, the MCP server is Community\'s: with Community 1.7.1, `get_vulnerabilities` still sends its lookup to NIST under `NSAUDITOR_OFFLINE_ONLY=1`, and the MCP server prints no refusal.',
    '`license --status` and the MCP server\'s `scan_cloud` rows below this floor have not been measured for Enterprise 2.8.0, and neither `license --status` nor the MCP server has been measured for Enterprise 2.11.1, 2.11.0 or 2.10.0.',
    'that install has not been measured for this release', 'Install the paired versions, or Community first',
    'Enterprise 2.11.1 accepts Community 1.8.0 or newer, and 1.8.3 is the current Community release',
    'installs anyway (measured for Enterprise 2.1.0), while the air-gap `install.sh` refuses');
  has('Versions', versions, 'the `grc push` command line is Community\'s and needs Community 1.5.0 or newer',
    'with Community 1.3.0 these three read as before, without any warning',
    'the Ping Checker fix and Enterprise\'s hold on a weak TLS version a later scan did not measure are Community 1.6.0\'s',
    'with Community 1.5.0, an unsigned folder cannot be pushed, and MTTR counts such a version closed, as Enterprise 2.5.0 did',
    'Under Enterprise 2.6.0 and earlier, whose floor was Community 1.3.0,', 'Every Community release Enterprise 2.11.1 accepts has all of these',
    // MOVED at 1.8.0 from What's New point 3: Community 1.7.1's report fix, its reach and its limit, in the 1.7.1 section's words.
    'the HTML AI report never loads an image the model wrote (every Community release from 0.1.0 through 1.7.0 rendered one',
    'a report written earlier still loads it when opened');
  // Quick Start › Claude Code: the marketplace and where it does not reach.
  has('Quick Start › Claude Code', section('### Claude Code'), '/plugin marketplace add nsasoft/nsauditor-ai-agent-skill',
    'A marketplace reaches **Claude Code only**; Claude Desktop accepts skills only as an uploaded zip, and skills do not sync between surfaces');
  // What's Inside: the reading note for the derived markers in SKILL.md.
  has("What's Inside", section("## What's Inside"), 'Quote the text; the markers are only how it stays current.');
  // What the Agent Learns › Limits the agent keeps.
  const lim = section('### Limits the agent keeps');
  has('Limits › NIST SP 800-171', lim, 'never a CMMC certification, never a FedRAMP authorization, never a MET / NOT MET determination, and never an SPRS score',
    'Rev 3 is a different 97-requirement universe, and answering a Rev 3 question with Rev 2 output is drift',
    'the scanner cannot see CUI, cannot tell FCI from CUI, and cannot see an enclave boundary');
  has('Limits › signed packs', lim, 'never a vendor attestation, never proof the scan ran, and never proof the findings are true',
    '**relative to operator key custody**', '**not the directory and not the pack**',
    'an edited report fails while the signature itself still reads VERIFIED', 'which an agent must never report as a verification failure');
  has('Limits › suppression signing', lim, '**for approvers whose registry entry carries key material**',
    'records that no check ran and never that one failed, and must not be reported as tampering', '**CLI-only**; no MCP tool reaches them');
  has('Limits › clock attestation', lim, 'The NTP clock attestation is **WITHDRAWN**',
    'there is no `NSAUDITOR_NTP_*` environment variable and there never was one', 'it is NOT on a roadmap',
    'an outbound call to a third party, off by default', 'a null `probedAt` is not a failed probe');
  has('Limits › RFC 3161', lim, 'a missing `.tsr` beside a `.sha256` means refused, not failed', '`tsa_imprint_mismatch`');
  has('Limits › FIPS', lim, 'approved *algorithms*, explicitly not a validated *module*');
  has('Limits › sovereign clouds', lim, 'refuse rather than silently reporting on the wrong estate', 'an agent summarising a clean Azure result names the estate');
  has('Limits › coverage', lim, '**per-plugin static capability boundary**', 'an empty or short list is **never** a claim of full coverage',
    'a Neptune estate is explicitly unaudited', 'DocumentDB Elastic clusters', 'The DNS-posture audit (060) declines an IP-address target');
  has('Limits › unread is not empty', lim, 'is an evidence gap, never an empty project or subscription',
    'never reported as missing trails or as a permission to grant, wherever the account\'s enabled regions can be read');
  has('Limits › evidence', lim, 'never quote a gap line to a user as remediation', 'built for auditor review, not as already accepted',
    'a pack produced earlier is not corrected');
  has('Limits › GRC push', lim, 'The connectors are early access and not validated against live tenants',
    'driven against captured requests only, never a live tenant', 'never on the isolated one', 'a key or registry inside the saved folder is refused',
    'with one documented exception on Vanta', 'Drata ignores the idempotency key, so a second push from the same folder creates duplicate records in Drata',
    'the endpoint is in the vendor\'s early-access programme, so a customer needs that access', 'accepted for processing, not processed',
    '`COMPLIANCE_GRC_VERIFY=1` is refused', 'sent under every redaction mode, `remove` included');
  has('Limits › reports', lim, 'held NOT COMPARABLE (`port-not-measured`) as fixed or as new', 'covers part of the scan',
    'has not been verified against a live Jira instance', 'is a fatal error rather than a silent default', 'title still names EternalBlue on every host');
  has('Limits › refusals', lim, 'refuse a redirect', 'names a host outside googleapis.com', 'a Cloud Storage client bound to a custom endpoint',
    'a redirect from the AI provider\'s address is not followed',
    // Fold (4): the security instruction Community 1.4.1's run carried stays, scoped to the releases it concerns.
    'set it to the final URL (`OLLAMA_BASE_URL` for Ollama)',
    // RE-POINTED at 1.7.0: the floor no longer admits 1.3.0 or 1.4.0, so "which the floor still admits" turned false; the
    // instruction stays, scoped to the releases it concerns, with the floor that admitted them dated.
    'Community 1.3.0 and 1.4.0, which the floor admitted until Enterprise 2.7.0 raised it to Community 1.7.0, follow such a redirect: upgrade Community',
    'If you ran Community 1.4.0 or earlier and its provider address ever redirected to a host you do not control, rotate the provider key and treat the scan data of those runs as disclosed to that host');
  has('Limits › tools', lim, '`compliance_matrix` is open at every tier but needs the Enterprise package installed');
  assert.doesNotMatch(flat(README), /which the floor still admits/, 'the 1.3.0 floor no longer admits 1.3.0 or 1.4.0 at 1.7.0');
});

// Fold (2) from the architect's review of the Community cut: with a cloud key the AI assessment is written at the provider,
// so no sentence may place analysis on the user's machine. FOURTH QUADRANT FIRST: the predicate refuses the Community wording
// it was found in and accepts the honest forms.
const LOCAL_ANALYSIS = /\banalys[ie]s\b[^.]*\b(?:on your (?:own )?(?:machine|host|infrastructure)|locally)\b|\b(?:on your (?:own )?(?:machine|host|infrastructure)|locally)\b[^.]*\banalys[ie]s\b/i;
test('(q) the local-analysis predicate: refuses "analysis … run on your machine", accepts result fusion and the provider-scoped AI step', () => {
  assert.ok(LOCAL_ANALYSIS.test('Scanning, analysis, licence verification and report generation all run on your machine.'));
  assert.ok(LOCAL_ANALYSIS.test('The analysis runs locally.'));
  assert.equal(LOCAL_ANALYSIS.test('Scanning, result fusion and report generation run on your machine.'), false);
  assert.equal(LOCAL_ANALYSIS.test('The optional AI step sends scan data only to the provider you configure.'), false);
});
test('no README sentence says analysis runs on the user\'s machine', () => {
  const bad = sentences(README).filter((s) => LOCAL_ANALYSIS.test(s));
  assert.deepEqual(bad, []);
});

// 2026-12-13 (developer seat, review of the cut): the 800-171 refusal line said all four refusals were "each a
// C3PAO's determination", which is false of a FedRAMP authorization and of an SPRS score. Keep the four refusals;
// attribute only what an assessor determines.
test('the 800-171 refusals attribute to a C3PAO only what an assessor determines', () => {
  assert.doesNotMatch(README, /each is a C3PAO's determination/);
  assert.match(README, /never a CMMC certification, never a FedRAMP authorization, never a MET \/ NOT MET determination, and never an SPRS score — none of them is a scan's to give/);
  assert.match(README, /MET \/ NOT MET and a CMMC Level 2 certification are an assessor's determination, a C3PAO's in a third-party assessment/);
});

// 2026-12-13, architect [786466] C1 on e33b7b5: the README's limit list is a selection (21 of 73 removed limit
// statements live only in SKILL.md, references/ or the CHANGELOG), so it may not present itself as the rest.
test('the README presents its limit list as a selection and names SKILL.md as the complete source', () => {
  assert.doesNotMatch(README, /The other limits[^.]*are under/);
  assert.match(README, /that list is not complete, and `SKILL\.md` carries every one the agent is taught/);
  assert.match(README, /These are the limits most often misread; `SKILL\.md` carries all of them/);
});

test('references/plugins.md states the PCI DSS triple the Enterprise data ships (when the Enterprise checkout is beside this one)', (t) => {
  const data = path.join(ROOT, '..', 'nsauditor-ai-ee', 'data', 'compliance', 'pci-dss.json');
  if (!fs.existsSync(data)) { t.skip(`no Enterprise checkout at ${data}`); return; }
  const s = JSON.parse(fs.readFileSync(data, 'utf8')).coverageSummary;
  const oos = s.outOfScope.reduce((n, g) => n + (g.ids?.length ?? 1), 0);
  const text = fs.readFileSync(path.join(ROOT, 'references', 'plugins.md'), 'utf8');
  const said = [...text.matchAll(/(\d+) covered, (\d+) partial, (\d+) declared out of scope/g)].map((m) => m.slice(1).map(Number));
  assert.deepEqual(said, [[s.covered.length, s.partial.length, oos]]);
});
