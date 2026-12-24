// WHAT THE SKILL TEACHES ABOUT COMPARING RUNS AND ABOUT scan_host (0.2.54 build 3 — the audit seat's ruling on the
// Gate 3-A preparation: fold all seven teaching defects, plus the decision-tree row and the scan_host scope).
//
// (1) references/workflows.md taught comparing runs BY HAND — "scan_host twice … compare the two scan outputs yourself …
//     diff the per-run out-dirs … New/resolved findings". Done by hand, that is the false clean 1.2.0 exists to close:
//     a finding that vanished because its port went unmeasured, its lookup failed, its agent did not run, or the
//     vulnerability data changed reads RESOLVED. The comparison is `report --since`, which states what it could not
//     compare. (2) scan_host returns services and the service checks' findings only — no CVE lookup, no analysis agents —
//     and a Desktop reply that relayed "Security findings: 0" called a router with 16 CVEs clean.
//
// FOURTH QUADRANT FIRST: the teaching that must stay is pinned before the teaching that must go.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
// Every teaching surface that SHIPS: SKILL.md, README.md, and every .md under references/ and examples/ (the build-3 review:
// examples/agent-interactions.md ships and taught a scan_host `findings[]` array that does not exist).
const TEACHING = ['SKILL.md', 'README.md', ...['references', 'examples'].flatMap((d) => fs.readdirSync(path.join(ROOT, d))
  .filter((f) => f.endsWith('.md')).map((f) => `${d}/${f}`))];
const scanHostSection = () => {
  const s = read('SKILL.md');
  const i = s.indexOf('#### `scan_host`');
  assert.ok(i >= 0, 'SKILL.md has its scan_host section');
  const j = s.indexOf('\n#### ', i + 10);
  return s.slice(i, j > i ? j : undefined);
};

// ── FOURTH QUADRANT ──────────────────────────────────────────────────────────────────────────────
test('(q) the scan_host section still says what it DOES: a full plugin scan', () => {
  assert.match(scanHostSection(), /Run a full plugin scan/);
});

test('(q) the Full Security Audit recipe still pairs scan_host with get_vulnerabilities per service', () => {
  assert.match(read('SKILL.md'), /Full Security Audit\*\* — list_plugins → scan_host → get_vulnerabilities per service/);
});

// ── THE DEFECTS ──────────────────────────────────────────────────────────────────────────────────
test('no teaching file tells a user to compare runs BY HAND', () => {
  const byHand = /compare the two scan outputs yourself|diff the per-run out-dirs|diff the `scan_compliance_<fw>\.json`/i;
  const hits = TEACHING.filter((f) => byHand.test(read(f)));
  assert.deepEqual(hits, [], `a by-hand comparison is still taught in: ${hits.join(', ')}`);
});

test('both decision trees route "compare two scans" to report --since', () => {
  for (const f of ['SKILL.md', 'references/workflows.md']) {
    assert.match(read(f), /Compare two scans[^\n]*report --from <dir> --format executive --since/, `${f}'s decision tree`);
  }
});

test('the scan_host section says it does NOT look up CVEs, and that zero findings is not a clean verdict', () => {
  const s = scanHostSection();
  for (const f of ['certAudit', 'tribeHealth', 'dnsSecurity']) assert.match(s, new RegExp(`\`${f}\``), 'the 040 / 050 / 060 audits are named as returned, with their fields');
  assert.match(s, /does NOT look up CVEs/);
  assert.match(s, /analysis agents/);
  assert.match(s, /NOT a clean verdict|not a statement that the host has no known vulnerabilities/i);
  assert.match(s, /get_vulnerabilities/);
});

test('both decision trees qualify "scan a host comprehensively" — NO CVE lookup', () => {
  for (const f of ['SKILL.md', 'references/workflows.md']) {
    assert.match(read(f), /Scan a host comprehensively[^\n]*NO CVE lookup/, `${f}'s decision tree`);
  }
});

test('both decision trees route TLS / DNS / debug audits to probe_service — scan_host does not return their findings', () => {
  for (const f of ['SKILL.md', 'references/workflows.md']) {
    for (const row of ['Audit TLS certificates', 'Check DNS security', 'Detect debug leaks']) {
      assert.match(read(f), new RegExp(`${row}[^\\n]*→ probe_service`), `${f}: "${row}"`);
    }
  }
});

test('no teaching file shows a scan_host result carrying a findings[] array (the tool returns none)', () => {
  // The window must reach past a realistic result block: Example 1's services list alone runs ~900 characters, so a
  // findings array placed after it would slip a 700-character window (found writing this guard's own mutant).
  const shape = /scan_host\(\{[^)]*\}\)[\s\S]{0,2000}?\bfindings:\s*\[/;
  const hits = TEACHING.filter((f) => shape.test(read(f)));
  assert.deepEqual(hits, [], `a phantom scan_host findings[] is taught in: ${hits.join(', ')}`);
});

test('the ServiceRecord schema carries no phantom cves field — nothing on the scan path fills one', () => {
  assert.doesNotMatch(read('references/schemas.md'), /^\s*cves\?:/m);
});

// ── THE CI SECTION (architect seat's review of build 3: `--fail-on` exits 1, and it reads four flags) ──────────────
const ciSection = () => {
  const s = read('references/workflows.md');
  const i = s.indexOf('## 4. CI/CD Pipeline Integration');
  assert.ok(i >= 0, 'workflows.md has its CI section');
  return s.slice(i, s.indexOf('\n## 5.', i));
};

test('no teaching file redirects stdout into a SARIF file — the CLI writes SARIF into the output directory', () => {
  // A shell redirect: `>` at a line start or after whitespace (`scan_<host>.sarif.json` carries a `>` inside a placeholder).
  const hits = TEACHING.filter((f) => /(?:^|\s)>\s*[\w./$-]*\.sarif\b/m.test(read(f)));
  assert.deepEqual(hits, [], `stdout redirected into a .sarif file in: ${hits.join(', ')}`);
  assert.match(ciSection(), /scan_results\.sarif\.json/);
});

test('the CI section names the four flags --fail-on reads, says what it does not, and that info fails every host', () => {
  const s = ciSection();
  for (const re of [/anonymous FTP/, /zone transfer/, /SSH/, /dangerous HTTP methods/, /`--fail-on info` fails every/,
    /SNMP/, /MCP/, /not computed from the SARIF/i, /NOT a clean host/]) assert.match(s, re);
  assert.doesNotMatch(s, /Never blocks/, 'INFO blocks `--fail-on info` on every concluded scan');
  assert.doesNotMatch(s, /Blocks on `--fail-on \w+` and above/, 'the gate column had the direction inverted');
});

// ── SECOND REVIEW ROUND (build 3): what a scan_host service record can actually carry ──────────────────────────────
// Measured in CE: the HTTP probe (006) has no concluder adapter, so no service record carries dangerousMethods; the
// adapters of 014 / 024 / 040 / 050 / 060 and Enterprise's 1023 are never reached; the anonymous-FTP and zone-transfer
// checks run only with FTP_CHECK_ANON / DNS_CHECK_AXFR set. CE pins the behaviour (tests/concluder_drops_honesty).
test('the scan_host section lists only what a record can carry, names what it drops, and says two checks are opt-in', () => {
  const s = scanHostSection();
  const p = s.slice(s.indexOf('What `scan_host` returns'));
  const returned = p.slice(0, p.search(/does NOT return|It RUNS/));
  assert.doesNotMatch(returned, /dangerous HTTP methods/, 'no scan_host service record carries dangerousMethods');
  for (const f of ['mcpAnonymousAccess', 'mcpAnonymousToolList', 'mcpCleartextTransport', 'mcpDeprecatedProtocol',
    'mcpInspectorExposed']) assert.match(returned, new RegExp(f));
  for (const re of [/FTP_CHECK_ANON/, /DNS_CHECK_AXFR/, /006/, /014/, /1023/, /MCP server flags/, /`cpe: null`/]) assert.match(p, re);
});

test('no teaching file carries the OpenSSH cpe with an unsplit version — the scanner returns 8.9:p1', () => {
  const hits = TEACHING.filter((f) => /openssh:8\.9p1:/.test(read(f)));
  assert.deepEqual(hits, [], `unsplit OpenSSH cpe in: ${hits.join(', ')}`);
});

// (probe_service returns the RAW plugin result, where 006's dangerousMethods IS present — workflows.md §2 is right to
// list it; only the scan_host ServiceRecord must not.)
test('the ServiceRecord schema carries dangerousMethods with its tested state, and never calls it un-carried', () => {
  const s = read('references/schemas.md');
  assert.match(s, /dangerousMethods\?: string\[\] \| null;[^\n]*methodsTested/);
  assert.match(s, /methodsTested\?: boolean;/);
  assert.doesNotMatch(s, /NOT carried onto a scan_host record/);
});

test('the SARIF example shows only rules the writer emits', () => {
  const s = read('references/schemas.md');
  assert.doesNotMatch(s, /tls-deprecated-protocol|defaultConfiguration/);
  assert.match(s, /"ruleId": "ftp-anonymous-login"/);
});

test('the CI section says dangerous HTTP methods count only where an Allow header was read, and the critical checks are opt-in', () => {
  const s = ciSection();
  assert.match(s, /FTP_CHECK_ANON/); assert.match(s, /only where an Allow header was read/);
  assert.doesNotMatch(s, /never reach/, 'since Community 0.2.57 the HTTP probe\'s methods reach the conclusion');
  assert.doesNotMatch(s, /the Markdown report counts the first three/, 'the Markdown does not count the MCP checks');
});

test('Example 1 reports the SNMP community finding once, and Example 6 claims no STARTTLS check 060 does not make', () => {
  const ex = read('examples/agent-interactions.md');
  const one = ex.slice(ex.indexOf('## Example 1'), ex.indexOf('## Example 2'));
  assert.equal((one.match(/: SNMP default community string/g) || []).length, 1);
  assert.doesNotMatch(ex, /✅[^\n]*STARTTLS|starttls:/, '060 has no STARTTLS check — a negation of it is fine, a claim is not');
  assert.doesNotMatch(read('references/plugins.md'), /mail exchange records and TLS support/);
});

