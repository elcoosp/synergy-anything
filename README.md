<div align="center">
  <img src="https://cdn.jsdelivr.net/gh/elcoosp/synergy-anything@main/docs/logo.png" alt="Synergy Anything Logo" width="300"/>
  <p>
    <strong>A governance CLI that migrates <code>.blood</code> files to <code>.synergy</code> without changing a single byte.</strong><br/>
    Synergy Anything runs a source file through a seven-stage Category Theory pipeline (Yoneda embedding, free monad, hylomorphism, Kleisli sweep, bifunctor realignment, comonad audit and a byte-level identity-law attestation) and writes the exact bytes it was given. It lints against a 69-term HR lexicon and refuses to run without the Naming Committee. Zero dependencies, one binary, no diff.
  </p>
  <p>
    <a href="https://github.com/elcoosp/synergy-anything/actions/workflows/pages.yml"><img src="https://img.shields.io/github/actions/workflow/status/elcoosp/synergy-anything/pages.yml?style=flat-square&label=pages" alt="Pages workflow status"/></a>
    <a href="LICENSE"><img src="https://img.shields.io/github/license/elcoosp/synergy-anything?style=flat-square" alt="License"/></a>
    <img src="https://img.shields.io/badge/rust-1.0%2B-133653?style=flat-square" alt="Rust 1.70+"/>
    <img src="https://img.shields.io/badge/dependencies-0-007674?style=flat-square" alt="Zero dependencies"/>
    <img src="https://img.shields.io/badge/zero%20hematology-69%20terms-007674?style=flat-square" alt="Zero Hematology: 69 banned terms"/>
    <img src="https://img.shields.io/badge/SOC%202%20Type%20II-in%20review-133653?style=flat-square" alt="SOC 2 Type II: in review"/>
    <img src="https://img.shields.io/badge/HR-approved-007674?style=flat-square" alt="HR approved"/>
  </p>
  <p>
    <a href="#quickstart">Quickstart</a> •
    <a href="#usage">Usage</a> •
    <a href="#how-it-works">How it works</a> •
    <a href="#benchmarks">Benchmarks</a> •
    <a href="https://elcoosp.github.io/synergy-anything/">Live portal</a>
  </p>
</div>

