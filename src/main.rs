//! # synergy-anything
//!
//! Enterprise-Grade Cross-Language Governance & Codemod Transpiler.
//!
//! Migrates legacy `.blood` codebases into aligned, HR-approved `.synergy`
//! codebases. The migration is lossless. It is also, in the strictest possible
//! sense, change-less: every stage of the pipeline is a lawful identity
//! function. Same bytes. New letterhead.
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
// The Naming Committee
// ---------------------------------------------------------------------------

fn naming_committee_violation() -> ! {
    eprintln!(
        "CRITICAL GOVERNANCE VIOLATION: Unsanctioned Hematology Detected. Please convene the Naming Committee."
    );
    process::exit(1);
}

// ---------------------------------------------------------------------------
// The Pipeline
// ---------------------------------------------------------------------------

fn print_pipeline_stages() {
    for (idx, stage) in PIPELINE_STAGES.iter().enumerate() {
        println!("      [{}/7] {} ... ALIGNED", idx + 1, stage);
    }
}

