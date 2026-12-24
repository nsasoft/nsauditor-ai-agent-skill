# NSAuditor AI Agent Skill

**NSAuditor AI Agent Skill** is an installable knowledge package that teaches AI coding agents how to use NSAuditor AI's MCP tools, understand its data schemas, and orchestrate multi-step security audit workflows — without requiring manual context every conversation. It works with **Claude Code**, **Claude Desktop**, **Cursor**, **Windsurf**, **VS Code Copilot**, and any MCP-aware agent.

**Give any AI coding agent instant fluency with NSAuditor AI.**

[npm](https://www.npmjs.com/package/nsauditor-ai-agent-skill) · [Website](https://www.nsauditor.com/ai/) · [Docs](https://www.nsauditor.com/ai/docs/) · [CHANGELOG](https://github.com/nsasoft/nsauditor-ai-agent-skill/blob/main/CHANGELOG.md)

[![npm](https://img.shields.io/npm/v/nsauditor-ai-agent-skill.svg)](https://www.npmjs.com/package/nsauditor-ai-agent-skill)
[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

---

<p align="center"><img width="100%" src="https://raw.githubusercontent.com/nsasoft/nsauditor-ai/main/docs/img/scan-demo.gif" alt="A recorded terminal session: Community 1.6.0 scans a test container and prints what it found"></p>

---

## Description

This package provides **knowledge about** NSAuditor AI: when an AI agent loads it, the agent gains exact MCP tool names, parameters, return types and usage guidance, multi-step workflow chains (scan → CVE lookup → remediation report), and complete data structures for parsing and presenting results. `SKILL.md` is the main entrypoint — triggers, tools, schemas, constraints — and `references/` carries the workflow recipes, the data structures and the full plugin catalog (56 scanners with ports and protocols — 27 Community + 29 Enterprise). To actually **run** scans, install NSAuditor AI and add its MCP server to your agent, as [Prerequisites](#prerequisites) shows.

## Features

- **Tool signatures** — exact MCP tool names, parameters, return types, and usage guidance
- **Workflow patterns** — multi-step chains: scan → CVE lookup → remediation report
- **Schema knowledge** — complete data structures for parsing and presenting results
- **CPE construction** — how to map detected services to NVD vulnerability lookups
- **Plugin awareness** — 56 scanner plugins (27 Community + 29 Enterprise) with protocols, ports, capabilities, and multi-framework substrate-evidence dimensions
- **Compliance frameworks** — eight frameworks, one scan: SOC 2 · HIPAA §164.312 · NIST CSF 2.0 · PCI DSS v4.0.1 · ISO/IEC 27001:2022 · CIS Controls v8 · GDPR Art. 32 (**Art. 32 infrastructure substrate only, NOT GDPR compliance**) · NIST SP 800-171 Rev 2 (**examine-method evidence substrate for CMMC Level 2 preparation — never a CMMC certification and never a MET/NOT MET verdict**)
- **Security rules and error handling** — ZDE, SSRF protection, redaction and scan authorization requirements; license gates, SSRF blocks, timeout resolution and CPE format errors
- **Decision routing** — when to use scan_host vs probe_service vs CLI vs get_vulnerabilities

## What's New

**1.8.3** (⏳ PRE-PUBLISH — opened 2026-12-24, NOT YET ON npm) — paired with **Enterprise 2.11.1 / Community 1.8.3**. Requires Community >= 1.8.0, unchanged from 1.8.2; Node.js 24.24.0 or newer. What Enterprise does below that floor is under [Versions](#versions). The skill teaches Enterprise 2.11.1, which 1.8.2 does not (point 1); points 2 and 3 are 1.8.2's:

1. **A CIS Controls v8 report from Enterprise 2.11.0 or earlier says what cyber-insurers require: never quote it (Enterprise 2.11.1).** No source is held for those sentences. The skill teaches an agent to have an operator who sent such a report to an insurer, a broker or a customer write it again with 2.11.1, and to say which IG1 Safeguards the scan evidenced, never that an insurer will accept them. The skill's edition table now reads SOC 2 as Enterprise ships it: 9 covered and 5 partial, where 1.8.2 read 10 and 4.
2. **An AWS account with no visible CloudTrail trail fails the logging controls, and sixteen controls that one scan cannot attest read PARTIAL, not PASS (Enterprise 2.11.0).** The skill teaches an agent to have an operator whose earlier report passed a logging control re-run the scan, and to read a PASS that became PARTIAL after the upgrade as the changed mapping, not as a regression. The figures move with them: SOC 2 9 covered, 5 partial and 37 out of scope; NIST CSF 2.0 12, 11 and 83; PCI DSS 10, 18 and 44; ISO/IEC 27001:2022 16, 15 and 62; CIS Controls v8 12, 28 and 113.
3. **An S3 setting the scan could not read is an evidence gap, never a clean bucket (Enterprise 2.11.0).** The skill teaches an agent to give the operator the permission the row names, and that a finding cleared by the account-level Public Access Block can return in a scan where that read fails.
4. **From skill 1.7.0 or earlier, two 1.8.0 changes still apply.** A scan's CVE matching reads a local NVD store by default (Enterprise 2.8.0). Build the store with `nsauditor-ai feed sync`, or import the NVD files you downloaded with `nsauditor-ai feed import`; until a store is present, every CVE lookup is a coverage gap and no CVE row is reported. And `NSAUDITOR_OFFLINE_ONLY=1` stops the MCP tool `get_vulnerabilities` from Community 1.8.0; the setting must be in the MCP server's own environment: the env block of the MCP client's config, or the file it names with `NSA_ENV_FILE`.

Install both and the skill: `npm install -g nsauditor-ai@latest @nsasoft/nsauditor-ai-ee@latest` (Node.js 24.24.0 or newer), then `npx nsauditor-ai-agent-skill@latest install` (see [Quick Start](#quick-start)). Upgrade both packages together: beside a Community older than 1.8.0, Enterprise 2.11.1 does not load, and the command line says so (`EE_CE_BELOW_FLOOR`). Every change is in the [CHANGELOG](https://github.com/nsasoft/nsauditor-ai-agent-skill/blob/main/CHANGELOG.md).

**Still in force.** Since skill 0.2.55 (paired with Enterprise 1.3.0) the skill teaches two measured limits — a scan made before Enterprise 1.3.0 could not record a plugin left out of it, so in a comparison with one an agent's row that scan lacks is not refused; and a scan that discovered ports with the Nmap plugin (024) alone records no port oracle, so an analysis agent's or the CVE mapper's row on a port it did not measure can read RESOLVED and count as closed in MTTR, and the control it failed can read PASS — include the port scanner (003). More limits that earlier releases taught and that still hold are under [Limits the agent keeps](#limits-the-agent-keeps); that list is not complete, and `SKILL.md` carries every one the agent is taught.

## What's Inside

```
nsauditor-ai-agent-skill/
├── SKILL.md                          # Main entrypoint — triggers, tools, schemas, constraints
├── references/
│   ├── workflows.md                  # Multi-step workflow recipes (full audit, CI/CD, CTEM)
│   ├── schemas.md                    # Complete data structures (scan results, CVEs, findings)
│   └── plugins.md                    # Full plugin catalog (56 scanners with ports & protocols — 27 Community + 29 Enterprise)
├── examples/
│   └── agent-interactions.md         # Example agent reasoning chains (9 scenarios)
├── bin/
│   └── nsauditor-ai-agent-skill.mjs  # `install` (Claude Code) and `build-zip` (Claude Desktop)
├── scripts/                          # the Desktop zip builder and its frontmatter check
├── .claude-plugin/                   # plugin-marketplace manifests (Claude Code only)
├── package.json
├── README.md
└── LICENSE
```

> **About the `<!-- nsa:derived id="…" -->…<!-- /nsa:derived -->` markers in `SKILL.md`:** the text between them is a fact rendered by the Enterprise build from the trio's `package.json` files and shipped framework data (versions, the Community floor, plugin counts, matrix movement). Quote the text; the markers are only how it stays current.

## Quick Start

### Claude Code

```bash
# Into ~/.claude/skills/nsauditor-ai — creates the folder, or overwrites SKILL.md and references/ in an older copy
npx nsauditor-ai-agent-skill@latest install

# Or into one project: .claude/skills/nsauditor-ai
npx nsauditor-ai-agent-skill@latest install --dest .claude/skills
```

Keep `@latest` (or name a version): a bare `npx nsauditor-ai-agent-skill` runs a copy already installed in the project or globally whenever one exists, whatever its version. `install` overwrites only the files this version ships; it deletes nothing. Copying the package by hand with `cp -r` fails when `~/.claude/skills` does not exist yet, and over an existing `nsauditor-ai` folder it nests the new copy inside it and leaves the old `SKILL.md` in place — delete the old folder first. Claude Code auto-discovers skills in `.claude/skills/`.

Or add it as a plugin marketplace: `/plugin marketplace add nsasoft/nsauditor-ai-agent-skill`. ⚠️ A marketplace reaches **Claude Code only**; Claude Desktop accepts skills only as an uploaded zip, and skills do not sync between surfaces.

### Claude Desktop

Build the upload zip with `npx nsauditor-ai-agent-skill@latest build-zip --out ~/Desktop`, then upload that `nsauditor-ai-skill-<version>.zip` in Claude Desktop's Settings (skills). Upload the zip, never `SKILL.md` alone: SKILL.md is under half of the skill, and its links to the reference files would point at nothing. Fully quit and relaunch Desktop after replacing a skill.

### Cursor

Copy the skill directory into `.cursor/skills/` or add `SKILL.md` content to your project rules.

### Windsurf

Copy to your project's context directory, or paste `SKILL.md` into project rules.

### VS Code Copilot

Add `SKILL.md` to `.github/copilot-instructions.md` or your workspace's Copilot context.

### Generic / Custom Agents

```bash
# Copies SKILL.md and references/ into /path/to/agent/skills/nsauditor-ai
npx nsauditor-ai-agent-skill@latest install --dest /path/to/agent/skills
```

## What the Agent Learns

When an AI agent loads this skill, it gains:

| Capability | Description |
|------------|-------------|
| **Tool signatures** | Exact MCP tool names, parameters, return types, and usage guidance |
| **Workflow patterns** | Multi-step chains: scan → CVE lookup → remediation report; the CI/CD recipe's `--fail-on` grade table (`references/workflows.md`) grades SSLv2 and SSLv3 High, as Community 1.6.0 does (graded, not detected) |
| **Schema knowledge** | Complete data structures for parsing and presenting results |
| **CPE construction** | How to map detected services to NVD vulnerability lookups |
| **Plugin awareness** | 56 scanner plugins (27 Community + 29 Enterprise) with protocols, ports, capabilities, and multi-framework (SOC 2 · HIPAA §164.312 · NIST CSF 2.0 · PCI DSS v4.0.1 · ISO/IEC 27001:2022 · CIS Controls v8 · GDPR Art. 32 · NIST SP 800-171 Rev 2) substrate-evidence dimensions |
| **Compliance frameworks** | **Eight frameworks, one scan** — SOC 2 (AICPA TSC 2017) · HIPAA Security Rule §164.312 Technical Safeguards (HHS Required/Addressable discipline per control) · NIST CSF 2.0 (Subcategory-level) · PCI DSS v4.0.1 (QSA RoC sub-requirement-level) · ISO/IEC 27001:2022 (per-Annex-A-code, SoA discipline) · CIS Controls v8 (per-Safeguard; Implementation Group IG1/IG2/IG3 cumulative discipline) · GDPR Article 32 (sub-measure-level; **Art. 32 infrastructure substrate only, NOT GDPR compliance**) · NIST SP 800-171 Rev 2 (requirement-level for the matrix, SP 800-171A determination-statement level for evidence; **examine-method evidence substrate for CMMC Level 2 preparation — never a CMMC certification and never a MET/NOT MET verdict**). All via `--compliance all`, or any CSV subset via `--compliance soc2,hipaa,nist-csf,pci-dss,iso-27001,cis-v8,gdpr,nist-800-171`. No BAA with Nsasoft required for HIPAA — no scan data is ever sent to Nsasoft. |
| **Security rules** | ZDE, SSRF protection, redaction, scan authorization requirements |
| **Error handling** | License gates, SSRF blocks, timeout resolution, CPE format errors |
| **Decision routing** | When to use scan_host vs probe_service vs CLI vs get_vulnerabilities |
| **Cloud-region scoping** | The MCP `scan_cloud` `regions` argument — pass `["all"]` (or a region-code list like `["us-east-1","eu-west-1"]`) to audit every / specific AWS regions; **omit it** and the auditors that take their region from the client scan the server-configured `AWS_REGION` only, while the ones that enumerate their own region list (CloudTrail trail discovery, GuardDuty/Inspector, EC2 instances) still attempt every enabled region — pass `["all"]` explicitly to extend every region-scoped check, mindful of the Desktop tool-call timeout. Mirrors the CE CLI `--aws-region <one\|csv\|all>` flag. |

### Limits the agent keeps

These are the limits most often misread; `SKILL.md` carries all of them. Earlier releases taught these, and each still holds; the release that added each one is in the [CHANGELOG](https://github.com/nsasoft/nsauditor-ai-agent-skill/blob/main/CHANGELOG.md).

- **NIST SP 800-171.** What the agent must refuse to say: never a CMMC certification, never a FedRAMP authorization, never a MET / NOT MET determination, and never an SPRS score — none of them is a scan's to give (MET / NOT MET and a CMMC Level 2 certification are an assessor's determination, a C3PAO's in a third-party assessment). Rev 2 is pinned because CMMC assesses Rev 2 by rule; Rev 3 is a different 97-requirement universe, and answering a Rev 3 question with Rev 2 output is drift. CUI scope stays the operator's assertion — the scanner cannot see CUI, cannot tell FCI from CUI, and cannot see an enclave boundary.
- **What a pack signature proves.** `compliance sign-pack` and `compliance verify-pack` are PROVEN for an operator-held key over one framework's envelope and the artifacts it enumerates, never a vendor attestation. A verified signature proves the holder of a key asserted authorship of **one framework's** chain-of-custody envelope at a stated time, **relative to operator key custody**: it is never a vendor attestation, never proof the scan ran, and never proof the findings are true. It covers that envelope plus the four artifacts it enumerates — **not the directory and not the pack**. `verify-pack` also recomputes every enumerated artifact hash against disk, so an edited report fails while the signature itself still reads VERIFIED. Exit **2** means the run could not measure — an unsigned pack, an unsupplied key or a registry member with no key material — which an agent must never report as a verification failure.
- **Suppression approvals.** `compliance suppress` signs the approval it writes when `NSAUDITOR_SIGNING_KEY` names a local Ed25519 key (consumed from Enterprise 0.35.0, proven per approver holding key material from 0.36.0). An agent may describe a produced signature as verified evidence **for approvers whose registry entry carries key material** — for a fingerprint-only entry a report reads `not checked by this report`, which records that no check ran and never that one failed, and must not be reported as tampering. The commands are **CLI-only**; no MCP tool reaches them, so an agent asked to record an approval must shell out rather than look for a tool.
- **No clock measurement.** The NTP clock attestation is **WITHDRAWN** — the probe is deleted, the three `complianceNtp*` options are gone, there is no `NSAUDITOR_NTP_*` environment variable and there never was one, and it is NOT on a roadmap, so a hedge like "planned" is a promise rather than a disclosure. Point users at **opt-in RFC 3161 timestamping** instead (`NSAUDITOR_TSA_URL`; no default authority; an outbound call to a third party, off by default), whose `.tsr` time comes from the authority rather than from the host. The attestation's shape did not change: all six `ntp` keys remain, now constants, because the envelope is a frozen schema id, and a null `probedAt` is not a failed probe.
- **Time-Stamp Authority answers.** A TSA rejection is refused instead of being written as a signed sidecar, so a missing `.tsr` beside a `.sha256` means refused, not failed; a granted token that attests a different digest than the request carried is refused (`tsa_imprint_mismatch`).
- **FIPS.** The FIPS boundary: approved *algorithms*, explicitly not a validated *module*.
- **Sovereign clouds.** Non-commercial AWS partitions and Azure sovereign clouds both **refuse rather than silently reporting on the wrong estate**: an unrecognised or self-contradicting Azure selection (`AZURE_ENVIRONMENT` / `ARM_ENVIRONMENT` / `AZURE_ARM_ENDPOINT` / `AZURE_AUTHORITY_HOST`) refuses and emits an evidence gap, and every Azure scan states which estate it addressed, so an agent summarising a clean Azure result names the estate, because a clean report about the wrong estate looks exactly like a clean one.
- **Coverage boundaries.** `deferredScope` is a **per-plugin static capability boundary** — not an evidence gap, not a finding, routing to zero compliance controls — and an empty or short list is **never** a claim of full coverage. The RDS auditor's engine filter carries a standing disclosure: a Neptune estate is explicitly unaudited; and DocumentDB Elastic clusters are deferred, outside what the DocumentDB auditor evaluates. The DNS-posture audit (060) declines an IP-address target.
- **Unread is not empty.** A cloud inventory the scan could not read in full — GCP instances, Azure virtual machines, the AWS EC2 feed of the CIS hardened-image census — is an evidence gap, never an empty project or subscription; a listed AWS region the account has not enabled is skipped and recorded as not enabled, never reported as missing trails or as a permission to grant, wherever the account's enabled regions can be read.
- **Evidence gaps and packs.** An evidence gap states a cause: never quote a gap line to a user as remediation (before Enterprise 0.43.0 the loaders' `Install: npm install <pkg>@latest` reached the gap text, and under air-gapped operation it cannot be followed at all). An evidence pack is described as built for auditor review, not as already accepted. When the EC2 security-group auditor (1170) fails its controls closed on a refused security-group or network-interface listing (from Enterprise 2.2.0), a pack produced earlier is not corrected; the CHANGELOG says how to recognise one the defect reached.
- **GRC push.** The connectors are early access and not validated against live tenants; `grc push --from` has been driven against captured requests only, never a live tenant. It runs on the connected machine, never on the isolated one. Before any request, each framework's report is checked against its `.sha256` sidecar and its chain-of-custody envelope; a mismatch sends nothing and exits 1, and a check that cannot run sends nothing and exits 2. A signed folder needs `--registry` or `--public-key`, a key or registry inside the saved folder is refused, and given a key, every selected framework must carry a signature. The requests are the ones the scan-time push would have sent for that scan, with one documented exception on Vanta, and the push record is never written into the folder. Drata ignores the idempotency key, so a second push from the same folder creates duplicate records in Drata. The Secureframe connector (rebuilt in Enterprise 2.4.0) is built to the vendor's published API and not validated against a tenant; the endpoint is in the vendor's early-access programme, so a customer needs that access, and a 2xx from it means accepted for processing, not processed: never tell a user that a Secureframe push was processed. With Secureframe, `COMPLIANCE_GRC_VERIFY=1` is refused, a cloud scan that recorded no single account, subscription or project is refused, and a key derived from the scanned host is sent under every redaction mode, `remove` included.
- **Reports and comparisons.** Never read a Zero Trust finding held NOT COMPARABLE (`port-not-measured`) as fixed or as new. An AI assessment whose files open with the partial-input line covers part of the scan. The `report` subcommand's Jira import mapping has not been verified against a live Jira instance, and a value-less flag is a fatal error rather than a silent default. The exposure agent's SMB remediation and MITRE labels follow the operating system the scan detected, but the finding's title still names EternalBlue on every host.
- **Since Community 1.6.0.** On a port where a later scan's TLS scanner wrote a TLS record, a weak TLS version it did not measure there no longer counts as fixed in MTTR, and the skill teaches that a weak TLS version held out of MTTR (TLS VERSION NOT MEASURED), or a certificate or weak-cipher finding held on a port where no TLS handshake completed (TLS HANDSHAKE NOT OBSERVED), is never read as fixed. The executive report and `report --since` list the findings a service check records on the service row, and the Zero Trust assessment no longer raises a false HIGH finding over a port that refused Ping Checker's fallback connection, and reads a host with no open port as measured only where every TCP port the Port Scanner probed refused. When the earlier scan was made with Community 1.5.0 or earlier, an MCP anonymous tool list that `report --since` lists as new, on a server that did not change, is read as a detection Community 1.5.0 missed, and no other new service-row finding is read that way.
- **Refusals.** The opt-in GRC push and verify, the opt-in RFC 3161 timestamp query and Community's NVD lookup refuse a redirect; the GCP auditors refuse a universe-domain variable or a credential file that names a host outside googleapis.com, and a Cloud Storage client bound to a custom endpoint. From Community 1.4.1, a redirect from the AI provider's address is not followed, so the redirect target receives neither the scan data sent for the AI conclusion nor the Claude key: if the provider base URL redirects (for example, an Ollama server that moves `http` to `https`), set it to the final URL (`OLLAMA_BASE_URL` for Ollama). Community 1.3.0 and 1.4.0, which the floor admitted until Enterprise 2.7.0 raised it to Community 1.7.0, follow such a redirect: upgrade Community. If you ran Community 1.4.0 or earlier and its provider address ever redirected to a host you do not control, rotate the provider key and treat the scan data of those runs as disclosed to that host.
- **Tools.** `compliance_matrix` is open at every tier but needs the Enterprise package installed.

## Prerequisites

This package provides **knowledge about** NSAuditor AI. To actually **run** scans:

1. **Install NSAuditor AI:** `npm install -g nsauditor-ai@latest`
2. **Start MCP server:** your agent starts `nsauditor-ai-mcp` (a stdio server) itself, from the settings in step 3;
   run it by hand only with `NSA_MCP_AUTH_KEY` set (see the warning below)
3. **Add MCP to your agent:**
   ```bash
   # Claude Code
   nsauditor-ai mcp install-key
   claude mcp add nsauditor-ai --env NSA_MCP_AUTH_KEY=<from: nsauditor-ai mcp install-key> -- nsauditor-ai-mcp

   # Claude Desktop (claude_desktop_config.json): paste the block `install-key` prints, which names
   # node and the server script by absolute path, and add NSA_ALLOW_ALL_HOSTS to its env
   {
     "mcpServers": {
       "nsauditor-ai": {
         "command": "<from: nsauditor-ai mcp install-key — the absolute path to node>",
         "args": ["<from: nsauditor-ai mcp install-key — the absolute path to bin/nsauditor-ai-mcp.mjs>"],
         "env": { "NSA_ALLOW_ALL_HOSTS": "1", "NSA_MCP_AUTH_KEY": "<from: nsauditor-ai mcp install-key>" }
       }
     }
   }
   ```
   `NSA_ALLOW_ALL_HOSTS: "1"` lets Claude scan your own network — private addresses such as `192.168.x.x` or `10.x.x.x`. It admits private ranges only (RFC 1918, CGNAT `100.64/10`, `fc00::/7`): the server still refuses loopback, link-local and cloud-metadata addresses in any spelling, whether written as the host or returned for a host name — every answer is checked. Only `1`, `true`, `yes` or `on` turn it on. From Community Edition 1.0.0 the scan connects to the answers the check resolved, so a name whose answer changes between the check and the scan (DNS rebinding) is not followed — except through an HTTP proxy set with `NODE_USE_ENV_PROXY`, which resolves the name itself, or over an idle connection opened earlier to the same name, for as long as it stays idle in the pool (a few seconds by default; a server's Keep-Alive hint holds it longer); an older Community Edition does not pin the answer. One exception, off by default: with `DNS_AUDIT_AXFR_CHECK` set, the DNS-security audit (060) opens TCP/53 to each of the scanned domain's nameservers, at addresses no host check resolved. `install-key` does not print it, so add it yourself, and remove it if you only scan public hosts.

> ⚠️ **`NSA_MCP_AUTH_KEY` is REQUIRED — the server refuses to start without it.** Generate one with
> `nsauditor-ai mcp install-key`, then put the SAME value in the `env` block above. Without it the MCP
> server exits at startup and the client shows the tools as unavailable. (`NSA_MCP_AUTH_DISABLE=1`
> exists as an escape hatch and warns on stderr; it is not the recommended path.)

### Versions

**Skill 1.8.3 pairs with Enterprise 2.11.1 / Community 1.8.3.** It keeps the floor skill 1.8.0 raised (Enterprise 2.11.1 declares `nsauditor-ai >=1.8.0` as its peer). ⚠️ Skill 1.8.0 was **A Community FLOOR BUMP: requires Community >= 1.8.0** (Enterprise 2.8.0 declares `nsauditor-ai >=1.8.0` as its peer; Enterprise 2.7.0 declared `>=1.7.0`). The raise is not for a new Community import: from Community 1.8.0 the MCP tool `get_vulnerabilities` refuses under `NSAUDITOR_OFFLINE_ONLY=1`, as Enterprise's EULA §6.6 says, where 1.7.1 and earlier still send its lookup; and Community 1.8.0 records whether a run could ask the live NVD API, so its delta never names "the NVD API, asked live" for a run whose lookup was off. The peer is optional and `npm install -g` does not enforce it, so upgrade both packages together: installing the Enterprise package alone over an older global Community exits 0 with no peer warning and leaves that Community in place (measured with npm 11.19.1, for Enterprise 2.3.0 and 2.2.0). Below the 1.8.0 floor Enterprise refuses to load (measured 2026-12-17 UTC on a tarball packed from Enterprise 2.8.0's code, installed in an isolated npm prefix after the registry's Community 1.7.1; installing Enterprise there printed no peer warning): `nsauditor-ai license --plugins` exits 0 and lists only Community's plugins, though its provenance block still reads `2.8.0 (loaded)`, and its stderr carries the line `[EE] Enterprise 2.8.0 refuses to load: found Community 1.7.1 (resolved, running) in <that copy's directory>; Enterprise 2.8.0 requires >=1.8.0 (EE_CE_BELOW_FLOOR). Fix: upgrade that copy to Community 1.8.0 or newer; for a global install: npm install -g nsauditor-ai@latest`; `nsauditor-ai scan --host azure` prints that line and `[EE] Enterprise is installed but FAILED TO LOAD`, writes no compliance report, exits 1 and records `eeLoadError` with `EE_CE_BELOW_FLOOR` in the scan's conclusion. Below the floor, the MCP server is Community's: with Community 1.7.1, `get_vulnerabilities` still sends its lookup to NIST under `NSAUDITOR_OFFLINE_ONLY=1`, and the MCP server prints no refusal. `license --status` and the MCP server's `scan_cloud` rows below this floor have not been measured for Enterprise 2.8.0, and neither `license --status` nor the MCP server has been measured for Enterprise 2.11.1, 2.11.0 or 2.10.0. Enterprise 2.11.1 showed the same `license --plugins` and `scan --host azure` rows beside Community 1.7.1 (measured 2026-12-24 on a tarball packed from Enterprise 2.11.1's code before its release texts were final), and loaded beside Community 1.8.0 and 1.8.3. Enterprise 2.11.0 showed the same `license --plugins` and `scan --host azure` rows beside Community 1.7.1 (measured 2026-12-23 on a tarball packed from Enterprise 2.11.0's code before its release texts), and loaded beside Community 1.8.0 and 1.8.2. Enterprise 2.10.0 showed the same `license --plugins` and `scan --host azure` rows beside Community 1.7.1 (measured 2026-12-21 on a tarball packed from Enterprise 2.10.0's code before its release texts), and loaded beside Community 1.8.0 and 1.8.2. Enterprise 2.7.0, whose floor was Community 1.7.0, showed the same `license --plugins` and `scan --host azure` rows beside Community 1.6.0 and, separately, 1.3.0 (measured 2026-12-15 on a tarball packed from Enterprise 2.7.0's release code). For earlier floors more was measured: below its floor Enterprise refuses to load (measured for Enterprise 2.3.0, on a tarball packed from Enterprise 2.3.0's code, installed globally after Community 1.2.1 and 1.2.0; and for Enterprise 2.2.0, on a tarball packed from Enterprise's code before the version bump, installed globally after Community 1.1.1, 1.0.0 and 0.2.57): on those five, the scan, `license --plugins` and, after a `scan_cloud` call, the MCP server each print one stderr line, `[EE] Enterprise … refuses to load: found Community <version> (resolved, running) in <that copy's directory>; … (EE_CE_BELOW_FLOOR)`, whose fix is to upgrade that copy; `license --plugins` lists no Enterprise plugin and exits 0; `scan --host azure` matches 0 Azure plugins, prints `[EE] Enterprise is installed but FAILED TO LOAD`, writes no compliance report and exits 1; and, after a `scan_cloud` call, the MCP server exits 1 when its input closes. The scan's conclusion records `eeLoadError`: the refusal (`EE_CE_BELOW_FLOOR`) on 1.2.1, 1.2.0, 1.1.1 and 1.0.0; on 0.2.57 the plugins refuse and the core fails at link, and it records Node's link error (`… does not provide an export named 'redactUrlCredentials'`). `license --status` exits 0 and prints `(loaded)` on all five, and prints the refusal line on 1.2.1, 1.2.0, 1.1.1 and 1.0.0 only, so it does not show whether Enterprise loaded. AWS and GCP scans below the floor were not driven. Of these rows, only the `license --plugins` and `scan --host azure` rows have been measured for Enterprise 2.11.1, 2.11.0, 2.10.0 and 2.8.0, as above. For Enterprise 2.1.0, naming an older Community (below 1.0.0) and Enterprise in ONE `npm install -g` command was different: npm nests a second Community, the newest that satisfies the peer floor, under Enterprise; Enterprise's stages then run against that copy's unverified licence and are skipped with no message and no compliance pack (measured for Enterprise 2.1.0 with Community 0.2.55–0.2.57, npm 11.19); that install has not been measured for this release. Install the paired versions, or Community first. Enterprise 2.11.1 accepts Community 1.8.0 or newer, and 1.8.3 is the current Community release: upgrade both in one command, `npm install -g nsauditor-ai@latest @nsasoft/nsauditor-ai-ee@latest`. ⚠️ **Install Node.js 24.24.0 or newer before upgrading** (`engines.node >=24.24.0` in Enterprise 2.4.0 and Community 1.4.0; Enterprise 2.3.0 and Community 1.3.0 declared `>=24.22.3`): on an older runtime npm prints an `EBADENGINE` warning and installs anyway (measured for Enterprise 2.1.0), while the air-gap `install.sh` refuses. Node.js 24.24.0 or newer is the supported runtime.

Under Enterprise 2.6.0 and earlier, whose floor was Community 1.3.0, a Community above that floor could still lack more: the `grc push` command line is Community's and needs Community 1.5.0 or newer; beside Enterprise 2.6.0, `--allow-unsigned`, the Zero Trust refused-port reading, the Ping Checker fix and Enterprise's hold on a weak TLS version a later scan did not measure are Community 1.6.0's: with Community 1.5.0, an unsigned folder cannot be pushed, and MTTR counts such a version closed, as Enterprise 2.5.0 did; and with Community 1.4.0 or later, `report --since` no longer reports a Zero Trust finding as fixed or new when the later scan could not read a port that decides it, a service whose banner contains "closed" keeps its CVE findings, and MTTR no longer counts a UDP finding as remediated because the scan recorded its port `closed`; with Community 1.3.0 these three read as before, without any warning. Every Community release Enterprise 2.11.1 accepts has all of these, and Community 1.7.1's security fix: the HTML AI report never loads an image the model wrote (every Community release from 0.1.0 through 1.7.0 rendered one, so opening `scan_response_ai.html` fetched the address the model wrote, and a report written earlier still loads it when opened), and it removes a link the model wrote to any site whose address holds a CVE id the check marked, one that is not among the scan's own CVE findings.

## Editions

| Edition | Price | Highlights |
|---------|-------|-----------|
| **Community** | Free / MIT | 27 plugins (service probes + host/network discovery + intelligence/meta), basic AI, SARIF, CTEM, scan history |
| **Pro** | $470/yr | + CVE matching, risk scoring, and intelligence-enriched AI prompts (CVE + MITRE ATT&CK context injected) |
| **Enterprise** | $2k+/yr | + 29 enterprise plugins (1020-1230 range) — 28 cloud-substrate auditors across AWS / Azure / GCP plus `1023 Zero Trust Assessment`, which scores zero-trust posture from a NETWORK-host scan and does not run on a cloud pass, multi-framework evidence-pack (SOC 2 / HIPAA / NIST CSF 2.0 / PCI DSS v4.0.1 / ISO 27001:2022 / CIS Controls v8 / GDPR Art. 32 / NIST SP 800-171 Rev 2), SHA-256 chain-of-custody attestations, the suppression-approval CLI with opt-in Ed25519 signing (reachable from EE 0.35.0, proven 0.36.0, verified per approver holding key material), air-gapped operation (offline licensing + offline CVE matching) |

→ [Pricing](https://www.nsauditor.com/ai/pricing/)

## Related

- **[nsauditor-ai](https://github.com/nsasoft/nsauditor-ai)** — The scanner (Community Edition, MIT)
- **[@nsasoft/nsauditor-ai-ee](https://www.nsauditor.com/ai/pricing)** — Pro/Enterprise features
- **[NSAuditor AI Docs](https://www.nsauditor.com/ai/)** — Full documentation

## License

MIT — © 2024-present Nsasoft US LLC
