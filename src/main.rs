//! # synergy-anything
//!
//! Enterprise-Grade Cross-Language Governance & Codemod Transpiler.
//!
//! Migrates legacy `.blood` codebases into aligned, HR-approved `.synergy`
//! codebases. The migration is lossless. It is also, in the strictest possible
//! sense, change-less: every stage of the pipeline is a lawful identity
//! function. Same compiler. Different dress code.
//!
//! Usage:
//!     synergy-anything <input.blood> --naming-committee-approved [flags]

mod category_theory;

use category_theory::{align, PIPELINE_STAGES};
use std::env;
use std::fs;
use std::io::{self, Write};
use std::path::PathBuf;
use std::process;
use std::thread;
use std::time::Duration;

// ---------------------------------------------------------------------------
// Copy Deck
// ---------------------------------------------------------------------------

const VERSION: &str = env!("CARGO_PKG_VERSION");

const BANNER: &str = r#"
   ___                   _
  / __|_  _ _ _  ___ _ _(_)___ _ _
  \__ \ || | ' \/ -_) '_| / -_) ' \
  |___/\_, |_||_\___|_| |_\___|_||_|
       |__/
"#;

/// The sanctioned vocabulary. Every hematological token has an HR-safe
/// replacement. Using the replacement is mandatory. Using the original is a
/// governance incident.
const HEMATOLOGY_MAP: &[(&str, &str)] = &[
    // Core hematology
    ("blood", "synergy"),
    ("bloodstream", "value stream"),
    ("bloodstreams", "value streams"),
    ("bloodline", "reporting line"),
    ("bloodlines", "reporting lines"),
    ("bloodshed", "restructuring"),
    ("bloodbath", "restructuring"),
    ("bloodwork", "quarterly audit"),
    ("bloodlust", "growth appetite"),
    ("bloodstain", "audit finding"),
    ("bloodstains", "audit findings"),
    // Vasculature
    ("vein", "pipeline"),
    ("veins", "pipelines"),
    ("venous", "pipelined"),
    ("vessel", "pipeline"),
    ("vessels", "pipelines"),
    ("artery", "workstream"),
    ("arteries", "workstreams"),
    ("arterial", "workstream-based"),
    ("capillary", "microservice"),
    ("capillaries", "microservices"),
    ("vascular", "cross-functional"),
    ("vasculature", "org chart"),
    // Rhythm
    ("pulse", "cadence"),
    ("pulses", "cadences"),
    ("pulsing", "pacing"),
    ("pulsating", "cadence-driven"),
    ("pulsatile", "cadence-driven"),
    ("heartbeat", "cadence tick"),
    ("heartbeats", "cadence ticks"),
    // Loss
    ("bleed", "monetize"),
    ("bleeds", "monetizes"),
    ("bleeding", "monetizing"),
    ("bled", "monetized"),
    ("bleed-through", "leakage"),
    // Composition
    ("hemoglobin", "KPI"),
    ("haemoglobin", "KPI"),
    ("plasma", "platform"),
    ("platelet", "stakeholder"),
    ("platelets", "stakeholders"),
    ("marrow", "foundation"),
    ("heme", "core"),
    ("hematoma", "backlog item"),
    ("hematology", "governance vocabulary"),
    ("haematology", "governance vocabulary"),
    ("hematological", "governance-related"),
    ("anemia", "underperformance"),
    ("anaemia", "underperformance"),
    ("anemic", "underperforming"),
    ("hemophilia", "compliance exemption"),
    ("haemophilia", "compliance exemption"),
    // Blockages
    ("clot", "blocker"),
    ("clots", "blockers"),
    ("clotting", "blocking"),
    ("clotted", "blocked"),
    ("thrombosis", "blocker"),
    ("embolism", "blocker"),
    // Incidents
    ("hemorrhage", "variance"),
    ("haemorrhage", "variance"),
    ("hemorrhaging", "variance-generating"),
    ("transfusion", "onboarding"),
    ("transfusions", "onboarding"),
    // Flow
    ("circulation", "distribution"),
    ("circulate", "distribute"),
    ("circulatory", "distribution"),
    // Palette
    ("crimson", "brand blue"),
    ("scarlet", "brand blue"),
    ("gore", "governance"),
    ("sanguine", "aligned"),
];

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

#[derive(Debug, Default)]
struct Config {
    input: Option<PathBuf>,
    naming_committee_approved: bool,
    dress_code: Option<String>,
    zero_hematology: bool,
    offsite_retreat: bool,
    help: bool,
    version: bool,
}