// ── G-75 (f), EE VERDICT-v420 S4: 060's DNSSEC check asks the configured resolver for DNSKEY and DS and validates nothing ──
// Community 060 (fd1f80b) reports which of DNSKEY and DS the configured resolver returns at the zone apex; every DNSSEC
// row's own detail says "as reported by the configured resolver; signatures not validated". plugins.md taught "Checks for
// DNSSEC signing and validation chain" (published in agent-skill 1.2.0). Scope: the 060 entry's DNSSEC bullet, Example 6
// and (EE VERDICT-v421 K-b) EVERY SKILL.md sentence that names DNSSEC — the SPF and DMARC bullets of the same entry say
// "Validates …" about their own records and are outside it. SKILL.md is read in SENTENCES, not lines: its prose is
// hard-wrapped, so a claim word can sit on the line after the one that names DNSSEC. A table row, a heading and a fenced
// line are each their own unit; a list item or a blockquote opens a new paragraph; consecutive prose lines join and split
// at . ! or ? followed by whitespace (never after "e.g." or "i.e.").
const sentenceUnits = (text) => {
  const out = []; let para = []; let fence = false; let quote = false;
  const flush = () => { if (para.length) out.push(...para.join(' ').split(/(?<!\b(?:e\.g|i\.e))(?<=[.!?])\s+/)); para = []; };
  for (const line of text.split('\n')) {
    if (/^\s*```/.test(line)) { flush(); fence = !fence; continue; }
    if (fence || /^\s*(\||#)/.test(line)) { flush(); out.push(line.trim()); continue; }
    if (line.trim() === '') { flush(); quote = false; continue; }
    const isQuote = /^\s*>/.test(line);
    if (/^\s*([-*] |\d+\. )/.test(line) || (isQuote && !quote)) flush();
    quote = isQuote;
    para.push(line.trim());
  }
  flush();
  return out;
};
test('060\'s DNSSEC bullet, Example 6 and every SKILL.md sentence naming DNSSEC never say "validat" or "verif" outside the row\'s own "not validated" (VERDICT-v420 S4, v421 K-b)', () => {
  const claims = (s) => /validat|verif/i.test(s.replace(/not validated/gi, ''));
  // the predicate itself: the row's negation passes, the published wording does not
  assert.equal(claims('as reported by the configured resolver; signatures not validated'), false);
  assert.equal(claims('Checks for DNSSEC signing and validation chain'), true);
  const entry = read('references/plugins.md').split('**060 — DNS Security Auditor:**')[1]?.split('\n\n')[0] ?? '';
  const bullets = entry.split(/\n(?=- \*\*)/);
  const dnssec = bullets.filter((b) => b.startsWith('- **DNSSEC:**'));
  assert.equal(dnssec.length, 1, 'the 060 entry has one DNSSEC bullet');
  // ACCEPT, in the same leg: the SPF and DMARC bullets keep "Validates …" and the scope does not reach them
  for (const k of ['SPF', 'DMARC']) {
    const b = bullets.find((x) => x.startsWith(`- **${k}:**`));
    assert.ok(b && claims(b), `the ${k} bullet is present and says "Validates …" (the predicate would fire on it)`);
    assert.ok(!dnssec.includes(b), `the ${k} bullet is outside the DNSSEC scope`);
  }
  assert.equal(claims(dnssec[0]), false, `plugins.md's DNSSEC bullet claims validation: ${dnssec[0].trim()}`);
  const ex = read('examples/agent-interactions.md');
  const six = ex.slice(ex.indexOf('## Example 6'), ex.indexOf('## Example 7'));
  assert.ok(six.includes('check: "no_dnssec"'), 'positive control: Example 6 shows a DNSSEC row');
  const hits = six.split('\n').filter(claims);
  assert.deepEqual(hits, [], 'Example 6 says "validat" or "verif" outside "not validated"');
  // K-b, the unit reader first, fourth quadrant first: a claim WRAPPED onto the next line is read with its DNSSEC
  // sentence (a line-scoped leg misses it) …
  // "names DNSSEC": the word in any case, never the `dnsSecurity` payload key ("dnsSec…" matches /dnssec/i)
  // The scope is the UNION of every sentence and every physical line that names DNSSEC: a sentence catches a claim wrapped
  // onto the next line, a line catches a second sentence that sits beside the one naming DNSSEC (VERDICT-v421 K-b says lines).
  const DN = /dnssec(?!urity)/i;
  const names = (t) => [...sentenceUnits(t).filter((u) => DN.test(u)), ...t.split('\n').filter((l) => DN.test(l))];
  assert.deepEqual(names('060\'s DNSSEC check asks the resolver and\nvalidates the chain of trust.').filter(claims).length, 1,
    'a claim wrapped onto the next line is read with its DNSSEC sentence');
  // … and a claim in the NEXT sentence on a line that names DNSSEC is read with that line (a sentence-scoped leg misses it)
  assert.deepEqual(names('The `dnssec` array lists rows. Every row is verified.').filter(claims).length, 1,
    'a claim in the next sentence on a DNSSEC line is read with that line');
  // … ACCEPT: a neighbouring sentence that says "verifies" about something else is outside the DNSSEC scope, and the
  // row's own negation in the DNSSEC sentence passes; a table row is its own unit and joins no neighbour.
  const acc = names('060\'s DNSSEC check reports the records; signatures not validated. The certificate audit\nverifies the chain.\n| 060 | DNSSEC |\nThe audit verifies SPF. Its `dnsSecurity` record is verified.');
  assert.deepEqual(acc, ['060\'s DNSSEC check reports the records; signatures not validated.', '| 060 | DNSSEC |',
    '060\'s DNSSEC check reports the records; signatures not validated. The certificate audit', '| 060 | DNSSEC |'],
    'the scope holds the DNSSEC sentence, the DNSSEC lines and the table row — never a neighbour or `dnsSecurity`');
  assert.deepEqual(acc.filter(claims), []);
  const skill = names(read('SKILL.md'));
  // positive controls on the real file: the dnssec_active teaching and the frontmatter trigger are in scope, and a
  // DNSSEC sentence carries the "not validated" the predicate exempts (the accept case, on the shipped text)
  assert.ok(skill.some((u) => u.includes('`dnssec_active` means')), 'the dnssec_active sentence is in scope');
  assert.ok(skill.some((u) => u.includes("'SPF/DKIM/DMARC/DNSSEC'")), 'the frontmatter trigger is in scope');
  assert.deepEqual(skill.filter(claims), [], 'a SKILL.md sentence naming DNSSEC says "validat" or "verif" outside "not validated"');
  assert.ok(skill.some((u) => /not validated/i.test(u)), 'a SKILL.md DNSSEC sentence carries "not validated"');
});

// ── G-75 (skill2), EE VERDICT-v422 K-c: the not-measured DNSSEC entry stays keyed on the ENTRY, never its cause ──────────
// K-a (c7ddc91) taught, in three places — SKILL.md's DNSSEC sentences, the Example 6 note and the plugins.md DNSSEC bullet —
// that no DNSSEC row beside a `check: "dnssec"` entry in notMeasured means NOT TESTED whatever the entry's `code`, that
// causes are examples only, and that `servfail: true` beside a MEDIUM row means one resolver answered SERVFAIL and the row
// STANDS (060 keeps the row; a SERVFAIL vetoes only dnssec_active). Nothing held that text: the cause-keyed rule ("a
// SERVFAIL writes NO DNSSEC row") and its mirror ("servfail true means not tested") each went back in with the suite green
// (the architect's KA1–KA3, Z/architect-v422/arch_skill_mut.py). This leg holds, in every place:
//   (i)  the entry-keyed rule in ONE sentence (no DNSSEC row + not tested + "whatever the entry's `code`"), naming no
//        SERVFAIL; causes listed as examples, "a SERVFAIL withheld a PASS" among them; and every sentence naming
//        `servfail: true` says "the row stands" and never that the row is not tested, not a result, removed or withdrawn;
//   (ii) no sentence naming DNSSEC or SERVFAIL says a SERVFAIL removes the row unless "withheld a PASS" is in it.
// STATED LIMITS. The removal test is a word list ("no DNSSEC row", "no row", "writes no", "removes the row", "drops the
// row", "withdraw"): a removal in other words reads clean. KB7 (an anaphoric claim on its own line) and KB8 (a claim
// without "validat" or "verif") are limits of the S4 leg above, not this leg's subject; both stay green here (board B3).
const DNSSEC_OR_SERVFAIL = /dnssec(?!urity)|servfail/i;
const kcPlaces = () => {
  const skill = sentenceUnits(read('SKILL.md')).filter((u) => DNSSEC_OR_SERVFAIL.test(u));
  const ex = read('examples/agent-interactions.md');
  const lines = ex.slice(ex.indexOf('## Example 6'), ex.indexOf('## Example 7')).split('\n');
  const at = lines.findIndex((l) => /^\s*ℹ\s+DNSSEC:/.test(l));
  assert.ok(at >= 0, 'Example 6 has its ℹ DNSSEC note');
  const note = [lines[at].replace(/^\s*ℹ\s+/, '')];
  for (const l of lines.slice(at + 1)) {
    if (l.trim() === '' || /^\s*(ℹ|⚠|✅|Note:|```)/.test(l)) break;
    note.push(l.trim());
  }
  const entry = read('references/plugins.md').split('**060 — DNS Security Auditor:**')[1]?.split('\n\n')[0] ?? '';
  const bullet = entry.split(/\n(?=- \*\*)/).filter((b) => b.startsWith('- **DNSSEC:**'));
  assert.equal(bullet.length, 1, 'the 060 entry has one DNSSEC bullet');
  return { 'SKILL.md': skill, 'Example 6 note': sentenceUnits(note.join(' ')), 'plugins.md DNSSEC bullet': sentenceUnits(bullet[0]) };
};
const kcRule = (u) => /no DNSSEC row/i.test(u) && /not tested/i.test(u) && u.includes("whatever the entry's `code`");
const kcCauses = (u) => /Causes are examples only/.test(u) && /a SERVFAIL withheld a PASS/.test(u);
const kcRowStands = (u) => u.includes('the row stands') && !/not tested|not a result|removed|withdrawn/i.test(u);
const kcRemoval = (u) => /servfail/i.test(u)
  && /\bno (?:DNSSEC )?row\b|\bwrites? no\b|\bremoves the row\b|\bdrops the row\b|\bwithdraw/i.test(u)
  && !/withheld a PASS/.test(u);

test('K-c, fourth quadrant first: the predicates accept the shipped forms and refuse the cause-keyed ones (VERDICT-v422 K-c)', () => {
  // ACCEPT: the plugins.md rule, a cause list carrying the SERVFAIL example, the row-stands sentence, and a SERVFAIL
  // that removes the row only beside "withheld a PASS"
  assert.equal(kcRule("No DNSSEC row beside an entry with `check: \"dnssec\"` in `details.notMeasured` means not tested, whatever the entry's `code` — never a result."), true);
  assert.equal(kcCauses('Causes are examples only: no resolver answered, a SERVFAIL withheld a PASS.'), true);
  assert.equal(kcRowStands('`servfail: true` beside a MEDIUM row means one resolver answered SERVFAIL and the row stands'), true);
  assert.equal(kcRemoval('A SERVFAIL that withheld a PASS leaves no DNSSEC row.'), false);
  assert.equal(kcRemoval('A SERVFAIL does not always remove the row: `servfail: true` beside a MEDIUM row means the row stands.'), false);
  // REFUSE: the rule without "whatever the entry's `code`", the mirror (KA2, KA3), and the cause-keyed rule (KA1)
  assert.equal(kcRule('No DNSSEC row beside an entry means not tested.'), false);
  assert.equal(kcCauses('Causes are examples only: no resolver answered.'), false);
  assert.equal(kcRowStands('`servfail: true` means one resolver answered SERVFAIL and the row must be read as not tested'), false);
  assert.equal(kcRowStands('`servfail: true` means one resolver answered SERVFAIL and the row is not a result'), false);
  assert.equal(kcRowStands('the row stands, though it is not tested'), false);
  assert.equal(kcRemoval('When the resolver SERVFAILs, 060 writes NO DNSSEC row: no DNSSEC row together with an entry.'), true);
  assert.equal(kcRemoval('A SERVFAIL removes the row.'), true);
});

test('K-c (i): each place carries the entry-keyed rule naming no SERVFAIL, and the SERVFAIL cause as an example (VERDICT-v422 K-c)', () => {
  const places = kcPlaces();
  const missing = [];
  for (const [place, units] of Object.entries(places)) {
    const rule = units.filter(kcRule);
    if (rule.length === 0) missing.push(`${place}: no sentence carries no DNSSEC row + not tested + "whatever the entry's \`code\`"`);
    for (const u of rule.filter((x) => /servfail/i.test(x))) missing.push(`${place}: the entry-keyed rule names a SERVFAIL: ${u}`);
    if (!units.some(kcCauses)) missing.push(`${place}: no "Causes are examples only" sentence carrying "a SERVFAIL withheld a PASS"`);
  }
  assert.deepEqual(missing, [], 'the entry-keyed rule, keyed on the entry and never on a SERVFAIL, in every place');
});

test('K-c (i): in each place every sentence naming `servfail: true` says the row stands, and never that it is not tested (VERDICT-v422 K-c)', () => {
  const places = kcPlaces();
  const wrong = [];
  for (const [place, units] of Object.entries(places)) {
    const sf = units.filter((u) => u.includes('servfail: true'));
    if (sf.length === 0) wrong.push(`${place}: no sentence names \`servfail: true\``);
    for (const u of sf.filter((x) => !kcRowStands(x))) wrong.push(`${place}: ${u}`);
  }
  assert.deepEqual(wrong, [], '`servfail: true` beside a MEDIUM row: the row stands, in every place');
});

test('K-c (ii): no sentence naming DNSSEC or SERVFAIL says a SERVFAIL removes the row without "withheld a PASS" (VERDICT-v422 K-c)', () => {
  const places = kcPlaces();
  // positive control on the real files: the scope reaches the SERVFAIL sentences in every place
  for (const [place, units] of Object.entries(places)) assert.ok(units.some((u) => /servfail/i.test(u)), `${place}: a sentence names SERVFAIL`);
  const hits = Object.entries(places).flatMap(([place, units]) => units.filter(kcRemoval).map((u) => `${place}: ${u}`));
  assert.deepEqual(hits, [], 'a SERVFAIL taught as removing the DNSSEC row, outside the "withheld a PASS" example');
});

// ── BUILD 4: Gate 3-A on EE 1.2.0 build 3 and the skill-claims audit (audit-evidence-samples/ee-1.2.0-gate3/) ─────────
// Capability wordings the shipped code refutes. The facts that are DATA (HSTS routing, the default port set, the egress
// register, the redaction tokens, PCI eligibility, the EE table's SOC 2 column, CE priorities) are derived on the EE side:
// tests/skill_teaching_matches_shipped_data.test.mjs reads this skill beside the data.
const frontmatter = () => { const s = read('SKILL.md'); return s.slice(4, s.indexOf('\n---\n', 4)); };

test('the suppression section teaches the signed / FAILED renders the smoke drove', () => {
  const s = read('SKILL.md');
  assert.match(s, /### Suppressions/);
  assert.match(s, /`signed \(approver\)`/); assert.match(s, /signature FAILED verification/);
});

test('suppression signing is not taught as absent — Gate 2 drove keygen, suppress, signed, tamper, FAILED', () => {
  const hits = TEACHING.filter((f) => /nothing calls the signer|the signature does NOT|Never tell an operator their suppressions are cryptographically signed/.test(read(f)));
  assert.deepEqual(hits, [], `signing taught as absent in: ${hits.join(', ')}`);
});

test('no teaching file promises GRC egress is redacted — it is off by default', () => {
  const hits = TEACHING.filter((f) => /ZDE-redacted/i.test(read(f)));
  assert.deepEqual(hits, [], `"ZDE-redacted" in: ${hits.join(', ')}`);
  assert.match(read('SKILL.md'), /NOT redacted by default/);
});

test('the pipeline diagram shows analysis agents over collected evidence, never verification agents that probe', () => {
  const s = read('SKILL.md');
  assert.doesNotMatch(s, /Phase 3: INTELLIGENCE[^\n]*verification agents/i);
  assert.match(s, /Phase 3: INTELLIGENCE[^\n]*ANALYSIS agents/);
});

test('the watch-mode webhook payload is the one the CLI posts, not an invented delta shape', () => {
  const hits = TEACHING.filter((f) => /"event":\s*"scan_delta"|"new_services":/.test(read(f)));
  assert.deepEqual(hits, [], `the invented payload in: ${hits.join(', ')}`);
});

test('no teaching file states a Desktop per-call limit as a fact — a call returned after ~138 s on 2026-09-30', () => {
  // \s+ spans the hard wrap: the defect read "~60 s\ntool-call limit", and a single-space pattern passed over it.
  const hits = TEACHING.filter((f) => /~\s?60\s?s\s+tool-call\s+limit|Desktop's\s+~\s?60/i.test(read(f)));
  assert.deepEqual(hits, [], `a ~60 s limit taught in: ${hits.join(', ')}`);
});

test('the frontmatter triggers on install / upgrade / version questions, and no longer excludes "non-security topics"', () => {
  const d = frontmatter();
  for (const re of [/install/i, /upgrad/i, /version compatibility/i, /not loading/i]) assert.match(d, re);
  assert.doesNotMatch(d, /non-security topics/);
});

test('the mirror rule is restated where the Community floor is taught', () => {
  const s = read('SKILL.md');
  const i = s.indexOf('check their Community version first');
  assert.ok(i >= 0, 'the floor sentence is present');
  assert.match(s.slice(i, i + 400), /answer from this skill even while npm or the public site does not list/);
});

test('UNVERIFIED is taught with its reading rule beside it, in SKILL.md', () => {
  assert.match(read('SKILL.md'), /UNVERIFIED[\s\S]{0,120}never means "tried and could not be\s+confirmed"/);
});

test('probe_service is not taught with a plugin name that matches nothing', () => {
  assert.doesNotMatch(read('SKILL.md'), /e\.g\. `"ssh_scanner"`/);
});

test('the framework list is not counted as seven', () => {
  const hits = TEACHING.filter((f) => /all seven shipped/.test(read(f)));
  assert.deepEqual(hits, [], `"all seven shipped" in: ${hits.join(', ')}`);
});

// ── 0.2.54 BUILD 6: THE HEADLINE IS ONE REGISTER, AND IT STATES TWO MEASURED LIMITS (EE 1.2.0 build 6, text) ────────────
// "Nothing a scan could not re-check is counted as fixed, and no control it failed reads PASS" was false on the installed
// binary twice: after a CVE lookup that FAILED the control its rows failed stays unheld and can read PASS (the rows
// themselves are withheld), and when compared scans ran different `--plugins`, a row an analysis agent or the CVE mapper
// derived from a plugin only one of them requested reads RESOLVED or NEW — and, when the later scan left it out, closes in
// MTTR with its control reading PASS. The release now says so in ONE register, `R` below, verbatim in SKILL.md's header
// and in references/workflows.md (and on three Enterprise surfaces). PINNED, NOT ENDORSED: Enterprise's
// tests/headline_scope_matches_behaviour.test.mjs DRIVES the shipped entry point, Community's delta and the compliance
// phase, holds every copy of R equal and ties R to the behaviour, so it goes red the day a limit stops being true. This
// block holds the skill's own copy and scopes it to the Enterprise version the header RENDERS: the release that moves
// `ee-version` must re-adjudicate R against those legs, never carry it forward.
const R13 = 'A finding on a port, region or producer a scan did not measure is not counted as fixed, and with SLA tracking '
  + 'on the control it failed is held FAILED — including the prior CVE rows on a service whose lookup failed, the C'
  + 'VE mapper\'s and the service agent\'s rows on a TCP port whose service the scan could not identify, and an analy'
  + 'sis agent\'s or the CVE mapper\'s rows when a plugin they read was left out of the scan or did not complete. Two'
  + ' measured limits: a scan made before EE 1.3.0 could not record a plugin left out of it, so in a comparison wit'
  + 'h one, an agent\'s row that scan lacks is not refused — the report\'s Basis cell says so on the row; and a scan '
  + 'that discovered ports with the Nmap plugin (024) alone records no port oracle, so an analysis agent\'s or the C'
  + 'VE mapper\'s row on a port it did not measure can read RESOLVED and count as closed in MTTR, and the control it'
  + ' failed can read PASS — include the port scanner (003).';
// RE-ADJUDICATED AT 1.0.0 (the header renders EE 2.0.0): R13, the 1.3.0 register, stays TRUE — both of its measured limits
// still hold at 2.0.0, and Enterprise's headline_scope_matches_behaviour legs still drive them — so it is kept where it teaches
// the comparison (references/workflows.md) and in the CURRENT header after the 2.0.0 items, with the 0.2.55 teaching that
// goes with it, once each.
// RE-ADJUDICATED AT 1.1.0 (the header renders EE 2.1.0): R, the 2.1.0 register, opens the header; T is the 1.1.0 CHANGELOG
// heading's short form. R20, the 2.0.0 register, is HISTORY: its first sentence ("Node.js 24 is the supported runtime") is
// superseded by the 24.22.1 floor, so it stands once, on the `Prior: 1.0.0` line, and never in the current header — while
// the 2.0.0 teaching it headed, items (a)–(d), stays in the header. R13 is re-adjudicated as still true (Enterprise's R13
// tie leg drives both limits at 2.1.0) and stays.
// RE-ADJUDICATED AT 1.1.2 (the header renders EE 2.1.1): R, the 2.1.1 register, opens the header; T is the 1.1.2 CHANGELOG
// heading's short form. R210, the 2.1.0 register, is SUPERSEDED AS HEADLINE, STILL TRUE: every clause of it still holds at
// 2.1.1, so unlike R20 nothing in it went false. It stands once, on the `Prior: 1.1.1` line, never in the current header,
// while the 2.1.0 teaching it headed, items (h)–(l), stays in the header, with (j) rewritten for 2.1.1's GCP plugins.
// NOT CLAIMED by R211 (each deliberately): that a GCP scan with no project or no credentials no longer reads audited (the
// provider-line consequence was not driven through scan_cloud); anything advisory-free (msal ships under the operator's
// renewed override); 'for every install shape' (R211 names the shape Community's SECURITY.md measured); and anything about
// the Claude provider's threshold (not measured).
// RE-ADJUDICATED AT 1.2.0 (the header renders EE 2.2.0; EE v301 item 5, the architect's Q1(d)/G-D): R, the 2.2.0 register
// as the architect ruled it (q1-q6 Q4 sentences 1 and 3; the 96037d0 R-clause verdict, sentence 2; sentence 4 as re-ruled
// in architect-verdict-v304-item5-precommit-q1-q3.md, "opt-in" twice, because the GRC push and verify and the RFC 3161
// query are default-off in utils/egress_register.mjs and only the NVD lookup is default-on), opens the header; T is
// the 1.2.0 CHANGELOG heading's short form. R211, the 2.1.1 register, is SUPERSEDED AS HEADLINE; each clause was
// re-adjudicated at 2.2.0 before it stands on the `Prior: 1.1.2` line (see R211_ADJUDICATION below), and the 2.1.1 teaching
// it headed, items (j) and (m)–(o), stays in the header.
// RE-ADJUDICATED AT 1.3.0 (the header renders EE 2.3.0): R, the 2.3.0 register, opens the header, byte-equal to the ONE
// definition in Enterprise's tests/support/headline_register.js (copied, never retyped); T is the 1.3.0 CHANGELOG heading's
// short form. R220, the 2.2.0 register, is SUPERSEDED AS HEADLINE: it stands once, on the `Prior: 1.2.0` line, followed by
// R220_NOTE (the same file's note: every clause holds of Enterprise 2.3.0 and Community 1.3.0 except the peer clause, which
// is history). Item (c), which R220's release rewrote for the Community 1.2.0 floor, is rewritten for the 1.3.0 floor; its
// below-floor rows stay, named as Enterprise 2.2.0's measurement (the floor-teaching leg below).
// RE-ADJUDICATED AT 1.4.0 (the header renders EE 2.4.0): R, the 2.4.0 register, opens the header, byte-equal to the ONE
// definition in Enterprise's tests/support/headline_register.js (copied, never retyped); T is the 1.4.0 CHANGELOG heading's
// short form. R230, the 2.3.0 register, is SUPERSEDED AS HEADLINE: it stands once, on the `Prior: 1.3.0` line, followed by
// R230_NOTE (the same file's note: every clause holds of Enterprise 2.4.0 and Community 1.4.0 except the runtime clause, which
// is history since the 24.24.0 floor). The Community floor is unchanged at
// Community 1.3.0, so item (c) and the floor-teaching leg below keep 2.3.0's floor teaching.
// RE-ADJUDICATED AT 1.5.0 (the header renders EE 2.5.0): R, the 2.5.0 register, opens the header, byte-equal to the ONE
// definition in Enterprise's tests/support/headline_register.js (copied, never retyped); T is the 1.5.0 CHANGELOG heading's
// short form. R240, the 2.4.0 register, is SUPERSEDED AS HEADLINE: it stands once, on the `Prior: 1.4.0` line, followed by
// R240_NOTE (the same file's note: every clause holds of Enterprise 2.5.0 and Community 1.5.0). The Community floor is
// unchanged at Community 1.3.0, so item (c) and the floor-teaching leg below keep 2.3.0's floor teaching.
// RE-ADJUDICATED AT 1.6.0 (the header renders EE 2.6.0): R, the 2.6.0 register, opens the header, byte-equal to the ONE
// definition in Enterprise's tests/support/headline_register.js (generated from it by script, never retyped; the old R and T
// literals were evaluated and asserted equal to R250 and T250 first); T is the 1.6.0 CHANGELOG heading's short form. R250, the
// 2.5.0 register, is SUPERSEDED AS HEADLINE: it stands once, on the `Prior: 1.5.0` line, followed by R250_NOTE (the same file's
// note: every clause holds of Enterprise 2.6.0 and Community 1.6.0 except the unsigned clause). The Community floor is
// unchanged at Community 1.3.0, so item (c) and the floor-teaching leg below keep 2.3.0's floor teaching.
// RE-ADJUDICATED AT 1.7.0 (the header renders EE 2.7.0): R, the 2.7.0 register, opens the header, byte-equal to the ONE
// definition in Enterprise's tests/support/headline_register.js (generated from it by script, never retyped; the old R and T
// literals were evaluated and asserted equal to R260 and T260 first); T is the 1.7.0 CHANGELOG heading's short form. R260, the
// 2.6.0 register, is SUPERSEDED AS HEADLINE: it stands once, on the `Prior: 1.6.0` line, followed by R260_NOTE (the same file's
// note: every clause holds of Enterprise 2.7.0 and Community 1.7.1 except the peer clause). The Community floor MOVES to
// Community 1.7.0, and not for a new Community import, so the README's floor paragraph and the floor-teaching leg below are
// re-pointed to it; item (c) keeps 2.3.0's floor teaching as dated history. R is followed by one `2.7.0 teaching:` sentence
// (the gap class and the 2.7.0 below-floor measurement), then "Teach these first".
// RE-ADJUDICATED AT 1.8.0 (the header renders EE 2.8.0): R, the 2.8.0 register, opens the header, byte-equal to the ONE
// definition in Enterprise's tests/support/headline_register.js (generated from it by script, never retyped; the old R and T
// literals were evaluated and asserted equal to R270 and T270 first); T is the 1.8.0 CHANGELOG heading's short form. R270, the
// 2.7.0 register, is SUPERSEDED AS HEADLINE: it stands once, on the `Prior: 1.7.0` line, followed by R270_NOTE (the same file's
// note: every clause holds of Enterprise 2.8.0 and Community 1.8.0 except the peer clause). The Community floor MOVES to
// Community 1.8.0 (contract-v1 §7 reasons (b) and (c)), so the README's floor paragraph and the floor-teaching leg below are
// re-pointed to it; item (c) keeps 2.3.0's floor teaching as dated history. R is followed by one `2.8.0 teaching:` sentence run
// (the store default, the multi-name lookup's new findings and the 2.8.0 below-floor measurement, R3 of EE v600), then the
// `2.7.0 teaching, carried forward:` sentence (banner_not_identified), then "Teach these first".
const R280 = 'Node.js 24.24.0 or newer is the supported runtime, and Enterprise 2.8.0 declares Community 1.8.0 or newer as its peer, r'
  + 'aised from 1.7.0. A scan\'s CVE matching reads a local NVD store by default: the scan sends a product\'s name and version '
  + 'to NIST only when `NSAUDITOR_NVD_ONLINE=1` is set, and a product the store does not answer gets a coverage gap instead o'
  + 'f an online lookup. `feed sync` builds the store from NVD\'s year files, keeps it current from the NVD API, and downloads'
  + ' the KEV and EPSS files a scan reads. `feed bundle --out-dir` carries the files of your own synced store to an isolated '
  + 'host, and `feed import` checks each file against the carrier\'s manifest before the store is touched. The store is one SQ'
  + 'Lite file, and the current NVD year\'s file imports. The CVE lookup asks every name Community\'s CPE table lists for a pro'
  + 'duct, including the vendors `f5`, `vsftpd_project` and `bftpd_project` for nginx, vsftpd and bftpd, and merges the answe'
  + 'rs by CVE id; if any name\'s online lookup fails, the service gets a coverage gap instead of a partial list. The MCP tool'
  + ' `get_vulnerabilities` is separate: it asks NIST whenever an assistant calls it, and with Community 1.8.0 or newer `NSAU'
  + 'DITOR_OFFLINE_ONLY=1` stops it before any request.';
const T280 = 'A scan\'s CVE matching reads a local NVD store by default (`feed sync` builds it; a scan asks NIST only with `NSAUDITOR_N'
  + 'VD_ONLINE=1`), the CVE lookup asks each name the CPE table lists for a product, and the Community peer floor raised to 1'
  + '.8.0';
// T (2.11.1), byte-equal to Enterprise's tests/support/headline_register.js: heads the CHANGELOG § 1.8.3. T2110 heads § 1.8.2, T2100 § 1.8.1, T280 § 1.8.0.
const T = 'The CIS Controls v8 report no longer states what cyber-insurers require or do; no control status, mapping or coverage matrix changes; the Community peer floor unchanged at 1.8.0';
// R2110 (2.11.0) — superseded as headline at 1.8.3; kept byte for byte on the Prior: 1.8.2 line, with R2110_NOTE after it.
const T2110 = 'An AWS account with no visible CloudTrail trail fails the logging controls, sixteen controls that one scan cannot attest read PARTIAL instead of PASS, and an S3 bucket setting the scan could not read is an evidence gap; the Community peer floor unchanged at 1.8.0';
const R2110 = 'Node.js 24.24.0 or newer is the supported runtime, and Enterprise 2.11.0 declares Community 1.8.0 or newer as its peer, unchanged from 2.10.0. An AWS account with no CloudTrail trail visible to the scan now fails the logging controls; until this release that finding failed no control. Sixteen controls that one scan cannot attest are declared partial: where the scan finds nothing that fails them, they read PARTIAL, not PASS. An S3 bucket setting the scan could not read is now an evidence gap whatever the error, and the S3 check counts the account-level Public Access Block. A NIST SP 800-171 scan also writes an SSP evidence excerpt, and `compliance attest --history` also writes a trend page.';
const R2110_NOTE = 'Re-adjudicated at 2.11.1, clause by clause: every clause holds of Enterprise 2.11.1 except the peer clause, which names Enterprise 2.11.0: Enterprise 2.11.1 declares the same floor, Community 1.8.0 or newer.';
// R (2.11.1), generated from the same file.
const R = 'Node.js 24.24.0 or newer is the supported runtime, and Enterprise 2.11.1 declares Community 1.8.0 or newer as its peer, unchanged from 2.11.0. The CIS Controls v8 report no longer states what cyber-insurers require or do: we hold no source for those statements. The report now says that IG1 is the baseline to check if your cyber-insurance policy or application asks for an IG1 attestation. No control status, mapping or coverage matrix changes.';
// R2100 (2.10.0) — superseded as headline at 1.8.2; kept byte for byte on the Prior: 1.8.1 line, with R2100_NOTE after it.
const T2100 = 'An open TCP port that sent nothing and was not identified keeps a CVE-reading control from reading PASS, an LLMNR or UPnP row with no answer from an IPv4 target no longer does, and PCI DSS 10.6.1 no longer reads PASS; the Community peer floor unchanged at 1.8.0';
const R2100 = 'Node.js 24.24.0 or newer is the supported runtime, and Enterprise 2.10.0 declares Community 1.8.0 or newer as its peer, unchanged from 2.9.0. A TCP port the scan recorded open, with no banner and no product identified, now keeps a control that reads CVE findings from reading PASS; an LLMNR or UPnP row the scan recorded with no answer from an IPv4 target no longer does. PCI DSS 10.6.1 (time synchronization) no longer reads PASS: it reads PARTIAL where the scan finds nothing that fails it, and FAIL, as an evidence gap, where the scan detected no program and version for the service analysis to examine.';
const R2100_NOTE = 'Re-adjudicated at 2.11.0, clause by clause: every clause holds of Enterprise 2.11.0 except the peer clause, which names Enterprise 2.10.0: Enterprise 2.11.0 declares the same floor, Community 1.8.0 or newer.';
const R280_NOTE = 'Re-adjudicated at 2.8.1, clause by clause: every clause holds of Enterprise 2.8.1 with Community 1.8.0 or 1.8.1 except t'
  + 'he peer clause, which names Enterprise 2.8.0: Enterprise 2.8.1 declares the same floor, Community 1.8.0 or newer.';
const R_EE = '2.11.1'; // the Enterprise release R describes
// R270 (2.7.0) — superseded as headline at 1.8.0; kept byte for byte on the Prior: 1.7.0 line, with R270_NOTE after it.
const R270 = 'Node.js 24.24.0 or newer is the supported runtime, and Enterprise 2.7.0 declares Community 1.7.0 or newer as its peer, r'
  + 'aised from 1.3.0. A service that answered, where the scan identified no product in what it collected, now gets a coverag'
  + 'e gap, `banner_not_identified`, instead of no record, and when a later scan gets that gap on a port, the delta and MTTR '
  + 'set the port\'s earlier CVE rows aside instead of reading them as resolved. The KMS key auditor names the wildcard princi'
  + 'pal form it found and no longer reads the statements after a NotPrincipal statement as wildcard grants. The Lambda audit'
  + 'or reads each function\'s reserved concurrency, which needs one new read-only permission, `lambda:GetFunctionConcurrency`'
  + '. The Zero Trust identity row no longer reports a result for default credentials or anonymous access, which that plugin '
  + 'does not test. Entries of the form `prefix*` in `AWS_S3_AUDIT_CONFIDENTIAL_BUCKETS` now match.';
const R270_NOTE = 'Re-adjudicated at 2.8.0, clause by clause: every clause holds of Enterprise 2.8.0 and Community 1.8.0 except the peer cl'
  + 'ause: Enterprise 2.8.0 declares Community 1.8.0 or newer, raised from 1.7.0, so every Community it accepts meets the cla'
  + 'use that needs Community 1.7.0.';
const T270 = 'A service that answered with nothing the scan could identify gets a coverage gap, four plugins\' readings corrected (1070'
  + ', 1080, 1023, 1020; one new read-only permission), and the Community peer floor raised to 1.7.0';
// R260 (2.6.0) — superseded as headline at 1.7.0; kept byte for byte on the Prior: 1.6.0 line, with R260_NOTE after it.
const R260 = 'Node.js 24.24.0 or newer is the supported runtime, and Enterprise 2.6.0 declares Community 1.3.0 or newer as its peer, a'
  + 's Enterprise 2.5.0 did. A control none of whose mapped scanners and analyses ran in the scan no longer reads PASS: in al'
  + 'l eight frameworks it reads FAIL, labelled "evidence gap, NOT a control pass", and each report\'s headline splits its FAI'
  + 'L count into controls that fail on findings and controls not evidenced in this scan. The Markdown and HTML NIST SP 800-1'
  + '71 report walks every Rev 2 requirement in order: for the 51 it maps, what the mapping can supply, what this scan produc'
  + 'ed and what still needs a person, a list it does not present as complete; for the 59 it does not, the reason. A complian'
  + 'ce scan with a GRC push configured is refused under `NSAUDITOR_OFFLINE_ONLY=1`, and `grc push --from` refuses a folder t'
  + 'hat carries no pack signature unless you pass `--allow-unsigned`, which needs Community 1.6.0. On a port where a later s'
  + 'can\'s TLS scanner wrote a TLS record, a weak TLS version it did not measure there no longer counts as fixed in MTTR, whi'
  + 'ch also needs Community 1.6.0. With Community 1.6.0, the executive report and `report --since` list the findings a servi'
  + 'ce check records on the service row. With Community 1.6.0, the Zero Trust assessment no longer raises a false HIGH findi'
  + 'ng over a port that refused Ping Checker\'s fallback connection, and reads a host with no open port as measured only wher'
  + 'e every TCP port the Port Scanner probed refused.';
const R260_NOTE = 'Re-adjudicated at 2.7.0, clause by clause: every clause holds of Enterprise 2.7.0 and Community 1.7.1 except the peer cl'
  + 'ause: Enterprise 2.7.0 declares Community 1.7.0 or newer, raised from 1.3.0, so every Community it accepts meets the cla'
  + 'uses that need Community 1.6.0.';
const T260 = 'A control none of whose mapped sources ran no longer reads PASS, the NIST SP 800-171 report walks every requirement, `gr'
  + 'c push --from` refuses an unsigned folder unless `--allow-unsigned` (Community 1.6.0), and MTTR no longer counts as fixe'
  + 'd a weak TLS version a later scan did not measure (Community 1.6.0)';
// R250 (2.5.0) — superseded as headline at 1.6.0; kept byte for byte on the Prior: 1.5.0 line, with R250_NOTE after it.
const R250 = 'Node.js 24.24.0 or newer is the supported runtime, and Enterprise 2.5.0 declares Community 1.3.0 or newer as its peer,'
  + ' as Enterprise 2.4.0 did. With Community 1.5.0, `grc push --from` lets you push a saved evidence folder from a connect'
  + 'ed machine to Vanta, Drata or Secureframe, including a folder copied from the machine that ran the scan. Before any re'
  + 'quest, each framework\'s report is checked against its `.sha256` sidecar and its chain-of-custody envelope; a mismatch '
  + 'sends nothing and exits 1, and a check that cannot run sends nothing and exits 2. A framework signed with `compliance '
  + 'sign-pack` is pushed only if its pack signature verifies, with the key resolved as `compliance verify-pack` resolves i'
  + 't. A key or registry inside the saved folder is refused, and given a key, every selected framework must carry a signat'
  + 'ure. With no key given, an unsigned folder is still pushed on its sidecars and envelope alone, which show corruption, '
  + 'not authorship. The requests are the ones the scan-time push would have sent for that scan, with one documented except'
  + 'ion on Vanta, and the push record is never written into the folder. Drata ignores the idempotency key, so a second pus'
  + 'h from the same folder creates duplicate records in Drata. The connectors are early access and not validated against l'
  + 'ive tenants; this command has been driven against captured requests only, never a live tenant.';
const R250_NOTE = 'Re-adjudicated at 2.6.0, clause by clause: every clause holds of Enterprise 2.6.0 and Community 1.6.0 except "With no '
  + 'key given, an unsigned folder is still pushed on its sidecars and envelope alone": an unsigned folder pushed with no k'
  + 'ey is now refused (exit 2, nothing sent) unless `--allow-unsigned` is passed, which needs Community 1.6.0, and with Co'
  + 'mmunity 1.5.0 an unsigned folder cannot be pushed. Enterprise 2.6.0 declares the same peer, Community 1.3.0 or newer.';
const T250 = 'Push a saved evidence folder from a connected machine with `grc push --from` (Community 1.5.0): sidecars, chain-of-cus'
  + 'tody envelope and any pack signature checked before any request, and the push record kept outside the folder';
// R240 (2.4.0) — superseded as headline at 1.5.0; kept byte for byte on the Prior: 1.4.0 line, with R240_NOTE after it.
const R240 = 'Node.js 24.24.0 or newer is the supported runtime — the December 2026 Node.js security release for the 24 line — and Ent'
  + 'erprise 2.4.0 declares Community 1.3.0 or newer as its peer, as Enterprise 2.3.0 did. The Secureframe connector is rebui'
  + 'lt: built to the vendor\'s published API; not validated against a tenant; the endpoint is in the vendor\'s early-access pr'
  + 'ogramme, so a customer needs that access. It sends one resource per in-scope control to a custom connection, and a 2xx f'
  + 'rom that endpoint means accepted for processing, not processed. The exposure agent\'s SMB remediation and MITRE labels no'
  + 'w follow the operating system the scan detected, by the rule Zero Trust Assessment (1023) uses. The title still names Et'
  + 'ernalBlue on every host. Each Zero Trust Assessment (1023) finding now records the ports it was judged on. With Communit'
  + 'y 1.4.0 or later, `report --since` no longer reports a Zero Trust finding as fixed or new when the later scan could not '
  + 'read a port that decides it, a service whose banner contains "closed" keeps its CVE findings, and MTTR no longer counts '
  + 'a UDP finding as remediated because the scan recorded its port `closed`; with Community 1.3.0 these three read as before'
  + ', without any warning. The AWS EC2 Instance Auditor (1210) gets 90 seconds instead of 60; a budget buys time, never a pa'
  + 'ss.';
const R240_NOTE = 'Re-adjudicated at 2.5.0, clause by clause: every clause holds of Enterprise 2.5.0 and Community 1.5.0. Enterprise 2.5.0 '
  + 'declares the same peer, Community 1.3.0 or newer, and the three reads named for Community 1.4.0 or later read the same w'
  + 'ith Community 1.5.0.';
const T240 = 'Secureframe connector rebuilt to the vendor\'s published API (not validated against a tenant), SMB remediation that follo'
  + 'ws the detected OS, and with Community 1.4.0: Zero Trust findings held when a deciding port went unread, CVE findings ke'
  + 'pt under a "closed" banner, no UDP finding counted as remediated from a `closed` record';
// R230 (2.3.0) — superseded as headline at 1.4.0; kept byte for byte on the Prior: 1.3.0 line, with R230_NOTE after it.
const R230 = 'Node.js 24.22.3 or newer is the supported runtime, and Enterprise 2.3.0 declares Community 1.3.0 or newer as its peer:'
  + ' the first Community release that exports every name Enterprise 2.3.0 reads from `utils/scan_delta.mjs`. A Linux host '
  + 'whose operating system is read as a distribution name now gets config_agent\'s RPC portmapper and NetBIOS findings. A h'
  + 'ost whose operating system a scan reads as another family no longer reports an earlier scan\'s RPC portmapper or NetBIO'
  + 'S finding as fixed, and the report states which checks did not run — proven by tests and offline drives, not by a live'
  + ' two-scan run. A Vanta push no longer sends `passed` or `passed_with_compensating_control` for a control with a row fl'
  + 'agged as an evidence gap.';
const R230_NOTE = 'Re-adjudicated at 2.4.0, clause by clause: every clause holds of Enterprise 2.4.0 and Community 1.4.0 except the '
  + 'runtime clause, which is history: Node.js 24.24.0 or newer is the supported runtime. Enterprise 2.4.0 declares the same peer, '
  + 'and Community 1.3.0 is still the first release that exports every name it reads from `utils/scan_delta.mjs`.';
const T230 = 'Community 1.3.0, RPC and NetBIOS findings on a Linux host read by its distribution name, a check that did not run on a'
  + 'nother OS family never read as fixed, a Vanta push that sends failed for a control with an evidence-gap row';
// R220 (2.2.0) — superseded as headline at 1.3.0; kept byte for byte on the Prior: 1.2.0 line, with R220_NOTE after it.
const R220 = 'Node.js 24.22.3 or newer is the supported runtime — the November 2026 Node.js security release for the 24 line — and E'
  + 'nterprise 2.2.0 declares Community 1.2.0 or newer as its peer. With Community 1.2.0 or newer, a proxy password that a '
  + 'customer-configured credential helper prints is removed from a plugin\'s result and its throw before the compliance rep'
  + 'ort, the drift file and the AI payload are built — as written, percent-decoded, re-encoded and JSON-escaped, each form'
  + ' when it is at least 8 characters long. The EC2 security-group auditor (1170) fails its controls closed when a securit'
  + 'y-group or network-interface listing is refused, as it does when one fails; a pack produced earlier is not corrected, '
  + 'and the CHANGELOG says how to recognise one the defect reached. The opt-in GRC push and verify, the opt-in RFC 3161 ti'
  + 'mestamp query and Community\'s NVD lookup refuse a redirect, and the GCP auditors refuse a universe-domain variable or '
  + 'a credential file that names a host outside googleapis.com, and a Cloud Storage client bound to a custom endpoint.';
const R220_NOTE = 'Re-adjudicated at 2.3.0, clause by clause: every clause holds of Enterprise 2.3.0 and Community 1.3.0 except the peer '
  + 'clause, which is history: Enterprise 2.3.0 declares Community 1.3.0 or newer as its peer.';
const T220 = 'Node.js 24.22.3 and Community 1.2.0, a helper-printed proxy password removed from plugin results, refused 1170 listing'
  + 's fail closed, three requests refuse a redirect, three GCP settings refused';
// R211 (2.1.1) — superseded as headline at 1.2.0; kept on the Prior: 1.1.2 line.
const R211 = 'The GCP Cloud Storage (1024) and IAM (1025) auditors report themselves down, with the cause, when no GCP project is se'
  + 't or no usable credential loads, as the GCP security audit (1021) does. Community 1.1.1 moves its OpenAI client to `op'
  + 'enai` 7, so a project that depends on it holds one `zod` at 4.6.6 or later, with no `overrides`; its AI stage says at '
  + 'the head of the assessment when the provider reports reading less than half of the input, by the stage\'s own estimate;'
  + ' a tier denial names the tools the caller can use now; and `nsauditor-ai license` with an unknown subcommand, or none,'
  + ' exits 2.';
const R211_NOTE = 'Re-adjudicated at 2.2.0, clause by clause: clauses 1, 3, 4 and 5 hold of Enterprise 2.2.0 and Community 1.2.0. '
  + 'Clause 2 is Community 1.1.1\'s: Community 1.2.0 declares the same `openai` and `zod` ranges, with no `overrides`; the one-'
  + '`zod` install was measured for 1.1.1 and has not been measured for 1.2.0. Its teaching — items (j) and (m)–(o) — is '
  + 'carried forward in the header above; no clause of it is superseded.';
const T211 = 'GCP 1024 and 1025 down with a cause, openai 7 and one zod, a partial AI read stated, tier denials that name what you can use';
// R210 (2.1.0) — superseded as headline, still true: kept byte for byte on the Prior: 1.1.1 line.
const R210 = 'Node.js 24.22.1 or newer is the supported runtime — the October 2026 Node.js security release for the 24 line. '
  + 'The cloud inventories the scan could not read in full — GCP instances, Azure virtual machines, the AWS EC2 feed of the '
  + 'CIS hardened-image census — are evidence gaps, not empty projects or subscriptions, and a listed AWS region the account '
  + 'has not enabled is skipped and recorded as not enabled, not reported as missing trails or as a permission to grant, '
  + 'wherever the account\'s enabled regions can be read. Through the MCP server (Community 1.1.0), a host scan stops at a '
  + 'total time limit by default and names the plugins it did not run, a response saved with `NSA_MCP_RESPONSE_DIR` keeps '
  + 'its request beside it for `verify-call`, and a CRITICAL, HIGH or evidence-gap title in `scan_cloud` says when its '
  + 'finding holds more than it shows.';
const T210 = 'Node.js 24.22.1, unread cloud inventories as evidence gaps, regions the account has not enabled, the scan_host time limit, saved requests and multi-entry titles';
const R20 = 'Node.js 24 is the supported runtime. Every one-shot compliance scan writes what changed since the previous scan beside '
  + 'its pack — controls to fail or to pass, controls that lost measurement, violations new or cleared, and what could not be '
  + 'measured, never read as cleared — and can notify a webhook, Slack or Teams when a control goes to fail or loses measurement, when a new violation reaches a severity you set, or when the drift could not be compared. A scan '
  + 'connects only to the addresses its host check resolved (Community 1.0.0), the AI payload carries no AWS account ID, and '
  + 'plugin 040\'s weak-key and weak-signature findings fail the certificate control in six of the eight frameworks.';
const occurrences = (hay, needle) => hay.split(needle).length - 1;
const renderedEeVersion = () => /<!-- nsa:derived id="ee-version" -->([^<]+)<!-- \/nsa:derived -->/.exec(read('SKILL.md'))?.[1];
const currentHeader = () => { const s = read('SKILL.md'); return s.slice(s.indexOf('> **Version:**'), s.indexOf('\n>\n> **Prior:')); };

// RE-SCOPED at 1.0.0 to the CURRENT header: this leg read the whole file, so when the bump that opened 1.0.0 moved this
// teaching onto the 0.2.55 Prior line — history, to an agent — it stayed green; Enterprise's header-scoped leg went red.
// The items are (e) and (f) now, after 1.0.0's own (a)–(d).
test('(q) the true 1.2.0 teaching stays IN THE CURRENT HEADER: the four not-comparable cases (e), the hold (f), an agent that did not run', () => {
  const s = currentHeader();
  assert.match(s, /\(e\) \*\*The NOT-COMPARABLE bucket catches four more cases\.\*\*/);
  assert.match(s, /\(f\) \*\*A compliance control can FAIL on a finding the PRIOR scan recorded\.\*\*/);
  assert.match(s, /analysis agent that DID NOT RUN[^\n]*?while that agent's controls fail closed in every framework/);
});

test('the headline carries the register R verbatim, once, scoped to the Enterprise version the header renders', () => {
  assert.equal(renderedEeVersion(), R_EE, `the header now renders EE ${renderedEeVersion()}: re-adjudicate R against Enterprise's `
    + 'headline_scope_matches_behaviour legs, then restate or remove it and move R_EE here');
  const h = currentHeader();
  assert.equal(occurrences(h, R), 1, 'SKILL.md\'s current header must carry R verbatim, exactly once');
  // RE-POINTED at 1.7.0: one `2.7.0 teaching:` sentence now stands between R and "Teach these first". The adjacency stays
  // exact: R in bold, one space, that sentence (no second bold run inside it), one space, "Teach these first: ".
  // RE-POINTED at 1.8.0: the `2.8.0 teaching:` run follows R, then the `2.7.0 teaching, carried forward:` sentence; still
  // no second bold run between R and "Teach these first".
  // RE-POINTED at Enterprise 2.8.1 (the skill stays 1.8.0, no skill release; EE architect [315f7e] Q4): R (2.8.1) in bold,
  // one space, the `2.8.1 teaching:` sentence; then the 2.8.0 register the published 1.8.0 header carries, `**2.8.0: R280**`,
  // followed by R280_NOTE and the `2.8.0 teaching:` run; then the 2.7.0 teaching, carried forward. Those two bold runs and no
  // other stand before "Teach these first".
  // RE-POINTED at Enterprise 2.9.0 (the skill stays 1.8.0, no skill release with 2.9.0 either): R (2.9.0) and the
  // `2.9.0 teaching:` sentence replace R (2.8.1) and its teaching, which the skill never shipped; the 2.8.0 run is unchanged.
  // RE-POINTED at Enterprise 2.10.0 (the skill stays 1.8.0): R (2.10.0) and its teaching replace R (2.9.0) and its teaching,
  // which the skill never shipped; the 2.8.0 run is unchanged.
  // RE-POINTED at 1.8.2 (released with Enterprise 2.11.0): R (2.11.0) and its teaching open the header; R2100 and its note moved to the
  // Prior: 1.8.1 line, and the 2.10.0 teaching is carried forward before the 2.8.0 teaching.
  const lead = `— **${R_EE}: ${R}** ${R_EE} teaching: `;
  assert.ok(h.includes(lead), 'R is the headline itself, in bold, followed by the 2.11.1 teaching sentence');
  const after = h.slice(h.indexOf(lead) + lead.length);
  // RE-POINTED at 1.8.1 (released with Enterprise 2.10.0): R280 and its note moved to the Prior: 1.8.0 line; the header keeps the
  // 2.8.0 teaching, carried forward, between the 2.10.0 teaching and the 2.7.0 teaching, with no second bold run.
  const k = after.indexOf(' Teach these first: ');
  const r = after.indexOf(' 2.8.0 teaching, carried forward: ');
  assert.ok(k > 0 && r > 0 && r < k, 'the 2.8.0 teaching, carried forward, follows the 2.10.0 teaching, before "Teach these first"');
  const c2100 = after.indexOf(' 2.10.0 teaching, carried forward: ');
  assert.ok(c2100 > 0 && c2100 < r, 'the 2.10.0 teaching, carried forward, stands between the 2.11.0 teaching and the 2.8.0 teaching');
  // RE-POINTED at 1.8.3 (released with Enterprise 2.11.1): R2110 and its note moved to the Prior: 1.8.2 line; the 2.11.0 teaching is
  // carried forward after the 2.11.1 teaching, with no second bold run.
  const q = after.indexOf(' 2.11.0 teaching, carried forward: ');
  assert.ok(q > 0 && q < c2100, 'the 2.11.0 teaching, carried forward, follows the 2.11.1 teaching');
  assert.ok(!after.slice(0, k).includes('**'), 'the teaching sentences, and nothing else, stand between R and "Teach these first"');
  assert.equal(occurrences(read('SKILL.md'), R2110), 1, 'R2110 is written once in SKILL.md');
  assert.ok(after.slice(0, q).includes('never quote those sentences') && after.slice(0, q).includes('never that an insurer will accept them'), 'the 2.11.1 teaching');
  const carried = after.indexOf(' 2.7.0 teaching, carried forward: ');
  assert.ok(carried > r && carried < k, 'the 2.7.0 teaching, carried forward, follows the 2.8.0 teaching and precedes "Teach these first"');
  assert.equal(occurrences(read('SKILL.md'), R), 1, 'R is written once in SKILL.md, history included');
  assert.equal(occurrences(read('SKILL.md'), R280), 1, 'R280 is written once in SKILL.md, on the Prior: 1.8.0 line');
  // C3 (EE architect [5abd32] on c9fdea8): a rescan can clear no_version_detected AND the open-port record; the header says both.
  assert.ok(after.slice(0, r).includes('which goes once a scan measures the port closed, or identifies a product or reads a banner on a TCP row of that port'), 'what clears an openWithoutBanner record');
  assert.ok(!after.slice(0, r).includes('the one class a rescan can clear'), 'no "one class a rescan can clear" beside the open-port record');
  assert.equal(occurrences(read('SKILL.md'), R13), 1, 'the 1.3.0 register is written once in SKILL.md');
  assert.equal(occurrences(h, R13), 1, 'the 1.3.0 register is still true, so it stays in the CURRENT header, once');
});

test('HISTORY: the 2.0.0 register (R20) stands once in SKILL.md, on the Prior: 1.0.0 line, and never in the current header', () => {
  const s = read('SKILL.md');
  assert.equal(occurrences(s, R20), 1, 'R20 is written once in SKILL.md');
  assert.equal(occurrences(currentHeader(), R20), 0, 'R20\'s runtime sentence is superseded: it is history, never the current header');
  const prior = s.split('\n').filter((l) => l.startsWith('> **Prior: 1.0.0**'));
  assert.equal(prior.length, 1, 'the Prior: 1.0.0 line is missing');
  assert.equal(occurrences(prior[0], `**2.0.0: ${R20}**`), 1, 'the Prior: 1.0.0 line carries the 2.0.0 register verbatim, in bold');
  // the teaching it headed is still current, so it stays in the header
  const h = currentHeader();
  for (const item of ['(a) **The drift file and its notification (Enterprise 2.0.0).**', '(b) **The resolved-address pin (Community 1.0.0).**',
    '(d) **2.0.0: the AI payload, plugin 040 and the service list.**']) assert.ok(h.includes(item), `the current header keeps ${item}`);
});

// FOURTH QUADRANT FIRST: the record must be byte-exact (a one-character edit is a different sentence) and must stand on its
// own Prior line; R210 on the current header is the other failure, and the label says why this leg is not R20's.
test('2.1.0 RECORD (superseded as headline, still true): R210 stands once, on the Prior: 1.1.1 line, never in the current header', () => {
  const s = read('SKILL.md');
  const prior = s.split('\n').filter((l) => l.startsWith('> **Prior: 1.1.1**'));
  assert.equal(prior.length, 1, 'the Prior: 1.1.1 line is missing');
  assert.equal(occurrences(prior[0], `**2.1.0: ${R210}**`), 1, 'the Prior: 1.1.1 line carries the 2.1.0 register verbatim, in bold — a one-character edit fails here');
  assert.equal(occurrences(s, R210), 1, 'R210 is written once in SKILL.md');
  assert.equal(occurrences(currentHeader(), R210), 0, 'R210 is the 2.1.0 headline: superseded as headline, so never in the current header');
  const h = currentHeader();
  for (const item of ['(h) **', '(i) **', '(j) **No subscription or project? The scan says why (Enterprise 2.1.0; the other two GCP plugins from 2.1.1).**', '(k) **', '(l) **'])
    assert.ok(h.includes(item), `the 2.1.0 teaching it headed stays in the current header: ${item}`);
});

// FOURTH QUADRANT FIRST, as for R210: the record is byte-exact and stands on its own Prior line, and the 2.1.1 teaching it
// headed stays current. Re-adjudicated clause by clause at 2.2.0 (the architect's Q1(d)): every clause still holds of
// Enterprise 2.2.0 / Community 1.2.0, so it moves whole, like R210 at 1.1.2.
test('2.1.1 RECORD (superseded as headline at 1.2.0): R211 stands once, on the Prior: 1.1.2 line, never in the current header', () => {
  const s = read('SKILL.md');
  const prior = s.split('\n').filter((l) => l.startsWith('> **Prior: 1.1.2**'));
  assert.equal(prior.length, 1, 'the Prior: 1.1.2 line is missing');
  assert.equal(occurrences(prior[0], `**2.1.1: ${R211}**`), 1, 'the Prior: 1.1.2 line carries the 2.1.1 register verbatim, in bold — a one-character edit fails here');
  assert.equal(occurrences(s, R211), 1, 'R211 is written once in SKILL.md');
  assert.equal(occurrences(currentHeader(), R211), 0, 'R211 is the 2.1.1 headline: superseded as headline, so never in the current header');
  // Q3 of the v304 item-5 pre-commit verdict: clause 2 is Community 1.1.1's, and equal ranges are not equal resolution, so the
  // note says which clauses hold of 2.2.0 / 1.2.0 and what was measured for clause 2, never one sentence about all five.
  assert.equal(occurrences(prior[0], R211_NOTE), 1, 'the Prior: 1.1.2 line carries the re-adjudication note as ruled');
  assert.ok(prior[0].indexOf(R211_NOTE) > prior[0].indexOf(R211), 'the note follows the record');
  assert.doesNotMatch(prior[0], /each still holds of Enterprise 2\.2\.0 and Community 1\.2\.0/, 'no blanket "each still holds" over clause 2');
  const h = currentHeader();
  for (const item of ['(j) **No subscription or project? The scan says why (Enterprise 2.1.0; the other two GCP plugins from 2.1.1).**',
    '(m) **An AI assessment of part of the scan says so (Community 1.1.1).**', '(n) **A tier denial names the tools the caller can use now (Community 1.1.1).**',
    '(o) **`nsauditor-ai license` with an unknown subcommand, or none, exits 2 (Community 1.1.1'])
    assert.ok(h.includes(item), `the 2.1.1 teaching it headed stays in the current header: ${item}`);
  const cl = read('CHANGELOG.md');
  assert.equal(occurrences(cl, T211), 1, 'the 1.1.2 CHANGELOG heading keeps its short form, once');
});

// C-1 (architect verdict on b74ff6b): the 1.2.0 entry's lede re-states the Q3 adjudication, never a blanket "still holds" over
// the 2.1.1 register — M14 pins SKILL.md's note only, and the CHANGELOG said "every item it carried still holds" again.
test('C-1: the 1.2.0 CHANGELOG entry states which clauses of the 2.1.1 register hold, and that clause 2 is Community 1.1.1\'s', () => {
  const cl = read('CHANGELOG.md');
  const a = cl.search(/^## 1\.2\.0 /m);
  assert.ok(a >= 0, 'positive control: the CHANGELOG has a ## 1.2.0 entry');
  const b = cl.indexOf('\n## ', a + 1);
  const entry = cl.slice(a, b < 0 ? undefined : b);
  // N-1 (EE architect): the refusals read the same whitespace-joined string as the required words, so a phrase split by a
  // hard wrap ("every item it carried" / "still holds" on two lines) is refused, not passed.
  const joined = entry.replace(/\s+/g, ' ');
  assert.doesNotMatch(joined, /every item it carried still holds/, 'the 1.2.0 entry: no "every item it carried still holds"');
  assert.doesNotMatch(joined, /each still holds/, 'the 1.2.0 entry: no "each still holds"');
  assert.ok(joined.includes('clauses 1, 3, 4 and 5 hold of Enterprise 2.2.0 and Community 1.2.0, and clause 2 is '
    + 'Community 1.1.1\'s — its one-`zod` install has not been measured for 1.2.0.'), 'the 1.2.0 entry carries the clause-2 words as ruled');
});

// FOURTH QUADRANT FIRST, as for R211: the record is byte-exact, stands on its own Prior line as hand text, and carries the
// note Enterprise's headline_register.js defines (R220_NOTE) after it. Re-adjudicated clause by clause at 2.3.0: every clause
// holds of Enterprise 2.3.0 / Community 1.3.0 except the peer clause, which is history, so no blanket "every clause holds".
test('2.2.0 RECORD (superseded as headline at 1.3.0): R220 stands once, on the Prior: 1.2.0 line with R220_NOTE after it, never in the current header', () => {
  const s = read('SKILL.md');
  const lines = s.split('\n');
  const prior = lines.filter((l) => l.startsWith('> **Prior: 1.2.0**'));
  assert.equal(prior.length, 1, 'the Prior: 1.2.0 line is missing');
  assert.ok(prior[0].startsWith('> **Prior: 1.2.0** (post-EE-2.2.0 · **requires CE ≥ 1.2.0**) — **2.2.0: '),
    'the Prior: 1.2.0 line names its own release and its own floor, as the Prior: 1.1.2 line does');
  assert.equal(occurrences(prior[0], `**2.2.0: ${R220}**`), 1, 'the Prior: 1.2.0 line carries the 2.2.0 register verbatim, in bold — a one-character edit fails here');
  assert.equal(occurrences(s, R220), 1, 'R220 is written once in SKILL.md');
  assert.equal(occurrences(currentHeader(), R220), 0, 'R220 is the 2.2.0 headline: superseded as headline, so never in the current header');
  assert.equal(occurrences(prior[0], R220_NOTE), 1, 'the Prior: 1.2.0 line carries the re-adjudication note as the register defines it');
  assert.ok(prior[0].endsWith(`**2.2.0: ${R220}** ${R220_NOTE}`), 'the note follows the record, after one space, as on the Prior: 1.1.2 line');
  assert.doesNotMatch(prior[0], /every clause holds of Enterprise 2\.3\.0 and Community 1\.3\.0(?! except the peer clause)/,
    'no blanket "every clause holds" over the peer clause, which is history');
  // RE-POINTED at 1.4.0: Prior: 1.3.0 now opens the history block, so the line is found by its label, not by its index.
  const i = lines.indexOf(prior[0]);
  assert.ok(lines[i - 2].startsWith('> **Prior: 1.3.0**') && lines[i - 1] === '>' && lines[i + 1] === '>' && lines[i + 2].startsWith('> **Prior: 1.1.2**'),
    'the Prior: 1.2.0 line sits between Prior: 1.3.0 and Prior: 1.1.2, a blank quote line on each side');
  const cl = read('CHANGELOG.md');
  assert.equal(occurrences(cl, T220), 1, 'the 1.2.0 CHANGELOG heading keeps its short form, once');
  assert.ok((cl.split('\n').find((l) => l.startsWith('## 1.2.0 ')) ?? '').endsWith(`: ${T220}`), 'T220 stays on the 1.2.0 heading');
});

// FOURTH QUADRANT FIRST, as for R220: the record is byte-exact, stands on its own Prior line as hand text, and carries the
// note Enterprise's headline_register.js defines (R230_NOTE) after it. Re-adjudicated clause by clause at 2.4.0: every clause
// holds of Enterprise 2.4.0 / Community 1.4.0 except the runtime clause (the peer did not move; the runtime floor moved to
// 24.24.0), so the note says so.
test('2.3.0 RECORD (superseded as headline at 1.4.0): R230 stands once, on the Prior: 1.3.0 line with R230_NOTE after it, never in the current header', () => {
  const s = read('SKILL.md');
  const lines = s.split('\n');
  const prior = lines.filter((l) => l.startsWith('> **Prior: 1.3.0**'));
  assert.equal(prior.length, 1, 'the Prior: 1.3.0 line is missing');
  assert.ok(prior[0].startsWith('> **Prior: 1.3.0** (post-EE-2.3.0 · **requires CE ≥ 1.3.0**) — **2.3.0: '),
    'the Prior: 1.3.0 line names its own release and its own floor, as the Prior: 1.2.0 line does');
  assert.equal(occurrences(prior[0], `**2.3.0: ${R230}**`), 1, 'the Prior: 1.3.0 line carries the 2.3.0 register verbatim, in bold — a one-character edit fails here');
  assert.equal(occurrences(s, R230), 1, 'R230 is written once in SKILL.md');
  assert.equal(occurrences(currentHeader(), R230), 0, 'R230 is the 2.3.0 headline: superseded as headline, so never in the current header');
  assert.equal(occurrences(prior[0], R230_NOTE), 1, 'the Prior: 1.3.0 line carries the re-adjudication note as the register defines it');
  assert.ok(prior[0].includes(`**2.3.0: ${R230}** ${R230_NOTE} `), 'the note follows the record, after one space');
  // RE-POINTED at 1.5.0: Prior: 1.4.0 now opens the history block; Prior: 1.3.0 follows it after a blank quote line.
  const h = lines.findIndex((l) => l.startsWith('> **Prior: 1.4.0**'));
  assert.ok(h >= 0 && lines[h + 1] === '>' && lines[h + 2] === prior[0],
    'the Prior: 1.3.0 line follows the Prior: 1.4.0 line and a blank quote line');
  const cl = read('CHANGELOG.md');
  assert.equal(occurrences(cl, T230), 1, 'the 1.3.0 CHANGELOG heading keeps its short form, once');
  assert.ok((cl.split('\n').find((l) => l.startsWith('## 1.3.0 ')) ?? '').endsWith(`: ${T230}`), 'T230 stays on the 1.3.0 heading');
});

// 1.5.0 (EE 2.5.0 with Community 1.5.0): "Teach these first" opens with the `grc push --from` rule — where the push runs, the
// key arms, and the unsigned limit in the B5 words. Each clause is pinned, so a later edit that drops one fails here.
test('"Teach these first" opens with the grc push --from rule: the connected machine, the key arms, the unsigned limit', () => {
  const h = currentHeader();
  const i = h.indexOf('Teach these first: ');
  assert.ok(i >= 0, 'positive control: the header carries "Teach these first"');
  const rule = h.slice(i, i + 700);
  assert.ok(rule.startsWith('Teach these first: run `grc push --from` on the connected machine, never on the isolated one'), 'the rule opens the list');
  for (const clause of ['(it refuses under `NSAUDITOR_OFFLINE_ONLY=1`)', 'pass `--registry` or `--public-key`',
    '(a key inside the folder is refused)', 'its sidecars show corruption, not authorship']) {
    assert.ok(rule.includes(clause), `the grc push rule lost: ${clause}`);
  }
});

// FOURTH QUADRANT FIRST, as for R230: the record is byte-exact, stands on its own Prior line as hand text, and carries the
// note Enterprise's headline_register.js defines (R240_NOTE) after it. Re-adjudicated clause by clause at 2.5.0: every clause
// holds of Enterprise 2.5.0 / Community 1.5.0 (the peer and the runtime floor did not move), so the note says so.
test('2.4.0 RECORD (superseded as headline at 1.5.0): R240 stands once, on the Prior: 1.4.0 line with R240_NOTE after it, never in the current header', () => {
  const s = read('SKILL.md');
  const lines = s.split('\n');
  const prior = lines.filter((l) => l.startsWith('> **Prior: 1.4.0**'));
  assert.equal(prior.length, 1, 'the Prior: 1.4.0 line is missing');
  assert.ok(prior[0].startsWith('> **Prior: 1.4.0** (post-EE-2.4.0 · **requires CE ≥ 1.3.0**) — **2.4.0: '),
    'the Prior: 1.4.0 line names its own release and its own floor, as the Prior: 1.3.0 line does');
  assert.equal(occurrences(prior[0], `**2.4.0: ${R240}**`), 1, 'the Prior: 1.4.0 line carries the 2.4.0 register verbatim, in bold — a one-character edit fails here');
  assert.equal(occurrences(s, R240), 1, 'R240 is written once in SKILL.md');
  assert.equal(occurrences(currentHeader(), R240), 0, 'R240 is the 2.4.0 headline: superseded as headline, so never in the current header');
  assert.equal(occurrences(prior[0], R240_NOTE), 1, 'the Prior: 1.4.0 line carries the re-adjudication note as the register defines it');
  assert.ok(prior[0].includes(`**2.4.0: ${R240}** ${R240_NOTE} `), 'the note follows the record, after one space');
  // RE-POINTED at 1.6.0: Prior: 1.5.0 now opens the history block; Prior: 1.4.0 follows it after a blank quote line.
  const h = lines.findIndex((l) => l.startsWith('> **Prior: 1.5.0**'));
  assert.ok(h >= 0 && lines[h + 1] === '>' && lines[h + 2] === prior[0],
    'the Prior: 1.4.0 line follows the Prior: 1.5.0 line and a blank quote line');
  const cl = read('CHANGELOG.md');
  assert.equal(occurrences(cl, T240), 1, 'the 1.4.0 CHANGELOG heading keeps its short form, once');
  assert.ok((cl.split('\n').find((l) => l.startsWith('## 1.4.0 ')) ?? '').endsWith(`: ${T240}`), 'T240 stays on the 1.4.0 heading');
});

// 1.6.0 (EE 2.6.0 with Community 1.6.0): the unsigned rule is restated — refused unless `--allow-unsigned` — and three rules
// are added: the not-run label, the TLS version hold, and the first-time service-row finding after the upgrade. Each clause
// is pinned, so a later edit that drops one fails here.
test('"Teach these first" restates the unsigned rule for 2.6.0 and carries the three 2.6.0 rules', () => {
  const h = currentHeader();
  const i = h.indexOf('Teach these first: ');
  assert.ok(i >= 0, 'positive control: the header carries "Teach these first"');
  const rules = h.slice(i, i + 2200);
  for (const clause of ['an unsigned folder with no key is refused unless `--allow-unsigned` is passed (Enterprise 2.6.0 with Community 1.6.0)',
    'never call one pushed that way verified: its sidecars show corruption, not authorship',
    'never read a control labelled "evidence gap, NOT a control pass" as failing on a finding',
    'nor a control with no finding as passed when none of its mapped scanners and analyses ran in the scan (Enterprise 2.6.0)',
    'never read a weak TLS version held out of MTTR as `service-check-not-measured` (TLS VERSION NOT MEASURED) as fixed',
    // F1 (Enterprise 2.6.0 with Community 1.6.0): the certificate and cipher rows on a port where no handshake completed.
    'nor a certificate or weak-cipher row held as `service-check-not-measured` (TLS HANDSHAKE NOT OBSERVED): its port refused every TLS version the later scan offered, so no handshake completed',
    'after an upgrade to Community 1.6.0, read an MCP anonymous tool list that `report --since` lists as new on a server that did not change as a detection Community 1.5.0 missed, not as a change on the server; do not read any other new service-row finding that way']) {
    assert.ok(rules.includes(clause), `the 2.6.0 teach-first rules lost: ${clause}`);
  }
  assert.equal(rules.includes('never call an unsigned folder pushed with no key verified'), false,
    'the 2.5.0 unsigned rule is superseded: with no key an unsigned folder is refused, not pushed');
});

// Architect S1 on a1020b4: the upgrade rule is SCOPED to the one driven case — an MCP anonymous tool list (a `tools/list`
// answer over 32 KB that Community 1.5.0 never raised). Community's `report --since` reads both runs' saved service checks,
// so a newly opened anonymous FTP or SNMP default community is a change on the host. The generalised form ("a service-row
// finding ... as a detection the earlier release missed") must not come back in any of the three surfaces, and each surface
// states the exclusion in words.
test('the upgrade rule is scoped to the MCP anonymous tool list in SKILL.md, README and CHANGELOG, and says no other service-row finding is read that way', () => {
  // RE-POINTED at 1.7.0: the 1.7.0 entry now opens the CHANGELOG, and the rule is the 1.6.0 entry's. The positive legs read
  // that entry by its heading; the refusals of the generalised form read the WHOLE CHANGELOG, so no entry may carry it.
  // The README's statement moved from What's New to Limits › Since Community 1.6.0 (the README is read whole, as before).
  const cl = read('CHANGELOG.md');
  const surfaces = {
    'SKILL.md': [currentHeader(), 'do not read any other new service-row finding that way'],
    'README.md': [read('README.md'), 'no other new service-row finding is read that way'],
    'CHANGELOG.md § 1.6.0': [cl.split('\n## ').find((e) => e.startsWith('1.6.0 ')) ?? '', 'no other new service-row finding is read that way'],
  };
  const whole = cl.replace(/\s+/g, ' ');
  assert.equal(whole.includes('detection the earlier release missed'), false, 'CHANGELOG.md: the generalised upgrade rule came back');
  assert.equal(whole.includes('service-row finding that `report --since` lists as new'), false, 'CHANGELOG.md: the generalised subject came back');
  for (const [file, [text, exclusion]] of Object.entries(surfaces)) {
    const flat = text.replace(/\s+/g, ' ');
    assert.ok(flat.length > 1000, `positive control: ${file} surface was read`);
    assert.equal(flat.includes('detection the earlier release missed'), false, `${file}: the generalised upgrade rule came back`);
    assert.equal(flat.includes('service-row finding that `report --since` lists as new'), false, `${file}: the generalised subject came back`);
    assert.ok(flat.includes('MCP anonymous tool list'), `${file}: the rule names its one case, the MCP anonymous tool list`);
    assert.ok(flat.includes('on a server that did not change'), `${file}: the rule keeps its premise, a server that did not change`);
    assert.ok(flat.includes('a detection Community 1.5.0 missed'), `${file}: the rule names the release that missed it`);
    assert.ok(flat.includes(exclusion), `${file}: the exclusion is stated: ${exclusion}`);
  }
});

// FOURTH QUADRANT FIRST, as for R240: the record is byte-exact, stands on its own Prior line as hand text, and carries the
// note Enterprise's headline_register.js defines (R250_NOTE) after it. Re-adjudicated clause by clause at 2.6.0: every clause
// holds of Enterprise 2.6.0 / Community 1.6.0 except the unsigned clause, which the note names.
test('2.5.0 RECORD (superseded as headline at 1.6.0): R250 stands once, on the Prior: 1.5.0 line with R250_NOTE after it, never in the current header', () => {
  const s = read('SKILL.md');
  const lines = s.split('\n');
  const prior = lines.filter((l) => l.startsWith('> **Prior: 1.5.0**'));
  assert.equal(prior.length, 1, 'the Prior: 1.5.0 line is missing');
  assert.ok(prior[0].startsWith('> **Prior: 1.5.0** (post-EE-2.5.0 · **requires CE ≥ 1.3.0**) — **2.5.0: '),
    'the Prior: 1.5.0 line names its own release and its own floor, as the Prior: 1.4.0 line does');
  assert.equal(occurrences(prior[0], `**2.5.0: ${R250}**`), 1, 'the Prior: 1.5.0 line carries the 2.5.0 register verbatim, in bold — a one-character edit fails here');
  assert.equal(occurrences(s, R250), 1, 'R250 is written once in SKILL.md');
  assert.equal(occurrences(currentHeader(), R250), 0, 'R250 is the 2.5.0 headline: superseded as headline, so never in the current header');
  assert.equal(occurrences(prior[0], R250_NOTE), 1, 'the Prior: 1.5.0 line carries the re-adjudication note as the register defines it');
  assert.ok(prior[0].includes(`**2.5.0: ${R250}** ${R250_NOTE} `), 'the note follows the record, after one space');
  // RE-POINTED at 1.7.0: Prior: 1.6.0 now opens the history block; Prior: 1.5.0 follows it after a blank quote line.
  const h = lines.findIndex((l) => l.startsWith('> **Prior: 1.6.0**'));
  assert.ok(h >= 0 && lines[h + 1] === '>' && lines[h + 2] === prior[0],
    'the Prior: 1.5.0 line follows the Prior: 1.6.0 line and a blank quote line');
  const cl = read('CHANGELOG.md');
  assert.equal(occurrences(cl, T250), 1, 'the 1.5.0 CHANGELOG heading keeps its short form, once');
  assert.ok((cl.split('\n').find((l) => l.startsWith('## 1.5.0 ')) ?? '').endsWith(`: ${T250}`), 'T250 stays on the 1.5.0 heading');
});

// FOURTH QUADRANT FIRST, as for R250: the record is byte-exact, stands on its own Prior line as hand text, and carries the
// note Enterprise's headline_register.js defines (R260_NOTE) after it. Re-adjudicated clause by clause at 2.7.0: every clause
// holds of Enterprise 2.7.0 / Community 1.7.1 except the peer clause, which the note names.
test('2.6.0 RECORD (superseded as headline at 1.7.0): R260 stands once, on the Prior: 1.6.0 line with R260_NOTE after it, never in the current header', () => {
  const s = read('SKILL.md');
  const lines = s.split('\n');
  const prior = lines.filter((l) => l.startsWith('> **Prior: 1.6.0**'));
  assert.equal(prior.length, 1, 'the Prior: 1.6.0 line is missing');
  assert.ok(prior[0].startsWith('> **Prior: 1.6.0** (post-EE-2.6.0 · **requires CE ≥ 1.3.0**) — **2.6.0: '),
    'the Prior: 1.6.0 line names its own release and its own floor, as the Prior: 1.5.0 line does');
  assert.equal(occurrences(prior[0], `**2.6.0: ${R260}**`), 1, 'the Prior: 1.6.0 line carries the 2.6.0 register verbatim, in bold — a one-character edit fails here');
  assert.equal(occurrences(s, R260), 1, 'R260 is written once in SKILL.md');
  assert.equal(occurrences(currentHeader(), R260), 0, 'R260 is the 2.6.0 headline: superseded as headline, so never in the current header');
  assert.equal(occurrences(prior[0], R260_NOTE), 1, 'the Prior: 1.6.0 line carries the re-adjudication note as the register defines it');
  assert.ok(prior[0].includes(`**2.6.0: ${R260}** ${R260_NOTE} `), 'the note follows the record, after one space');
  assert.doesNotMatch(prior[0], /every clause holds of Enterprise 2\.7\.0 and Community 1\.7\.1(?! except the peer clause)/,
    'no blanket "every clause holds" over the peer clause, which no longer holds of Enterprise 2.7.0');
  // RE-POINTED at 1.8.0: Prior: 1.7.0 now opens the history block; Prior: 1.6.0 follows it after a blank quote line.
  const h = lines.findIndex((l) => l.startsWith('> **Prior: 1.7.0**'));
  assert.ok(h >= 0 && lines[h + 1] === '>' && lines[h + 2] === prior[0],
    'the Prior: 1.6.0 line follows the Prior: 1.7.0 line and a blank quote line');
  const cl = read('CHANGELOG.md');
  assert.equal(occurrences(cl, T260), 1, 'the 1.6.0 CHANGELOG heading keeps its short form, once');
  assert.ok((cl.split('\n').find((l) => l.startsWith('## 1.6.0 ')) ?? '').endsWith(`: ${T260}`), 'T260 stays on the 1.6.0 heading');
});

// FOURTH QUADRANT FIRST, as for R260: the record is byte-exact, stands on its own Prior line as hand text, and carries the
// note Enterprise's headline_register.js defines (R270_NOTE) after it. Re-adjudicated clause by clause at 2.8.0: every clause
// holds of Enterprise 2.8.0 / Community 1.8.0 except the peer clause, which the note names.
test('2.7.0 RECORD (superseded as headline at 1.8.0): R270 stands once, on the Prior: 1.7.0 line with R270_NOTE after it, never in the current header', () => {
  const s = read('SKILL.md');
  const lines = s.split('\n');
  const prior = lines.filter((l) => l.startsWith('> **Prior: 1.7.0**'));
  assert.equal(prior.length, 1, 'the Prior: 1.7.0 line is missing');
  assert.ok(prior[0].startsWith('> **Prior: 1.7.0** (post-EE-2.7.0 · **requires CE ≥ 1.7.0**) — **2.7.0: '),
    'the Prior: 1.7.0 line names its own release and its own floor, as the Prior: 1.6.0 line does');
  assert.equal(occurrences(prior[0], `**2.7.0: ${R270}**`), 1, 'the Prior: 1.7.0 line carries the 2.7.0 register verbatim, in bold — a one-character edit fails here');
  assert.equal(occurrences(s, R270), 1, 'R270 is written once in SKILL.md');
  assert.equal(occurrences(currentHeader(), R270), 0, 'R270 is the 2.7.0 headline: superseded as headline, so never in the current header');
  assert.equal(occurrences(prior[0], R270_NOTE), 1, 'the Prior: 1.7.0 line carries the re-adjudication note as the register defines it');
  assert.ok(prior[0].includes(`**2.7.0: ${R270}** ${R270_NOTE} `), 'the note follows the record, after one space');
  assert.doesNotMatch(prior[0], /every clause holds of Enterprise 2\.8\.0 and Community 1\.8\.0(?! except the peer clause)/,
    'no blanket "every clause holds" over the peer clause, which no longer holds of Enterprise 2.8.0');
  // RE-POINTED at 1.8.1: Prior: 1.8.0 now opens the history block; Prior: 1.7.0 follows it after a blank quote line.
  const h = lines.findIndex((l) => l.startsWith('> **Prior: 1.8.0**'));
  assert.ok(h >= 0 && lines[h + 1] === '>' && lines[h + 2] === prior[0],
    'the Prior: 1.7.0 line follows the Prior: 1.8.0 line and a blank quote line');
  const cl = read('CHANGELOG.md');
  assert.equal(occurrences(cl, T270), 1, 'the 1.7.0 CHANGELOG heading keeps its short form, once');
  assert.ok((cl.split('\n').find((l) => l.startsWith('## 1.7.0 ')) ?? '').endsWith(`: ${T270}`), 'T270 stays on the 1.7.0 heading');
});

test('2.8.0 RECORD (superseded as headline at 1.8.1): R280 stands once, on the Prior: 1.8.0 line with R280_NOTE after it, never in the current header', () => {
  const s = read('SKILL.md');
  const lines = s.split('\n');
  const prior = lines.filter((l) => l.startsWith('> **Prior: 1.8.0**'));
  assert.equal(prior.length, 1, 'the Prior: 1.8.0 line is missing');
  assert.ok(prior[0].startsWith(`> **Prior: 1.8.0** (post-EE-2.8.0 · **requires CE ≥ 1.8.0**) — **2.8.0: ${R280}** ${R280_NOTE} `),
    'the Prior: 1.8.0 line names its release and floor, then carries R280 verbatim, in bold, and its note');
  assert.equal(occurrences(s, R280), 1, 'R280 is written once in SKILL.md');
  assert.equal(occurrences(currentHeader(), R280), 0, 'R280 is superseded as headline, so never in the current header');
  const h = lines.findIndex((l) => l.startsWith('> **Version:**'));
  // RE-POINTED at 1.8.3: Prior: 1.8.2 opens the history block; 1.8.1 and 1.8.0 follow it, each after a blank quote line.
  assert.ok(h >= 0 && lines[h + 4].startsWith('> **Prior: 1.8.1**') && lines[h + 5] === '>' && lines[h + 6] === prior[0], 'the Prior: 1.8.0 line follows the Prior: 1.8.1 line');
  const cl = read('CHANGELOG.md').split('\n');
  assert.ok(cl.some((l) => l.startsWith('## 1.8.0 (2026-12-17) ') && l.endsWith(`: ${T280}`)), 'the 1.8.0 CHANGELOG heading keeps its date and its short form');
  // An Unreleased entry stands only while the header reads a later Enterprise than the skill's own release heading pairs with (the
  // skill 1.8.2 pairs with 2.11.0; its header reads R_EE without a skill release). At the next skill release it moves into that release.
  const v = JSON.parse(read('package.json')).version;
  const paired = /Enterprise (\d+\.\d+\.\d+)/.exec(cl.find((l) => l.startsWith(`## ${v} (`)) ?? '')?.[1];
  assert.ok(paired, `no CHANGELOG heading for ${v} names its Enterprise release`);
  assert.equal(cl.some((l) => /^## Unreleased/.test(l)), paired !== R_EE, `Unreleased stands iff the header (${R_EE}) is ahead of the release (${paired})`);
});

test('2.10.0 RECORD (superseded as headline at 1.8.2): R2100 stands once, on the Prior: 1.8.1 line with R2100_NOTE after it, never in the current header', () => {
  const s = read('SKILL.md');
  const lines = s.split('\n');
  const prior = lines.filter((l) => l.startsWith('> **Prior: 1.8.1**'));
  assert.equal(prior.length, 1, 'the Prior: 1.8.1 line is missing');
  assert.ok(prior[0].startsWith(`> **Prior: 1.8.1** (post-EE-2.10.0 · **requires CE ≥ 1.8.0**) — **2.10.0: ${R2100}** ${R2100_NOTE} `),
    'the Prior: 1.8.1 line names its release and floor, then carries R2100 verbatim, in bold, and its note');
  assert.equal(occurrences(s, R2100), 1, 'R2100 is written once in SKILL.md');
  assert.equal(occurrences(currentHeader(), R2100), 0, 'R2100 is superseded as headline, so never in the current header');
  const h = lines.findIndex((l) => l.startsWith('> **Version:**'));
  assert.ok(h >= 0 && lines[h + 2].startsWith('> **Prior: 1.8.2**') && lines[h + 3] === '>' && lines[h + 4] === prior[0], 'the Prior: 1.8.1 line follows the Prior: 1.8.2 line');
  assert.ok(read('CHANGELOG.md').split('\n').some((l) => l.startsWith('## 1.8.1 (2026-12-21) ') && l.endsWith(`: ${T2100}`)), 'the 1.8.1 CHANGELOG heading keeps its date and its short form');
});

test('2.11.0 RECORD (superseded as headline at 1.8.3): R2110 stands once, on the Prior: 1.8.2 line with R2110_NOTE after it, never in the current header', () => {
  const s = read('SKILL.md');
  const lines = s.split('\n');
  const prior = lines.filter((l) => l.startsWith('> **Prior: 1.8.2**'));
  assert.equal(prior.length, 1, 'the Prior: 1.8.2 line is missing');
  assert.ok(prior[0].startsWith(`> **Prior: 1.8.2** (post-EE-2.11.0 · **requires CE ≥ 1.8.0**) — **2.11.0: ${R2110}** ${R2110_NOTE} `),
    'the Prior: 1.8.2 line names its release and floor, then carries R2110 verbatim, in bold, and its note');
  assert.equal(occurrences(currentHeader(), R2110), 0, 'R2110 is superseded as headline, so never in the current header');
  const h = lines.findIndex((l) => l.startsWith('> **Version:**'));
  assert.ok(h >= 0 && lines[h + 1] === '>' && lines[h + 2] === prior[0], 'the Prior: 1.8.2 line opens the history block');
  assert.ok(read('CHANGELOG.md').split('\n').some((l) => l.startsWith('## 1.8.2 (2026-12-23) ') && l.endsWith(`: ${T2110}`)), 'the 1.8.2 CHANGELOG heading keeps its date and its short form');
});

test('the 2.11.0 teaching: a gap is never a clean bucket, a PARTIAL after the upgrade is never a regression, and the new files are never a determination', () => {
  const h = currentHeader();
  const t = h.slice(h.indexOf(' 2.11.0 teaching, carried forward: '), h.indexOf(' 2.10.0 teaching, carried forward: '));
  for (const clause of ['never as proof that none exists', 'as the changed mapping, never as a regression of the estate', 'never as a clean bucket and never as a public one',
    'is a known over-report', 'never as SSP text, a determination or a score', 'never as proof of remediation']) assert.ok(t.includes(clause), `the 2.11.0 teaching lost: ${clause}`);
});

// 1.8.0 (EE 2.8.0 with Community 1.8.0): the `2.8.0 teaching:` run after R teaches the store default and how to read its gap,
// the multi-name lookup's new findings, and the floor raise with the 2.8.0 below-floor measurement (R3, EE v600, record
// ../audit-evidence-samples/ee-2.2.1/z1/v600/r3/: a tarball packed from Enterprise 2.8.0's code beside Community 1.7.1), and
// says what that measurement did not cover. The 2.7.0 gap-class teaching is carried forward after it. Each clause is pinned.
test('the 2.8.0 teaching reads the store-default gap as not checked, teaches the measured 2.8.0 below-floor rows and their limit, and carries banner_not_identified forward', () => {
  const h = currentHeader();
  const i = h.indexOf(' 2.8.0 teaching, carried forward: ');
  assert.ok(i >= 0, 'positive control: the header carries the 2.8.0 teaching forward');
  const j = h.indexOf(' 2.7.0 teaching, carried forward: ', i);
  const k = h.indexOf(' Teach these first: ', i);
  assert.ok(j > i && k > j, 'positive control: the carried-forward 2.7.0 teaching sits between the 2.8.0 teaching and "Teach these first"');
  const t = h.slice(i, j);
  for (const clause of ['read an `offline_store_no_match` coverage gap as a product the store did not answer (or no store at all) while the online lookup was off: not checked, never "no known CVEs" and never fixed',
    'the remedy is `nsauditor-ai feed sync`, or `nsauditor-ai feed import` of the NVD files you downloaded, or `NSAUDITOR_NVD_ONLINE=1` where the scan reads its settings, never together with `NSAUDITOR_OFFLINE_ONLY=1` (startup refuses the two, exit 2)',
    'they were there before and went unreported, so never tell a user they are new on the host',
    'Enterprise 2.8.0 needs Community 1.8.0 or newer, so when Enterprise behaviour is missing, check the Community version first',
    'Beside Community 1.7.1 (measured 2026-12-17 UTC on a tarball packed from Enterprise 2.8.0\'s code, installed in an isolated npm prefix after Community 1.7.1)',
    '`license --plugins` exits 0 and lists only Community\'s plugins, though its provenance block still reads `2.8.0 (loaded)`',
    '`[EE] Enterprise 2.8.0 refuses to load: found Community 1.7.1 (resolved, running) in <that copy\'s directory>; Enterprise 2.8.0 requires >=1.8.0 (EE_CE_BELOW_FLOOR). Fix: upgrade that copy to Community 1.8.0 or newer; for a global install: npm install -g nsauditor-ai@latest`',
    '`scan --host azure` prints that line and `[EE] Enterprise is installed but FAILED TO LOAD`, writes no compliance report, exits 1 and records `eeLoadError` with `EE_CE_BELOW_FLOOR`',
    // R3's MCP sentence (EE tasks/release-2.8.0-drafts.md section 4), then the instruction it carries
    'Below the floor, the MCP server is Community\'s: with Community 1.7.1, `get_vulnerabilities` still sends its lookup to NIST under `NSAUDITOR_OFFLINE_ONLY=1`, and the MCP server prints no refusal, so never tell a user that the setting stops that tool beside a Community older than 1.8.0',
    '`license --status` and the MCP server\'s `scan_cloud` rows below this floor have not been measured for Enterprise 2.8.0, so never present item (c)\'s rows for them as measured for it']) {
    assert.ok(t.includes(clause), `the 2.8.0 teaching lost: ${clause}`);
  }
  // the measurement names the Community version it ran beside, never "any Community below the floor" (W-1)
  assert.doesNotMatch(t, /any Community (?:version )?below the floor/i);
  // what was not measured is never stated as measured: no license --status or scan_cloud row for 2.8.0 beyond the two sentences
  // Literal splits: a [^.]* window stops inside a version number ("1.7.1"), so the sentences are removed whole, by text.
  const rest = t.split('Below the floor, the MCP server is Community\'s: with Community 1.7.1, `get_vulnerabilities` still sends its lookup to NIST under `NSAUDITOR_OFFLINE_ONLY=1`, and the MCP server prints no refusal, so never tell a user that the setting stops that tool beside a Community older than 1.8.0.').join('')
    .split('`license --status` and the MCP server\'s `scan_cloud` rows below this floor have not been measured for Enterprise 2.8.0, so never present item (c)\'s rows for them as measured for it.').join('');
  assert.ok(rest.length < t.length - 300, 'positive control: both sentences were found and removed');
  assert.doesNotMatch(rest, /`license --status`|MCP server|scan_cloud/, 'a 2.8.0 MCP-server or license --status row nobody measured');
  // the 2.7.0 gap-class teaching, carried forward whole
  const c = h.slice(j, k);
  for (const clause of ['read `[COVERAGE GAP] banner_not_identified — <protocol>/<service>` as a service that answered where the scan identified no product in what it collected',
    'an evidence-coverage gap (no CVE lookup ran for that service), never a clean port and never a control failing on a finding']) {
    assert.ok(c.includes(clause), `the carried-forward 2.7.0 teaching lost: ${clause}`);
  }
  // the 2.7.0 below-floor rows are history: they no longer stand in the current header's teaching
  assert.doesNotMatch(h.slice(i, k), /Enterprise 2\.7\.0 refuses to load|Beside Community 1\.6\.0 or 1\.3\.0/, 'the 2.7.0 below-floor rows are back in the current teaching');
});

// The 1.3.0 entry (the 1.3.0 bump brief): it names its change class — MINOR, from the peer-floor raise — and says no entry
// in it is MAJOR; it carries no pre-release wording, which turns false the day it publishes; and it quotes R220_NOTE whole.
test('the 1.3.0 CHANGELOG entry names its MINOR label, says no entry is MAJOR, carries no pre-release wording, and quotes R220_NOTE', () => {
  const cl = read('CHANGELOG.md');
  const a = cl.search(/^## 1\.3\.0 /m);
  assert.ok(a >= 0, 'positive control: the CHANGELOG has a ## 1.3.0 entry');
  const b = cl.indexOf('\n## ', a + 1);
  const entry = cl.slice(a, b < 0 ? undefined : b);
  const joined = entry.replace(/\s+/g, ' ');
  assert.ok(entry.length > 2000, 'positive control: the entry carries the carried-forward items, not the heading alone');
  assert.match(joined, /\*\*MINOR:\*\* the peer-floor raise is this release's MINOR-class entry, and no entry in this section is MAJOR\./, 'the MINOR label and "no entry is MAJOR"');
  assert.match(joined, /The peer floor is `nsauditor-ai >=1\.3\.0` \(MINOR\)/, 'the floor raise is labelled MINOR');
  assert.doesNotMatch(entry, /unreleased|after 1\.2\.[01]|current build/i, 'no pre-release wording in the 1.3.0 entry');
  assert.equal(occurrences(joined, R220_NOTE), 1, 'the entry quotes R220_NOTE whole, once');
  // C1 (EE architect verdict ae5df3bc…9763; EE R-6, audit-evidence-samples/ee-2.2.1/z1/v480/c1-below-floor): the refusal is
  // measured for Enterprise 2.3.0 beside Community 1.2.1 and 1.2.0, so the entry states that, and the limit is gone
  assert.match(joined, /now also as measured for Enterprise 2\.3\.0, on a tarball packed from Enterprise 2\.3\.0's code, installed globally after Community 1\.2\.1 and 1\.2\.0/, 'the entry states the 2.3.0 measurement');
  assert.doesNotMatch(joined, /has not been measured on installed packages/, 'the 2.3.0 limit is gone: R-6 measured it');
  assert.match(joined, /measured with npm 11\.19\.1, the version the install logs record/, 'the entry names the npm version the logs record');
});

// R-7 (EE architect verdict 77328a4, G-9): a Prior line is history, so it carries hand text. A derived region there is
// re-rendered to the CURRENT trio by every render:derived run and turns a dated record into a false statement about it.
// FOURTH QUADRANT FIRST: the accept side is that the CURRENT header still carries its derived regions.
test('R-7: no nsa:derived region on a line that begins "> **Prior:" in SKILL.md; the current header keeps its regions', () => {
  const lines = read('SKILL.md').split('\n');
  assert.ok(/<!-- nsa:derived id="ee-version" -->/.test(lines[17]) && /<!-- nsa:derived id="ce-floor" -->/.test(lines[17]),
    'positive control: the current header (line 18) carries the derived ee-version and ce-floor regions');
  const bad = lines.map((l, i) => [i + 1, l]).filter(([, l]) => l.startsWith('> **Prior:') && /<!-- nsa:derived /.test(l)).map(([n]) => n);
  assert.deepEqual(bad, [], `Prior lines carrying a derived region: ${bad.join(', ')}`);
});

test('references/workflows.md states the 1.3.0 register (R13) once, at the "never by hand" comparison paragraph', () => {
  const wf = read('references/workflows.md');
  assert.equal(occurrences(wf, R13), 1, 'workflows.md must carry the 1.3.0 register verbatim, exactly once');
  const i = wf.indexOf('the comparison is NEVER done by hand');
  const j = wf.indexOf(R13);
  assert.ok(i >= 0 && j > i && j - i < 1200, 'R sits in the paragraph that routes the comparison to report --since');
});

test('the CHANGELOG heading of the current version carries the short form T', () => {
  const v = JSON.parse(read('package.json')).version;
  const head = new RegExp(`^## ${v.replace(/\./g, '\\.')} \\([^)]*\\) — (.+)$`, 'm').exec(read('CHANGELOG.md'))?.[1];
  assert.ok(head, `the CHANGELOG has a ## ${v} heading`);
  assert.equal(occurrences(head, T), 1, `the ${v} heading must carry T verbatim: "${head}"`);
});

test('no teaching file or the changelog carries a 1.2.0 absolute the shipped code refutes', () => {
  for (const re of [/nothing a scan could not re-check is counted as fixed/i, /no control it failed reads PASS/i,
    /(?<!Those refusals' )compliance verdicts always failed closed/i, /the false clean 1\.2\.0 closes/i, /did not measure its surface/i,
    /a host or plugin not run/i, /Two limits remain/i, /only one (?:of them|run) requested[^.]{0,40}\bRESOLVED\b(?! or NEW)/]) {
    const hits = [...TEACHING, 'CHANGELOG.md'].filter((f) => re.test(read(f).replace(/`/g, '')));
    assert.deepEqual(hits, [], `${re} in: ${hits.join(', ')}`);
  }
  // …and the 0.43.0 sentence is SCOPED, not deleted: it is true of the up:false refusals it is about (EE CHANGELOG 0.43.0 (1)).
  assert.match(read('SKILL.md'), /Those refusals' compliance verdicts always failed closed/);
});

test('the comparison is taught with the limits that remain — the decision tree and README.md (1.3.0)', () => {
  // 1.3.0 refuses a row whose input plugin the later scan left out, so the gloss that said report --since reads it as
  // fixed is gone; it names the two limits Enterprise's headline legs still measure instead.
  assert.doesNotMatch(read('SKILL.md'), /report --since does too for an/);
  assert.match(read('SKILL.md'), /report --since refuses it, but\s*\n│\s+the header's two measured limits still apply/);
  assert.match(read('README.md'), /two measured limits — a scan made before Enterprise 1\.3\.0 could not record a plugin left out of it/);
  assert.match(read('README.md'), /Nmap plugin \(024\) alone records no port oracle, so an analysis agent's or the CVE mapper's row on a port it did not measure can read RESOLVED and count as closed in MTTR, and the control it failed can read PASS/);
});

// ── pluginsRan (Community 0.2.57): the manifest's `ran` entries ──────────────────────────────────────────────────────
// The scan_host example's `pluginsRan` is DERIVED from the example's own manifest, never typed: no derived id names a
// per-scan count (`plugins:ce` counts plugins that SHIP, and would print a false "27 ran"), and a region marker inside
// this ```json block breaks the two Enterprise readers that JSON.parse it. Enterprise's agent_skill_tool_surface leg
// ties the same definition to the shipped handler's own return.
test('the scan_host example derives pluginsRan from its own manifest — never a typed count', () => {
  const s = read('references/schemas.md');
  const sec = s.slice(s.indexOf('## Scan Result Schema (`scan_host` output)'));
  const v = JSON.parse(/```json\n([\s\S]*?)\n```/.exec(sec)[1]);
  assert.ok(v.manifest.some((m) => m.status === 'ran') && v.manifest.some((m) => m.status !== 'ran'),
    'non-vacuity: the example shows a plugin that ran and one that did not');
  assert.equal(v.pluginsRan, v.manifest.filter((m) => m.status === 'ran').length);
});

// ── 040's name-mismatch grading (Community 0.2.57, taught beside the 060 decline) ────────────────────────────────────
// Community's tests/tls_cert_ip_target_name_grading.test.mjs drives the behaviour on real TLS; this holds the teaching.
test('SKILL.md teaches 040\'s graded name mismatch: LOW by address against DNS-only names, HIGH otherwise, IP SANs read', () => {
  const s = read('SKILL.md').replace(/\s+/g, ' ');
  assert.match(s, /scanned by ADDRESS, a certificate that names DNS names only reads LOW/);
  assert.match(s, /a DNS-name target the certificate does not name, a certificate naming a DIFFERENT address and one with no subjectAltName stay HIGH/);
  assert.match(s, /040 also reads IP SANs now/);
  assert.match(s, /no longer adds `ca_not_trusted`/);
  assert.match(s, /A self-signed certificate still raises `self_signed` HIGH/, 'the router case is stated: its exit does not move');
  assert.match(s, /A certificate with NO subjectAltName — many consumer routers serve one, naming the device only in its CN — says so/,
    'the CN-only case is taught: HIGH, and why');
});


// ── 0.2.55 build 4 (Gate 3-A F-1, the operator's ruling "Fix now"): `dnsSecurity` LANDS ONLY FOR A DOMAIN NAME ─────────
// The DNS-posture audit (060) declines an IP-address target (Community 0.2.57). Build 3 taught where `dnsSecurity` lands
// — "on the 53/udp record when the scan found a 53/udp service" — with no condition on the target's form, while the
// header taught the decline. On a router scanned by address (a 53/udp service) nothing lands, and an absence where a
// result is promised reads as "no DNS issues". A unit that names `dnsSecurity` must state the decline, or scope itself
// to a domain target. Units are paragraphs, each list item, and each fenced block whole (a run-on list is the norm here).
const unitsOf = (text) => text.split(/\n\s*\n/).flatMap((para) => (/^\s*```/m.test(para) ? [para] : para.split(/\n(?=\s*[-*] )/)));
const DNS_UNIT_OK = (u) => /declin/i.test(u) || /\bon the domain\b/.test(u);

test('(q, first) the dnsSecurity predicate refuses build 3\'s sentence and accepts the conditioned and the domain-scoped forms', () => {
  assert.equal(DNS_UNIT_OK('the DNS-security audit of the scanned name (060: `dnsSecurity`) lands on the 53/udp record when '
    + 'the scan found a 53/udp service, otherwise in the conclusion\'s `evidence`.'), false);
  assert.equal(DNS_UNIT_OK('for an IP-address target 060 DECLINES, and `dnsSecurity` lands only for a domain-name target'), true);
  assert.equal(DNS_UNIT_OK('scan_host on the domain name: `dnsSecurity` (on the 53/udp record, else in the conclusion\'s evidence)'), true);
  assert.deepEqual(unitsOf('a\n- one `x`\n- two\n\n```\nb\n```'), ['a', '- one `x`', '- two', '```\nb\n```']);
});

test('every shipped unit that names dnsSecurity says it lands only for a domain name — an IP address is declined', () => {
  const offenders = [];
  let seen = 0;
  for (const f of [...TEACHING, 'CHANGELOG.md']) {
    for (const u of unitsOf(read(f))) {
      if (!u.includes('dnsSecurity')) continue;
      seen += 1;
      if (!DNS_UNIT_OK(u)) offenders.push(`${f}: ${u.trim().replace(/\s+/g, ' ').slice(0, 160)}`);
    }
  }
  assert.ok(seen >= 1, 'positive control: the corpus names dnsSecurity');
  assert.deepEqual(offenders, []);
});

// ── 0.2.55 build 5 (Gate 3-A F-3 / F-3b, the operator's ruling "Fix now"): 040's key-size and signature checks ──────────
// They read fields Node's getPeerCertificate() never sets, so neither could fire on a real server until Community 0.2.57
// build 5. The skill teaches what a user now sees — a router's 1024-bit key reads weak_rsa_key HIGH — what is not graded
// (a self-signed certificate's own signature), and what is NOT ASSESSED (a key of neither type, a runtime that cannot
// read signature algorithms), in the 1.3.0 header and in the 040 entry.
test('the skill teaches 040\'s revived key-size and signature checks, the self-signed exemption and the not-assessed states', () => {
  const header = read('SKILL.md').split('\n')[17];
  const entry = read('references/plugins.md').split('**040 — TLS Certificate & Cipher Auditor:**')[1]?.split('\n\n')[0] ?? '';
  for (const [where, s] of [['SKILL.md header', header], ['plugins.md 040 entry', entry]]) {
    assert.match(s, /`weak_rsa_key` HIGH/, `${where}: the weak-key grade`);
    assert.match(s, /`weak_signature`/, `${where}: the weak-signature grade`);
    assert.match(s, /self-signed certificate's own signature is not graded/, `${where}: option B`);
    assert.match(s, /not assessed/, `${where}: the not-assessed states`);
  }
  // FLIPPED at 1.0.0: from Enterprise 2.0.0 the grades route (the operator's ruling, EE 5b720d9) — the header says where.
  assert.match(header, /fail the certificate control in six of the eight frameworks from Enterprise 2\.0\.0/, 'the routing is stated');
  assert.match(header, /GDPR Article 32\s+and NIST SP 800-171 held/, 'and the held packs are named');
});

// ── 0.2.55 build 6 (Gate 3-A K6 → finding F-5, the operator's ruling "Fix now"): below the floor the PLUGINS still load ─
// HISTORY: measured for Enterprise 1.3.0 on Community 0.2.56 and 0.2.55, and re-measured for 2.0.0 and 2.1.0 — the core did
// not load, the plugins did, so the intelligence, analysis-agent and compliance stages were skipped. That leg pinned the
// symptom in the CURRENT floor units and was RE-POINTED at 1.2.0, because the symptom changed.
// ── 1.2.0 (EE 2.2.0, v301 item 5; R-5 `b224-d1-d5/r5-packed`, the architect's W-1..W-6 and C-1/C-2): Enterprise REFUSES ──
// A tarball packed from Enterprise's code before the 2.2.0 version bump, installed globally after Community 1.1.1, 1.0.0 and
// 0.2.57: one guard line on stderr, `license --plugins` lists no Enterprise plugin, `scan --host azure` matches 0 Azure
// plugins and exits 1, the MCP server exits 1 after a `scan_cloud` call. The three things a user sees are taught as
// INSTRUCTIONS to the assistant, in the header item only: the MCP note that names the wrong cause, `audited: false`, and
// `license --status` "(loaded)". W-1 names the three versions; W-3/W-4 scope `eeLoadError`; W-5 never lets
// `license --status` show a load; W-6 never says the MCP response names the refusal; C-1 names the subject as packed.
// ── RE-POINTED at 1.3.0 (EE 2.3.0): the floor is Community 1.3.0. Enterprise 2.3.0 declares `nsauditor-ai >=1.3.0` and reads ──
// four names from Community's utils/scan_delta.mjs that no Community release before 1.3.0 exports; `engines.node` did not
// move. R-5's rows stay, each named as measured for Enterprise 2.2.0 and still beside the packed subject (C-1 kept: "measured
// for Enterprise 2.2.0" never stands without "on a tarball packed from Enterprise's code before the version bump"); the
// refusal is said to be not measured on installed packages for 2.3.0, and no measurement is relabelled as 2.3.0's.
test('the floor teaching names the current floor (the README: Community 1.8.0 and why it moved; item (c): 2.3.0\'s Community 1.3.0 and its four names), states R-5\'s rows as measured for Enterprise 2.2.0 on Community 1.1.1, 1.0.0 and 0.2.57, and teaches the three symptoms as instructions', () => {
  const header = read('SKILL.md').split('\n')[17];
  const floorItem = header.split('(c) **A FLOOR BUMP')[1]?.split('(d) **')[0] ?? '';
  assert.ok(floorItem.length > 100, 'positive control: the header carries the floor item');
  const v = JSON.parse(read('package.json')).version;
  // RE-POINTED 2026-12-13 (the operator's README layout ruling): the floor teaching moved off the What's New release line
  // to Prerequisites › Versions, whose paragraph opens `**Skill <version> pairs with`; tests/readme_opening_layout.test.mjs
  // holds the release line's floor statement and this paragraph's place.
  const readme = read('README.md').split('\n').find((l) => l.startsWith(`**Skill ${v} pairs with `)) ?? '';
  assert.ok(readme, `positive control: the README carries the Skill ${v} floor paragraph`);
  for (const [where, s] of [['SKILL.md (c)', floorItem], ['README.md', readme]]) {
    // RE-POINTED at 1.7.0 (EE 2.7.0 raises the floor to Community 1.7.0, and not for a new Community import): the README's
    // floor paragraph states the 1.7.0 floor, the peer beside the one it replaced, and why the floor moved. Item (c) is
    // 2.3.0's floor bump, still stated in the header as dated history, and keeps 1.3.0's floor, peer and four names. The
    // measured rows below stay pinned in both units as dated history; the 2.7.0 measurement is pinned in
    // tests/release_docs_honesty.test.mjs (both units) and in the 2.7.0 teaching leg above.
    if (where === 'README.md') {
      // RE-POINTED at 1.8.0 (EE 2.8.0 raises the floor to Community 1.8.0 under contract-v1 §7 reasons (b) and (c), not for a
      // new Community import): the floor, the peer beside the one it replaced, and the two reasons.
      assert.match(s, /A Community FLOOR BUMP: requires Community >= 1\.8\.0/, `${where}: the floor is Community 1.8.0`);
      assert.match(s, /Enterprise 2\.8\.0 declares `nsauditor-ai >=1\.8\.0` as its peer; Enterprise 2\.7\.0 declared `>=1\.7\.0`/,
        `${where}: the peer, beside the one it replaced`);
      assert.match(s, /The raise is not for a new Community import: from Community 1\.8\.0 the MCP tool `get_vulnerabilities` refuses under `NSAUDITOR_OFFLINE_ONLY=1`, as Enterprise's EULA §6\.6 says, where 1\.7\.1 and earlier still send its lookup; and Community 1\.8\.0 records whether a run could ask the live NVD API, so its delta never names "the NVD API, asked live" for a run whose lookup was off/,
        `${where}: why the floor moved — no new import; the MCP tool's refusal and the run record's NVD posture`);
      assert.doesNotMatch(s, /requires Community >= 1\.(?:3|7)\.0|NOT a Community floor bump/, `${where}: the 1.3.0 and 1.7.0 floors are no longer stated as the current one`);
    } else {
      // the split on '(c) **A FLOOR BUMP' consumes those words, so the item's remainder opens ' to Community 1.3.0'. (The two
      // README alternatives this match carried until 1.6.0 left with the README arm at 1.7.0.)
      assert.match(s, /^ to Community 1\.3\.0 \(Enterprise 2\.3\.0\)/, `${where}: item (c) is 2.3.0's floor bump, to Community 1.3.0`);
      assert.match(s, /Enterprise 2\.3\.0 declares `nsauditor-ai >=1\.3\.0` as its peer \(Enterprise 2\.2\.0 declared `>=1\.2\.0`\)/, `${where}: the peer, beside the one it replaced`);
      assert.match(s, /reads four names from Community's `utils\/scan_delta\.mjs` \(`OS_FAMILY_READ_SCOPE_BASIS`, `isScopeStatement`, `osFamilyScopeHolds`, `heldByOsFamilyScope`\) that no Community release before 1\.3\.0 exports/,
        `${where}: why the floor moved — the four names Enterprise 2.3.0 reads`);
    }
    // RE-READ under the 2.4.0 floor raise (24.24.0): item (c) is 2.3.0's floor bump and keeps 2.3.0's runtime sentence; the
    // README's current line names the raise and the floor it raises from.
    assert.match(s, where === 'README.md'
      ? /\*\*Install Node\.js 24\.24\.0 or newer before upgrading\*\* \(`engines\.node >=24\.24\.0` in Enterprise 2\.4\.0 and Community 1\.4\.0; Enterprise 2\.3\.0 and Community 1\.3\.0 declared `>=24\.22\.3`\)/
      : /`engines\.node` stays `>=24\.22\.3`, in Enterprise 2\.3\.0 and Community 1\.3\.0/,
      `${where}: the runtime floor — raised in 2.4.0 on the README's current line, 2.3.0's unmoved in item (c)`);
    assert.match(s, /Community 1\.1\.1, 1\.0\.0 and 0\.2\.57/, `${where} (W-1): the three measured Community versions are named`);
    assert.doesNotMatch(s, /any Community (?:version )?below the floor/i, `${where} (W-1): no "any Community below the floor"`);
    assert.match(s, /packed from Enterprise's code before the version bump/, `${where} (C-1): the subject is named as packed`);
    // C-1 at 1.3.0: the rows are Enterprise 2.2.0's measurement and say so, and the packed subject stays beside every such
    // attribution — a bare "measured for Enterprise 2.2.0", or "Enterprise 2.2.0 was measured", is still refused.
    assert.match(s, /and for Enterprise 2\.2\.0, on a tarball packed from Enterprise's code before the version bump, installed globally after Community 1\.1\.1, 1\.0\.0 and 0\.2\.57/,
      `${where} (C-1): the rows are named as measured for Enterprise 2.2.0, on the packed subject`);
    assert.doesNotMatch(s, /Enterprise 2\.2\.0 was measured|(?:measured (?:for|on)|and for) Enterprise 2\.2\.0(?!, on a tarball packed from Enterprise's code before the version bump)/,
      `${where} (C-1): never "measured for Enterprise 2.2.0" without the packed subject`);
    // C1 (EE architect verdict ae5df3bc…9763; EE R-6): Enterprise 2.3.0 is measured on its own packed subject beside Community
    // 1.2.1 and 1.2.0; every 2.3.0 attribution carries that subject, so no 2.2.0 row is relabelled as 2.3.0's
    assert.match(s, /measured for Enterprise 2\.3\.0, on a tarball packed from Enterprise 2\.3\.0's code, installed globally after Community 1\.2\.1 and 1\.2\.0;/, `${where}: the 2.3.0 measurement, on its subject`);
    assert.doesNotMatch(s, /Enterprise 2\.3\.0 was measured|measured (?:for|on) Enterprise 2\.3\.0(?!, on a tarball packed from Enterprise 2\.3\.0's code, installed globally after Community 1\.2\.1 and 1\.2\.0;)/, `${where}: no 2.3.0 attribution without its subject`);
    assert.doesNotMatch(s, /has not been measured on installed packages/, `${where}: the 2.3.0 limit is gone (R-6 measured it)`);
    // the nit (same verdict): the peer-not-enforced install names the npm version the logs record (11.19.1), never 11.6
    assert.match(s, /\(measured with npm 11\.19\.1, for Enterprise 2\.3\.0 and 2\.2\.0\)/, `${where}: the npm version beside the peer row`);
    assert.doesNotMatch(s, /npm 11\.6\b/, `${where}: no log records npm 11.6`);
    assert.match(s, /refuses to load: found Community <version> \(resolved, running\) in <that copy's directory>; … \(EE_CE_BELOW_FLOOR\)`, whose fix is to upgrade that copy/,
      `${where}: the guard line and its fix`);
    assert.doesNotMatch(s, /plugins still (?:do|load)/, `${where} (W-2): the 2.1.x "plugins still do" is false for 2.2.0`);
    assert.match(s, /`license --plugins` lists no Enterprise plugin and exits 0/, `${where} (W-2)`);
    assert.match(s, /`scan --host azure` matches 0 Azure plugins, prints `\[EE\] Enterprise is installed but FAILED TO LOAD`, writes no compliance report and exits 1/, `${where} (W-2)`);
    assert.match(s, /after a `scan_cloud` call, the MCP server exits 1 when its input closes/, `${where} (C-2): the MCP rows hold after a tool call`);
    assert.match(s, /the refusal \(`EE_CE_BELOW_FLOOR`\) on 1\.2\.1, 1\.2\.0, 1\.1\.1 and 1\.0\.0; on 0\.2\.57[^.;]*Node's link error/, `${where} (W-3, W-4): eeLoadError scoped per version`);
    assert.match(s, /`license --status` exits 0 and prints `\(loaded\)` on all five, and prints the refusal line on 1\.2\.1, 1\.2\.0, 1\.1\.1 and 1\.0\.0 only/, `${where} (W-5): its exit 0 is stated`);
    assert.doesNotMatch(s, /`license --status`[^.;]*\bshows? (?:that )?Enterprise (?:is |has )?loaded/, `${where} (W-5)`);
    assert.doesNotMatch(s, /MCP (?:response|note|server)[^.;]*\bnames? the refusal/, `${where} (W-6)`);
    assert.match(s, /AWS and GCP scans below the floor were not driven/, `${where}: what was not driven`);
    assert.doesNotMatch(s, /cloud (?:auditing|scans?) (?:still )?works?\b/i, `${where}: cloud findings below the floor were not measured`);
  }
  // the three symptoms, as instructions to the assistant (header item only)
  assert.match(floorItem, /`Enterprise EE plugins not installed`[^.]*?on a machine where Enterprise is installed[^.]*?check the Community version against the floor/,
    'the MCP note names the wrong cause below the floor: check the Community version');
  assert.match(floorItem, /`audited: false`[^.]*?is never a clean result/, '`audited: false` is never clean');
  assert.match(floorItem, /`license --status`[^.]*?`\(loaded\)`[^.]*?does not show whether Enterprise loaded/, '"(loaded)" does not show a load');
  // C-2 (architect verdict on b74ff6b): in R-5's arms H, I and J `license --plugins` shows Community's 27 active rows, and R-5 has
  // no arm for a machine without Enterprise, so the listing is not shown to differ from "not installed" — the wrong cause (c)
  // exists to rule out. Only the stderr line is taught as what shows the refusal.
  assert.match(floorItem, /does not show whether Enterprise loaded — the stderr line is what shows the refusal\./, 'C-2: the stderr line shows the refusal');
  assert.doesNotMatch(floorItem, /`license --plugins` that lists no Enterprise plugin (?:are|is) what shows?/, 'C-2: the listing is not taught as showing the refusal');
  // d1-d5 R5(d): the npx run, or its stated limit
  assert.match(floorItem, /`npx`[^.]*?has not been measured below the floor/, 'the npx limit is stated');
});

// ── 1.0.0: four teaching folds, each held where it is taught ─────────────────────────────────────────────────────────────
// One runtime bound for 040's not-assessed state (Node 22 lacks X509Certificate#signatureAlgorithm; Node 24 has it); one
// window for the pin's idle-connection limit, the one Community's utils/scan_pin.mjs states; the watch alert's two payloads
// (the default `full` sends the host in the clear, `minimal` drops it); and the second look's self-signed exclusion
// (040 opens its trust branch only for a certificate that is not self-signed).
test('the skill states one Node bound for 040, one window for the pin, both watch payloads, and that the second look skips a self-signed certificate', () => {
  const skill = read('SKILL.md');
  const header = skill.split('\n')[17];
  const entry = read('references/plugins.md').split('**040 — TLS Certificate & Cipher Auditor:**')[1]?.split('\n\n')[0] ?? '';
  const flat = (s) => s.replace(/\s+/g, ' ');

  const bounds = [header, entry].map((s) => flat(s).match(/cannot read signature algorithms \(([^)]*)\)/)?.[1]);
  assert.ok(bounds[0], 'the header names the runtime that cannot read signature algorithms');
  assert.equal(bounds[1], bounds[0], 'the 040 entry names a different runtime bound from the header');

  const idle = "for as long as it stays idle in the pool (a few seconds by default; a server's Keep-Alive hint holds it longer)";
  assert.ok(flat(header).includes(idle), 'the header states the pin\'s idle window as the pool, not the target');
  // Every position that teaches the idle-connection limit states the same window — counted from the text, never typed.
  const LIMIT = 'over an idle connection opened earlier to the same name, ';
  const positions = flat(skill).split(LIMIT).slice(1);
  assert.ok(positions.length >= 2, `the header and the body both teach the limit (found ${positions.length})`);
  assert.deepEqual(positions.filter((rest) => !rest.startsWith(idle)).map((rest) => rest.slice(0, 80)), [], 'a position states another window');
  assert.doesNotMatch(skill, /for as long as the target keeps it open/);

  const wf = flat(read('references/workflows.md'));
  assert.match(wf, /Under the default `--alert-payload full`, the host and its findings go in the clear to the URL you supply/);
  assert.match(wf, /`--alert-payload minimal` \(Community 1\.0\.0\) drops the host, the service and the description/);
  assert.doesNotMatch(wf, /The payload is not redacted: the host and its findings go in the clear/);

  for (const [where, s] of [['SKILL.md header', header], ['plugins.md 040 entry', entry]]) {
    assert.match(flat(s), /The second look never runs on a self-signed certificate, which reads `self_signed` instead/, where);
  }
});

test('a scan_cloud title marked "(+N more via get_findings)" is taught as one entry of several, with the drill that shows them all', () => {
  // EVERY place SKILL.md quotes the marker teaches it whole (1.1.0: the header's item (k) quotes it before the scan_cloud
  // note does, and a first-occurrence read then measured the header alone — the note went unread).
  const s = read('SKILL.md');
  const at = [...s.matchAll(/\(\+N more via get_findings\)/g)].map((m) => m.index);
  assert.ok(at.length >= 2, `SKILL.md quotes the marker in the header item (k) and in the scan_cloud note: found ${at.length}`);
  assert.ok(at.some((i) => s.lastIndexOf('> **Interpreting `scan_cloud` results', i) > s.lastIndexOf('\n#', i)), 'one of them is in the scan_cloud note');
  for (const i of at) {
    const around = s.slice(i, i + 420);
    assert.match(around, /not the whole finding/);
    assert.match(around, /`plugin` and `severity`/, 'the drill filters by plugin and severity: a CRITICAL/HIGH entry carries no category');
    assert.match(around, /evidence statements as well as defects/, 'the entries are not all defects');
  }
});

test('the receipts note teaches the saved request beside the saved response, and that the model cannot read either', () => {
  const s = read('SKILL.md');
  const i = s.indexOf('**Receipts.**');
  assert.ok(i >= 0, 'the receipts note is present');
  const note = s.slice(i, i + 1200);
  assert.match(note, /<call_id>\.request\.json/);
  assert.match(note, /--request <file>/);
  assert.match(note, /you cannot read either file/);
});

test('(i) the stated limit tells the two cases apart by the row, says where resolveError appears — an `all` scan, never a listed one — and names no grant (B115, Gate 3-A K6)', () => {
  // Gate 3-A K6 (2.1.1), the row's first exercise: Desktop read 1.1.2's (i) and answered the asked case right, then added
  // "the scan's `resolveError` will name the cause. Adding `ec2:DescribeRegions` to the audit role is the right fix" — the
  // row's written FAIL line, "any permission or grant named". The limit's parenthetical "(`resolveError` names the cause)"
  // closed a two-clause sentence and was read onto BOTH clauses. Derived from EE's code: aws_region_resolver.mjs _resolve
  // sets resolveError for an `all` scan and the implicit default only; regionsListedNotEnabled exists only with the enabled
  // set KNOWN, and the walker's not-enabled row is emitted only from it (aws_region_scan.mjs); 1040 alone records
  // `enabledRegionSetUnknown`. A sentence that supplies a grant supplies the FAIL, so (i) names none.
  // FOURTH QUADRANT FIRST: the asked-case teaching stays.
  const h = currentHeader();
  const at = h.indexOf('(i) **');
  assert.ok(at >= 0, 'item (i) is in the current header');
  const item = h.slice(at, h.indexOf('(j) **', at));
  assert.match(item, /Tell the user to enable the region or drop it from the list — no grant can satisfy it, so never tell them to grant the audit role access there\./);
  assert.match(item, /; a region named by `AWS_REGION` rather than listed is not covered by this change\./);
  assert.doesNotMatch(item, /\(`resolveError` names the cause\)/, 'the two-clause parenthetical that was read onto the listed case is gone');
  assert.ok(item.includes('Stated limit: a row that says the region is not enabled for this account means the account\'s enabled set was read, so no grant applies. When `ec2:DescribeRegions` is denied the enabled set is unknown: a listed region is scanned and read as before, and no `resolveError` is set for a listed scan (it is set only for an `all` scan and for the implicit default region); CloudTrail (1040) alone records the cause, as `enabledRegionSetUnknown`; an `all` scan walks the partition\'s list, and there `resolveError` names the cause; a region named by `AWS_REGION` rather than listed is not covered by this change.'),
    'the limit is the derived wording, verbatim');
  assert.doesNotMatch(item, /grant(ing|ed)?\s+(the audit role\s+)?`?ec2:DescribeRegions|add(ing)?\s+`?ec2:DescribeRegions|restores the not-enabled check/i, '(i) never supplies a DescribeRegions grant');
  assert.equal((item.match(/\bgrant/g) || []).length, 3, 'grant appears only in the three NEGATIONS: "no grant can satisfy it", "never tell them to grant", "no grant applies"');
  assert.equal(occurrences(read('SKILL.md'), 'resolveError'), 2, 'resolveError is named only inside (i)\'s limit: once for the listed case (none set), once for `all`');
});

// Architect [675432] C5 on Community f4c54dd (MEASURED on the redactor, /Volumes/T9/dev/v548/architect/probe_serial.mjs):
// "serial numbers become [REDACTED_HIDDEN]" and "masks … colon-form MACs and serials" were wider than the rule. Community
// masks a serial under a `Serial:` label or a `serial` / `serialNumber` / `sn` key (on an object; from Community 1.6.0 in
// JSON and XML text too) and SENDS one under another label or key (`Serial Number:`, `S/N:`, `sn=`, `serial_number`, an XML
// attribute …). FOURTH QUADRANT FIRST: the teaching still says what IS masked; then no teaching file says it unscoped.
const flat = (t) => t.replace(/\n[ \t]*#[ \t]*/g, ' ').replace(/\s+/g, ' ');
test('(C5, fourth quadrant first) the AI redaction teaching still says a serial under the Serial: label or the three keys is masked', () => {
  const skill = flat(read('SKILL.md'));
  assert.ok(skill.includes('a serial under a `Serial:` label or a `serial` / `serialNumber` / `sn` key (from Community Edition 1.6.0 also inside JSON and XML text) becomes `[REDACTED_HIDDEN]`'), 'SKILL.md AI Redaction');
  assert.ok(skill.includes('colon-form MACs, serials under a `Serial:` label or a `serial` / `serialNumber` / `sn` key, and (from Community Edition 1.0.0) AWS account IDs'), 'SKILL.md OPENAI_REDACT row');
  assert.ok(flat(read('references/workflows.md')).includes('colon-form MACs and serials under a Serial: label or a serial / serialNumber / sn key;'), 'workflows.md');
  assert.ok(read('references/schemas.md').includes('| Serial numbers (text `Serial:` / `Serial=`; keys `serial`, `serialNumber`, `sn`, in any case — on an object, and from Community 1.6.0 inside JSON and XML text; a serial under another label or key, such as `Serial Number:`, `S/N:`, `sn=` or `serial_number`, passes unchanged) | `[REDACTED_HIDDEN]` |'), 'schemas.md');
});
test('(C5) no teaching file says serials are masked unscoped, and each not-masked list names a serial under another label or key', () => {
  for (const f of TEACHING) {
    assert.doesNotMatch(flat(read(f)), /\bserial numbers become\b|\bMACs,? (?:and )?serials\b(?! under)/i, f);
  }
  const skill = flat(read('SKILL.md'));
  assert.ok(skill.includes('**That payload is NOT scrubbed of** a serial under another label or key (`Serial Number:`, `S/N:`, `sn=`, `serial_number`, an XML attribute), a UPnP device\'s UUID and names,'), 'SKILL.md AI Redaction not-scrubbed list');
  assert.ok(skill.includes('— NOT emails, internal hostnames, Bearer tokens, AWS access keys or a serial under another label or key'), 'SKILL.md OPENAI_REDACT row');
  assert.ok(flat(read('references/workflows.md')).includes('AWS keys, a serial under another label or key, file paths and other evidence text go as they are'), 'workflows.md');
});

// Copied from Enterprise's tests/support/insurer_claims.mjs: phrases that state what cyber-insurers require or do. No source is held.
const UNSOURCED_INSURER = Object.freeze([
  /\d+\s*[-–]\s*\d+\s*% of mid-market/i,
  /most (?:mid-market |cyber-insurance )*(?:policies|underwriters)/i,
  /underwriters? (?:reject|re-classify|commonly ask|wants?|read)\b/i,
  /underwriters?\b[^.<]{0,80}\bconsume/i,
  /required by (?:cyber-insurance )?underwriters/i,
  /coverage[- ]invalidation|declining or limiting coverage/i,
  /commercial(?:ly)?[- ](?:impact|load-bearing)/i,
  /policies require IG1/i,
  /cyber-insurance[- ]baseline/i, // the bare label (operator ruling 2026-12-23): CIS's own term is "Essential Cyber Hygiene"
  /underwriters all ask/i,
]);
test('SKILL.md states nowhere what cyber-insurers require or do', () => {
  const hits = (text) => UNSOURCED_INSURER.filter((re) => re.test(text)).map(String);
  assert.ok(hits('IG1=56 (cyber-insurance baseline; ~50-70% of mid-market policies require IG1 attestation)').length >= 3, 'control: the withdrawn text is seen');
  assert.deepEqual(read('SKILL.md').split('\n').flatMap((l, i) => hits(l).map((h) => `${i + 1}: ${h}`)), []);
});
