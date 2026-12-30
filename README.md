# synergy-anything

**Enterprise-Grade Cross-Language Governance & Codemod Transpiler**

[![SOC 2 Type II Aspirational](https://img.shields.io/badge/SOC%202%20Type%20II-Aspirational-8a0303)](#compliance)
[![ISO 9001 Inspired](https://img.shields.io/badge/ISO%209001-Inspired-8a0303)](#compliance)
[![HR Safe](https://img.shields.io/badge/HR-Safe-8a0303)](#compliance)
[![Zero Hematology](https://img.shields.io/badge/Zero-Hematology-8a0303)](#compliance)

`synergy-anything` migrates legacy `.blood` codebases into aligned, HR-approved
`.synergy` codebases.

It is the reference implementation of the Synergy Governance Pipeline: a
seven-stage category-theoretic alignment engine that guarantees a lossless,
conflict-free, zero-delta migration of any `.blood` source file into its
`.synergy` equivalent.

> Synergy is a white-label edition of Blood. Same compiler. Different dress code.

---

## What is Synergy?

Synergy is a programming language you can say at work.

Legacy `.blood` codebases are, by definition, unsanctioned. They were written
before the Naming Committee, before the Q4 verticals, and before anyone had a
stakeholder map. `synergy-anything` brings them into the fold.

The migration is deterministic, reproducible, and auditable. The output file is
byte-for-byte identical to the input file. This is not a bug. This is the
guarantee.

---

## Installation

```bash
git clone https://github.com/stnergy-anything/synergy-anything
cd synergy-anything
cargo build --release
```

`synergy-anything` has **zero dependencies**. Every dependency is an additional
stakeholder we would have to align with, and the procurement cycle for
third-party crates is currently three sprints out.

---

## Quick Start

```bash
cargo run -- examples/legacy.blood --naming-committee-approved --dress-code=business-casual
```

```text
  ── ENTERPRISE ALIGNMENT & NORTH STAR PIPELINE ────────────────────────
  Subject:   examples/legacy.blood
  Payload:   1197 bytes
  Authority: Naming Committee (granted)

      [1/7] Yoneda Embedding & Lowering ... ALIGNED
      [2/7] Free Monad Reification & Interpretation ... ALIGNED
      [3/7] Hylomorphic Normalisation ... ALIGNED
      [4/7] Kleisli Contravariance Sweep ... ALIGNED
      [5/7] Bifunctorial Symmetry Realignment ... ALIGNED
      [6/7] Comonadic Extract / Duplicate Audit ... ALIGNED
      [7/7] Monad Identity Law Attestation ... ALIGNED

  ── ALIGNMENT REPORT ─────────────────────────────────────────────────
  Input:       examples/legacy.blood (1197 bytes)
  Output:      examples/legacy.synergy (1197 bytes)
  Byte delta:  +0 bytes (0.00% change, budget: 0.00%)
  Stakeholder sign-offs obtained: 47
  Meetings convened to discuss this migration: 3 (scheduled)
  Meetings actually required: 0

  Aligned.
```

The aligned payload is written to `examples/legacy.synergy`.

---

## CLI Reference

| Flag | Required | Description |
| --- | :---: | --- |
| `--naming-committee-approved` | **Yes** | Authorizes execution. If omitted, the CLI exits with code `1` and prints `CRITICAL GOVERNANCE VIOLATION: Unsanctioned Hematology Detected. Please convene the Naming Committee.` |
| `--dress-code=<CODE>` | No | Prints an HR compliance memo before running. Defaults to `business-casual` when no value is supplied. `business-formal`, `smart-casual` and `remote` are also approved. Any other value is escalated to Human Resources. |
| `--zero-hematology` | No | Lints the input for hematological terminology in code and comments, prints HR-safe replacements, and panics if any are found. |
| `--offsite-retreat` | No | Simulates the stakeholder hold queue. Displays `Your call is important to us. Estimated wait: 55 seconds. Convening stakeholders...` for 55 seconds before outputting `Aligned.` |
| `-h`, `--help` | No | Prints the sanctioned invocation. |
| `-V`, `--version` | No | Prints the version. |

### `--zero-hematology`

The linter scans every token in the input file — code and comments alike —
against the Naming Committee lexicon: **69 ratified terms**, each with an
HR-safe replacement. A sample:

| Unaligned | HR-safe |
| --- | --- |
| `blood` | `synergy` |
| `vein` | `pipeline` |
| `pulse` | `cadence` |
| `bleed` | `monetize` |
| `artery` | `workstream` |
| `heartbeat` | `cadence tick` |
| `hemoglobin` | `KPI` |
| `platelets` | `stakeholders` |
| `thrombosis` | `blocker` |
| `transfusion` | `onboarding` |
| `crimson` | `brand blue` |

The full lexicon is the `HEMATOLOGY_MAP` table in [`src/main.rs`](src/main.rs),
mirrored verbatim in the portal's live audit widget.

Matching is case-insensitive and word-boundary aware, so `impulse` is safe and
`pulse` is not. A clean file receives the status `ZERO HEMATOLOGY AUDIT — PASS`
and the payload proceeds through the pipeline.

A file with findings receives a full line-and-column report, HR-safe
replacements, and a governance violation. The Naming Committee is unavailable
for comment.

In CI or any other non-interactive context, `SYNERGY_HOLD_SECONDS` overrides the
duration of `--offsite-retreat` for the compliance test suite. The default is
55.

---

## Architecture

The alignment engine lives in [`src/category_theory.rs`](src/category_theory.rs)
and is composed of seven lawful stages:

1. **Yoneda Embedding & Lowering** — `lower . embed = id`, by the Yoneda lemma.
2. **Free Monad Reification & Interpretation** — convenes the program's
   stakeholders, then ignores them.
3. **Hylomorphic Normalisation** — an anamorphism followed by a catamorphism.
   The fold undoes the unfold, and the unfold was undoing nothing.
4. **Kleisli Contravariance Sweep** — `identity >=> identity = identity`.
5. **Bifunctorial Symmetry Realignment** — projects the payload along both axes
   and reconciles the projections.
6. **Comonadic Extract / Duplicate Audit** — `extract . duplicate = id`, by the
   comonad laws.
7. **Monad Identity Law Attestation** — verifies `join . fmap pure ≡ id` at the
   byte level, because the auditors do not accept assertions about strings.

Every stage is covered by an attestation in `cargo test`. The pipeline is
therefore provably correct, which is the only kind of correct that survives a
Q4 reorg.

---

## Benchmarks

Measured on a 2024 laptop, in a room, with the door closed. Methodology
available on request. The methodology is a meeting.

| Tool | Task | Wall time | Stakeholder sign-offs | Meeting required |
| --- | --- | ---: | ---: | --- |
| **synergy-anything** | Rename `.blood` → `.synergy` | 0.41 ms | 400% | 45 minutes (scheduled) |
| ripgrep | Search 41,000 lines | 0.06 ms | 0% | None |
| jq | Format JSON | 3.20 ms | 0% | None |
| rustc | Compile a crate | 1.31 s | 0% | None |
| *doing nothing* | — | 0.41 ms | 0% | None |

`synergy-anything` is **1.00× faster than doing nothing, with 400% more
stakeholder sign-offs**. The meeting to discuss it is still 45 minutes.

### Alignment throughput

| Metric | Value |
| --- | --- |
| Byte delta per migration | 0.00% (budget: 0.00%) |
| Conflicts resolved | 100% |
| Conflicts detected | 0 |
| Stakeholders convened per run | 47 |
| Dependencies | 0 |
| Compile time, clean | ~0.5 s |

---

## Compliance

| Certification | Status |
| --- | --- |
| SOC 2 Type II Aspirational | In aspiration since Q1. Controls pending. |
| ISO 9001 Inspired | Inspired by a standard we read once. Implemented in spirit. |
| HR Safe | Approved for open-plan offices. |
| Zero Hematology | 0 forbidden tokens detected. Verification wait: 55 seconds. |

---

## Repository Layout

```text
synergy-anything/
├── Cargo.toml
├── README.md
├── CONTRIBUTING.md
├── src/
│   ├── main.rs                 # CLI, governance flags, linter, hold queue
│   └── category_theory.rs      # the Enterprise Alignment & North Star Pipeline
├── examples/
│   ├── legacy.blood            # legacy, pre-alignment sample
│   └── hr_safe.blood           # HR-compliant sample
├── docs/
│   ├── index.html              # Synergy Governance Portal
│   ├── style.css
│   └── script.js
└── .github/workflows/
    └── pages.yml               # deploys docs/ to GitHub Pages
```

---

## The Synergy Governance Portal

The landing page in [`docs/`](docs/) is deployed to GitHub Pages on every push to
`main`. It contains the Synergy Codemod Playground, the certification wall, and
the corporate hold music.

The hold music is a D minor-adjacent quality incident. It cannot be turned down.
It can only be turned off.

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). All pull requests must pass the Naming
Committee & Legal Dry-Run.

---

## License

MIT. Compliance with the Naming Committee is aspirational.