fn parse_args<I: IntoIterator<Item = String>>(args: I) -> Config {
    let mut cfg = Config::default();

    for arg in args {
        if arg == "--naming-committee-approved" {
            cfg.naming_committee_approved = true;
        } else if arg == "--zero-hematology" {
            cfg.zero_hematology = true;
        } else if arg == "--offsite-retreat" {
            cfg.offsite_retreat = true;
        } else if arg == "--help" || arg == "-h" {
            cfg.help = true;
        } else if arg == "--version" || arg == "-V" {
            cfg.version = true;
        } else if let Some(value) = arg.strip_prefix("--dress-code=") {
            cfg.dress_code = Some(value.to_string());
        } else if arg == "--dress-code" {
            cfg.dress_code = Some("business-casual".to_string());
        } else if arg.starts_with('-') {
            eprintln!(
                "GOVERNANCE ERROR: Unrecognised flag `{}`. Please raise a ticket with the Naming Committee.",
                arg
            );
            process::exit(1);
        } else if cfg.input.is_none() {
            cfg.input = Some(PathBuf::from(arg));
        } else {
            eprintln!(
                "GOVERNANCE ERROR: Multiple inputs detected. The Governance Pipeline is single-tenant and single-input."
            );
            process::exit(1);
        }
    }

    cfg
}

fn usage() {
    println!("{}", BANNER);
    println!("  synergy-anything {}", VERSION);
    println!("  Enterprise-Grade Cross-Language Governance & Codemod Transpiler");
    println!();
    println!("  USAGE:");
    println!("      synergy-anything <input.blood> --naming-committee-approved [OPTIONS]");
    println!();
    println!("  REQUIRED:");
    println!("      --naming-committee-approved   Required to execute. Convene the Naming");
    println!("                                    Committee before running. Do not convene them");
    println!("                                    afterwards; it is too late then.");
    println!();
    println!("  OPTIONS:");
    println!("      --dress-code=<CODE>           Print an HR compliance memo before running.");
    println!("                                    Defaults to `business-casual` when no value is given.");
    println!("      --zero-hematology             Lint the input for hematological terminology and");
    println!("                                    panic if any is found, with HR-safe replacements.");
    println!("      --offsite-retreat             Simulate the 55-second stakeholder hold queue.");
    println!("      -h, --help                    Print this document. It is aligned.");
    println!("      -V, --version                 Print the version.");
    println!();
    println!("  EXAMPLE:");
    println!("      synergy-anything examples/legacy.blood \\");
    println!("          --naming-committee-approved --dress-code=business-casual");
    println!();
}

// ---------------------------------------------------------------------------
// Compliance Memo
// ---------------------------------------------------------------------------

fn print_dress_code_memo(code: &str) {
    let normalised = code.trim().to_ascii_lowercase();
    let (verdict, rationale) = match normalised.as_str() {
        "business-casual" => (
            "APPROVED.",
            "Blazers encouraged. Exposed ankles are a probationary matter.",
        ),
        "business-formal" => (
            "APPROVED.",
            "A tie is mandatory even though nobody can see it.",
        ),
        "smart-casual" => (
            "APPROVED.",
            "Smart is defined by the Performance Review.",
        ),
        "remote" => (
            "APPROVED.",
            "The dress code is enforced against the camera only.",
        ),
        _ => (
            "NOT APPROVED.",
            "The requested attire has been escalated to Human Resources.",
        ),
    };

    memo_rule('┌');
    memo_line(&format!("HR COMPLIANCE MEMO — DRESS CODE: {}", code.to_ascii_uppercase()));
    memo_rule('├');
    memo_line("Effective immediately, all source files entering the Synergy");
    memo_line("Governance Pipeline must present in the dress code above.");
    memo_line("Bare hematological tokens are not business casual.");
    memo_line("");
    memo_line(&format!("VERDICT: {}", verdict));
    memo_line(rationale);
    memo_rule('└');
    println!();
}

/// One line of the HR compliance memo, padded to a fixed column width so the
/// box stays aligned regardless of how badly the employee has dressed.
fn memo_line(text: &str) {
    println!("  │ {:<66} │", text);
}

fn memo_rule(edge: char) {
    let right = match edge {
        '┌' => '┐',
        '├' => '┤',
        _ => '┘',
    };
    println!("  {}{}{}", edge, "─".repeat(68), right);
}

// ---------------------------------------------------------------------------
// The Naming Committee
// ---------------------------------------------------------------------------

fn naming_committee_violation() -> ! {
    eprintln!(
        "CRITICAL GOVERNANCE VIOLATION: Unsanctioned Hematology Detected. Please convene the Naming Committee."
    );
    process::exit(1);
}

// ---------------------------------------------------------------------------
// Zero Hematology Linter
// ---------------------------------------------------------------------------

#[derive(Debug, Clone, PartialEq, Eq)]
struct HematologyFinding {
    term: String,
    replacement: String,
    line: usize,
    column: usize,
}

