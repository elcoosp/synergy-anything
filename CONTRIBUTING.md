# Contributing to synergy-anything

Thank you for your interest in aligning. Before you open a pull request, please
read this document in full. The Naming Committee has read it. Twice.

---

## 1. The Naming Committee & Legal Dry-Run

**Every pull request must pass the Naming Committee & Legal Dry-Run.** There are
no exceptions. Exceptions require a waiver, and waivers are issued by the
Naming Committee, which does not issue waivers.

The Dry-Run consists of the following steps:

1. **Nomenclature Review.** Every new identifier, file, directory, flag, and
   symbol must be reviewed for alignment. Preferred prefixes include `synergy`,
   `align`, `governance`, `stakeholder`, `pipeline`, `cadence`, `workstream`,
   `north-star`, `vertical`, and `ring-fence`.
2. **Terminology Screening.** Run the linter before submitting:

   ```bash
   cargo run -- <your-file>.blood --naming-committee-approved --zero-hematology
   ```

   A pull request containing any flagged terminology is not rejected. It is
   escalated. Escalations are resolved in the order they were escalated, which
   is not the order they were submitted.
3. **Legal Dry-Run.** Legal will read your diff. Legal will not comment on your
   diff. Legal will comment on your naming.
4. **Stakeholder Convening.** Convene your stakeholders. Record the quorum in
   the pull request description. The quorum is not read by the pipeline. The
   quorum is read by the Naming Committee.
5. **Attestation.** Confirm, in the pull request template, that
   `join . fmap pure ≡ id` still holds on your branch. It does. Confirm anyway.

---

## 2. Terminology Policy

The Naming Committee lexicon — **68 terms**, ratified in full — is **banned** in
code, comments, documentation, commit messages, branch names, pull request
titles, and pull request descriptions:

| Banned | Mandated replacement |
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

The complete list is the `HEMATOLOGY_MAP` table in [`src/main.rs`](src/main.rs),
and every entry is rendered in the portal's Naming Committee lexicon panel.

Matching is case-insensitive and word-boundary aware. `impulse` is permitted.
`pulse` is not.

The banned list is enforced by `--zero-hematology`. Enforcement is not optional.
Enforcement has been described internally as "the only thing that works here".

> Note: the repository name, the `.blood` file extension, and the historical
> name of the codebase are **not** exempt. The file extension is legacy. The
> legacy is the migration. The migration is the product.

---

## 3. Development Workflow

```bash
# 1. Fork, then clone.
git clone https://github.com/<you>/synergy-anything
cd synergy-anything

# 2. Create an aligned branch. Branch names must be HR-safe.
git checkout -b synergy/add-my-stakeholder-alignment

# 3. Make your change.

# 4. Verify. The whole suite. Every time.
cargo test
cargo run -- examples/legacy.blood --naming-committee-approved --dress-code=business-casual

# 5. Confirm the output is byte-identical to the input.
diff examples/legacy.blood examples/legacy.synergy && echo "ALIGNED"
```

---

## 4. Coding Standards

- **Zero dependencies.** Every dependency is an additional stakeholder.
- **No `unsafe`.** Safety is a core value. Compliance is a core value. The two
  have been reconciled in a document.
- **Every abstraction is load-bearing.** The indirection is the product. Do not
  flatten the indirection. Do not ask why the indirection is there. The
  indirection has been reviewed.
- **Add an attestation.** Any new stage in the Enterprise Alignment & North Star
  Pipeline must ship with a `cargo test` case proving it is lawfully equivalent
  to the identity function.
- **No new flags without a Naming Committee ticket.** Flags are public
  interfaces. Public interfaces are public. Public is a stakeholder.

---

## 5. Commit Messages

Commit messages follow the Conventional Commits specification, amended by the
Naming Committee:

```text
align(pipeline): ring-fence <scope>

<What changed. Why it changed. Which vertical it ladders up to.>

Stakeholders: 47
Sign-offs: 47
Meetings: 1 (scheduled, 45m)
```

Commit messages must not contain banned terminology. `git commit --amend` is
permitted. History rewriting is a governance activity.

---

## 6. Pull Request Template

```markdown
## Summary
<!-- One paragraph. Written for the Naming Committee. -->

## Alignment Checklist
- [ ] `cargo test` passes
- [ ] `--zero-hematology` reports 0 findings
- [ ] No banned terminology in code, comments, commits, or branches
- [ ] `join . fmap pure ≡ id` still holds (it does)
- [ ] Stakeholders convened (quorum: __)
- [ ] Naming Committee & Legal Dry-Run completed
- [ ] The meeting to discuss this requires 45 minutes

## Risk
<!-- None. This is the guarantee. -->
```

---

## 7. Code of Conduct

See `CODE_OF_CONDUCT.md`. It is aspirational.

---

## 8. Questions

Questions may be directed to the Naming Committee.

The Naming Committee is currently on hold.

Estimated wait: 55 seconds.