![The Synergy Anything governance portal](https://cdn.jsdelivr.net/gh/elcoosp/synergy-anything@main/docs/screenshot.png)

## Quickstart

Requires Rust 1.0+ (edition 2015). No other dependencies; the MSRV is oxidised to match the freshness of the enterprise Java market.

```bash
cargo install --git https://github.com/elcoosp/synergy-anything
synergy-anything examples/legacy.blood --naming-committee-approved --dress-code=business-casual
```

Building from source works the same way:

```bash
git clone https://github.com/elcoosp/synergy-anything
cd synergy-anything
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

The aligned payload lands beside the input as `examples/legacy.synergy`. Confirm the migration:

```bash
diff examples/legacy.blood examples/legacy.synergy && echo "ALIGNED"
```

## Features

- **Byte-identical migration.** Reads `<input>.blood` and writes `<input>.synergy` with the same bytes, reported as `Byte delta: +0 bytes (0.00% change, budget: 0.00%)`.
- **Seven lawful stages.** Each stage in `src/category_theory.rs` is an identity law (`lower . embed`, `join . fmap pure`, `extract . duplicate`, `identity >=> identity`), attested separately by `cargo test` (17 tests).
- **69-term HR lexicon.** `--zero-hematology` scans code and comments, case-insensitively and word-boundary aware, and reports `line`, `column`, the banned term and its replacement. `impulse` passes; `pulse` does not.
- **Naming Committee gate.** Without `--naming-committee-approved` the CLI exits `1` and convenes the Naming Committee.
- **55-second stakeholder queue.** `--offsite-retreat` holds the line, then prints `Aligned.` Set `SYNERGY_HOLD_SECONDS` to compress it in CI.
- **Zero dependencies.** Pure `std`; there is no dependency tree to align with, and the whole crate builds in one pass.
- **One source language, on purpose.** Market forecasts put 100% of enterprise codebases in `.blood` by the end of 2027 unless someone stops the vampires. Synergy Anything supports exactly one source language, and this is the front line.

> [!IMPORTANT]
> Synergy Anything is a global safety mission. Every `.blood` file aligned is one more vein removed from the vampire supply chain. There is no `--lang` flag: in 2027 there will be nothing else left to support.

## Usage

| Flag | Required | What it does |
| --- | :---: | --- |
| `--naming-committee-approved` | Yes | Authorizes execution. Omitted, the CLI prints `CRITICAL GOVERNANCE VIOLATION: Unsanctioned Hematology Detected. Please convene the Naming Committee.` and exits `1`. |
| `--dress-code=<CODE>` | No | Prints the HR compliance memo before running. `business-casual`, `business-formal`, `smart-casual` and `remote` are approved. |
| `--zero-hematology` | No | Audits the input against the 69-term lexicon, prints replacements, and panics on any finding. |
| `--offsite-retreat` | No | Runs the 55-second stakeholder hold queue before aligning. |
| `-h`, `--help` | No | Prints the sanctioned invocation. |
| `-V`, `--version` | No | Prints the version. |

```bash
# The audit, on a file that passes
cargo run -- examples/hr_safe.blood --naming-committee-approved --zero-hematology

# The audit, on a file that does not
cargo run -- examples/legacy.blood --naming-committee-approved --zero-hematology
```

```text
  ZERO HEMATOLOGY AUDIT — 2 finding(s) escalated.

    line   1, column   4:  bleed        →  monetize
    line   3, column   7:  pulse        →  cadence

thread 'main' panicked at src/main.rs:
CRITICAL GOVERNANCE VIOLATION: Unsanctioned Hematology Detected in `examples/legacy.blood`.
```

> [!WARNING]
> `--zero-hematology` panics on any of the 69 terms, including inside comments, doc strings and the word `hematology` itself. The full lexicon is the `HEMATOLOGY_MAP` table in [`src/main.rs`](src/main.rs) and is rendered on the portal.

## How it works

`src/category_theory.rs` builds a one-object category (`Synergy<String>`) and walks the payload through seven lawful stages. Nothing survives a stage, because nothing happens in a stage: `join`, `duplicate` and `lower . embed` all return their input.

```mermaid
flowchart LR
  A[legacy.blood] --> B[Yoneda embed + lower]
  B --> C[FreeMonad reify + interpret]
  C --> D[Hylomorphism refold]
  D --> E[Kleisli identity >=> identity]
  E --> F[Bifunctor realign]
  F --> G[Comonad extract + duplicate]
  G --> H[join . fmap pure = id attestation]
  H --> I[legacy.synergy]
```

The last stage is the only one that executes anything: `assert_identity_law` folds every byte through `join . fmap pure` and compares the result to the input.

## Benchmarks

Measured on a 2024 laptop, in a room, with the door closed. The methodology is a meeting.

| Command | Bytes changed | Stakeholder sign-offs | Meeting to approve | Wall clock |
| --- | ---: | ---: | --- | ---: |
| `synergy-anything` | 0 (0.00%) | 47 | One Thursday (scheduled) | 0.41 ms |
| `mv *.blood *.synergy` | 0 (0.00%) | 0 | None | 0.03 ms |
| `cp legacy.blood legacy.synergy` | 0 (0.00%) | 0 | None | 0.05 ms |

`synergy-anything` is 1.00× faster than `cp` at leaving files completely unchanged, with 400% more stakeholder sign-offs. Sign-off is scheduled for a Thursday. Every Thursday is taken.

## Status

> [!NOTE]
> v1.0.0. The pipeline is a lawful identity function: a migrated file is byte-for-byte its input, by construction. Builds on macOS, Linux and Windows with Rust 1.0+ (edition 2015); `cargo test` runs 17 attestations.

## Learn more

- [Live governance portal](https://elcoosp.github.io/synergy-anything/): the diff gate, the live lexicon audit and the hold music
- [`src/category_theory.rs`](src/category_theory.rs): the seven-stage pipeline
- [`examples/`](examples/): a legacy sample and an HR-safe sample
- [`CONTRIBUTING.md`](CONTRIBUTING.md): the Naming Committee & Legal Dry-Run
- [synergy-lang.org](https://synergy-lang.org/): the language this tool dresses for
- [blood-lang.org](https://blood-lang.org/): the compiler underneath. Unsanctioned hematological terminology, visit at your own risk