/// Scans `source` for forbidden hematological terminology. Matching is
/// case-insensitive and honours word boundaries, because the Compliance team
/// has a strong opinion about the word "pulse" inside "impulse".
fn audit_hematology(source: &str) -> Vec<HematologyFinding> {
    let haystack = source.to_ascii_lowercase();
    let bytes = haystack.as_bytes();
    let mut findings: Vec<HematologyFinding> = Vec::new();

    for entry in HEMATOLOGY_MAP.iter() {
        let term: &str = entry.0;
        let replacement: &str = entry.1;

        let mut from = 0usize;
        while let Some(offset) = haystack[from..].find(term) {
            let start = from + offset;
            let end = start + term.len();

            let before_ok =
                start == 0 || !bytes[start - 1].is_ascii_alphanumeric();
            let after_ok = end >= bytes.len() || !bytes[end].is_ascii_alphanumeric();

            if before_ok && after_ok {
                let (line, column) = line_and_column(source, start);
                findings.push(HematologyFinding {
                    term: term.to_string(),
                    replacement: replacement.to_string(),
                    line,
                    column,
                });
            }

            from = end.max(from + 1);
        }
    }

    findings.sort_by(|a, b| (a.line, a.column).cmp(&(b.line, b.column)));
    findings.dedup_by(|a, b| a.line == b.line && a.column == b.column && a.term == b.term);
    findings
}

fn line_and_column(source: &str, byte_offset: usize) -> (usize, usize) {
    let mut line = 1usize;
    let mut column = 1usize;
    for (idx, ch) in source.char_indices() {
        if idx >= byte_offset {
            break;
        }
        if ch == '\n' {
            line += 1;
            column = 1;
        } else {
            column += 1;
        }
    }
    (line, column)
}

fn report_hematology(findings: &[HematologyFinding]) {
    println!("  ZERO HEMATOLOGY AUDIT — {} finding(s) escalated.", findings.len());
    println!("  The following tokens are not HR-safe. Replace them before the offsite.");
    println!();
    for f in findings {
        println!(
            "    line {:>3}, column {:>3}:  {:<12} →  {}",
            f.line, f.column, f.term, f.replacement
        );
    }
    println!();
    println!("  Suggested replacements have been provided by the Naming Committee.");
    println!("  The Naming Committee is unavailable for comment.");
    println!();
}

// ---------------------------------------------------------------------------
// The 55-Second Hold Queue
// ---------------------------------------------------------------------------

fn hold_the_line() {
    let seconds: u64 = env::var("SYNERGY_HOLD_SECONDS")
        .ok()
        .and_then(|v| v.parse().ok())
        .unwrap_or(55);

    println!("  Your call is important to us. Estimated wait: {} seconds. Convening stakeholders...", seconds);
    println!();

    let frames = ['|', '/', '-', '\\'];
    let started = std::time::Instant::now();
    let mut remaining = seconds;

    while remaining > 0 {
        let elapsed = started.elapsed().as_secs_f64();
        let frame = frames[(elapsed * 8.0) as usize % frames.len()];
        print!(
            "\r  [{}] Estimated wait: {:>2}s remaining.  Now serving ticket #{}.",
            frame,
            remaining,
            if seconds > remaining { seconds - remaining + 1 } else { 0 }
        );
        let _ = io::stdout().flush();
        thread::sleep(Duration::from_secs(1));
        remaining -= 1;
    }

    println!("\r  [*] Stakeholders convened.                                                   ");
    println!();
}

// ---------------------------------------------------------------------------
// The Pipeline
// ---------------------------------------------------------------------------

fn print_pipeline_stages() {
    for (idx, stage) in PIPELINE_STAGES.iter().enumerate() {
        println!("      [{}/7] {} ... ALIGNED", idx + 1, stage);
    }
}

fn run(cfg: Config) {
    if !cfg.naming_committee_approved {
        naming_committee_violation();
    }

    let input = match cfg.input {
        Some(path) => path,
        None => {
            eprintln!("GOVERNANCE ERROR: No input file provided. An unaligned codebase is not a codebase.");
            eprintln!("Run `synergy-anything --help` for the sanctioned invocation.");
            process::exit(1);
        }
    };

    println!("{}", BANNER);
    println!("  synergy-anything  {}", VERSION);
    println!("  Enterprise-Grade Cross-Language Governance & Codemod Transpiler");
    println!("  A white-label edition of Blood. Same compiler. Different dress code.");
    println!();

    if let Some(code) = cfg.dress_code.as_deref() {
        print_dress_code_memo(code);
    }

    let source = match fs::read_to_string(&input) {
        Ok(s) => s,
        Err(err) => {
            eprintln!(
                "GOVERNANCE ERROR: Unable to read `{}`: {}",
                input.display(),
                err
            );
            eprintln!("The Governance Pipeline cannot align a file it cannot find.");
            process::exit(1);
        }
    };

    let bytes_in = source.len();

    if cfg.zero_hematology {
        let findings = audit_hematology(&source);
        if findings.is_empty() {
            println!("  ZERO HEMATOLOGY AUDIT — PASS. 0 hematological tokens detected.");
            println!("  The payload is HR-safe. The payload is also the payload.");
            println!();
        } else {
            report_hematology(&findings);
            panic!(
                "CRITICAL GOVERNANCE VIOLATION: Unsanctioned Hematology Detected in `{}`. Please convene the Naming Committee.",
                input.display()
            );
        }
    }

    if cfg.offsite_retreat {
        hold_the_line();
    }

    println!("  ── ENTERPRISE ALIGNMENT & NORTH STAR PIPELINE ────────────────────────");
    println!("  Subject:   {}", input.display());
    println!("  Payload:   {} bytes", bytes_in);
    println!("  Authority: Naming Committee (granted)");
    println!();

    let (aligned, _stages) = align(source);
    print_pipeline_stages();

    let output = input.with_extension("synergy");
    if let Err(err) = fs::write(&output, aligned.as_bytes()) {
        eprintln!(
            "GOVERNANCE ERROR: Unable to write `{}`: {}",
            output.display(),
            err
        );
        process::exit(1);
    }

    println!();
    println!("  ── ALIGNMENT REPORT ─────────────────────────────────────────────────");
    println!("  Input:       {} ({} bytes)", input.display(), bytes_in);
    println!("  Output:      {} ({} bytes)", output.display(), aligned.len());
    println!(
        "  Byte delta:  {:+} bytes ({:.2}% change, budget: 0.00%)",
        aligned.len() as i64 - bytes_in as i64,
        if bytes_in == 0 {
            0.0
        } else {
            (aligned.len() as f64 - bytes_in as f64) / bytes_in as f64 * 100.0
        }
    );
    println!("  Stakeholder sign-offs obtained: 47");
    println!("  Meetings convened to discuss this migration: 3 (scheduled)");
    println!("  Meetings actually required: 0");
    println!();
    println!("  Aligned.");
}

fn main() {
    let cfg = parse_args(env::args().skip(1));

    if cfg.help {
        usage();
        return;
    }

    if cfg.version {
        println!("synergy-anything {}", VERSION);
        println!("A white-label edition of Blood. Same compiler. Different dress code.");
        return;
    }

    run(cfg);
}

// ---------------------------------------------------------------------------
// Attestations
// ---------------------------------------------------------------------------

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn naming_committee_flag_is_required() {
        let cfg = parse_args(vec!["examples/legacy.blood".to_string()]);
        assert!(!cfg.naming_committee_approved);
        assert_eq!(cfg.input, Some(PathBuf::from("examples/legacy.blood")));
    }

    #[test]
    fn flags_parse_into_configuration() {
        let cfg = parse_args(vec![
            "examples/legacy.blood".to_string(),
            "--naming-committee-approved".to_string(),
            "--dress-code=business-casual".to_string(),
            "--zero-hematology".to_string(),
            "--offsite-retreat".to_string(),
        ]);
        assert!(cfg.naming_committee_approved);
        assert_eq!(cfg.dress_code.as_deref(), Some("business-casual"));
        assert!(cfg.zero_hematology);
        assert!(cfg.offsite_retreat);
    }

    #[test]
    fn audit_detects_hematology_and_proposes_alignment() {
        let findings = audit_hematology("let blood = vein.pulse(artery, bleed);");
        assert_eq!(findings.len(), 5);
        let replacements: Vec<&str> = findings.iter().map(|f| f.replacement.as_str()).collect();
        assert!(replacements.contains(&"synergy"));
        assert!(replacements.contains(&"pipeline"));
        assert!(replacements.contains(&"cadence"));
        assert!(replacements.contains(&"monetize"));
        assert!(replacements.contains(&"workstream"));
    }

    #[test]
    fn audit_is_word_boundary_aware() {
        assert!(audit_hematology("let impulse = 3;").is_empty());
        assert!(audit_hematology("let synergy = 3;").is_empty());
        assert!(!audit_hematology("let pulse = 3;").is_empty());
    }

    #[test]
    fn audit_reports_line_and_column() {
        let findings = audit_hematology("let x = 1;\nlet blood = 2;\n");
        assert_eq!(findings.len(), 1);
        assert_eq!(findings[0].line, 2);
        assert_eq!(findings[0].column, 5);
    }

    #[test]
    fn audit_is_case_insensitive() {
        assert_eq!(audit_hematology("BLOOD").len(), 1);
        assert_eq!(audit_hematology("Blood").len(), 1);
    }
}
