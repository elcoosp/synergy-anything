/* =========================================================================
   Synergy Anything · Codemod Division · client runtime
   Zero dependencies. One (1) identity morphism.
   ========================================================================= */

(function () {
  "use strict";

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  /* -----------------------------------------------------------------------
     1. Copy buttons + Delegate / Terminal tabs
     ----------------------------------------------------------------------- */

  const cmdAgent = $("#cmdAgent");
  const cmdTerminal = $("#cmdTerminal");
  const tabAgent = $("#tabAgent");
  const tabTerminal = $("#tabTerminal");

  function selectTab(which) {
    const agent = which === "agent";
    tabAgent.setAttribute("aria-selected", String(agent));
    tabTerminal.setAttribute("aria-selected", String(!agent));
    cmdAgent.hidden = !agent;
    cmdTerminal.hidden = agent;
  }

  tabAgent.addEventListener("click", () => selectTab("agent"));
  tabTerminal.addEventListener("click", () => selectTab("terminal"));

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (err) {
      /* fall through to the legacy path */
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (err) {
      ok = false;
    }
    ta.remove();
    return ok;
  }

  $$(".command").forEach((cmd) => {
    cmd.addEventListener("click", async () => {
      const ok = await copyText(cmd.dataset.copy || "");
      const label = $(".copy", cmd);
      cmd.dataset.copied = ok ? "true" : "false";
      if (label) label.textContent = ok ? "Copied" : "Copy failed";
      setTimeout(() => {
        delete cmd.dataset.copied;
        if (label) label.textContent = "Copy";
      }, 1600);
    });
  });

  /* -----------------------------------------------------------------------
     1b. The star button
     ----------------------------------------------------------------------- */

  const starCount = $("#starCount");

  if (starCount) {
    fetch("https://api.github.com/repos/elcoosp/synergy-anything")
      .then((res) => (res.ok ? res.json() : null))
      .then((repo) => {
        if (repo && typeof repo.stargazers_count === "number") {
          starCount.textContent = repo.stargazers_count.toLocaleString("en-US");
        }
      })
      .catch(() => {
        /* the star button still works without the count */
      });
  }

  /* -----------------------------------------------------------------------
     2. Declined languages
     ----------------------------------------------------------------------- */

  const pillNote = $("#pillNote");

  $$(".pill.off, .pill.pending").forEach((pill) => {
    const show = () => {
      if (!pillNote) return;
      pillNote.textContent = pill.dataset.declined || "";
      pillNote.className =
        "pill-note " + (pill.classList.contains("pending") ? "is-pending" : "is-declined");
    };
    pill.addEventListener("mouseenter", show);
    pill.addEventListener("click", show);
    pill.addEventListener("focus", show);
  });

  const langs = $(".langs");
  if (langs) {
    langs.addEventListener("mouseleave", () => {
      if (pillNote) {
        pillNote.textContent = "";
        pillNote.className = "pill-note";
      }
    });
  }

  /* -----------------------------------------------------------------------
     3. Widget 1: the Zero Hematology Audit, live in the browser
     ----------------------------------------------------------------------- */

  // The same table as src/main.rs (HEMATOLOGY_MAP). Longest terms first so that
  // "bloodstream" is a single finding rather than "blood" plus a tail.
  const HEMATOLOGY_MAP = [
    ["blood", "synergy"],
    ["bloodstream", "value stream"],
    ["bloodstreams", "value streams"],
    ["bloodline", "reporting line"],
    ["bloodlines", "reporting lines"],
    ["bloodshed", "restructuring"],
    ["bloodbath", "restructuring"],
    ["bloodwork", "quarterly audit"],
    ["bloodlust", "growth appetite"],
    ["bloodstain", "audit finding"],
    ["bloodstains", "audit findings"],
    ["vein", "pipeline"],
    ["veins", "pipelines"],
    ["venous", "pipelined"],
    ["vessel", "pipeline"],
    ["vessels", "pipelines"],
    ["artery", "workstream"],
    ["arteries", "workstreams"],
    ["arterial", "workstream-based"],
    ["capillary", "microservice"],
    ["capillaries", "microservices"],
    ["vascular", "cross-functional"],
    ["vasculature", "org chart"],
    ["pulse", "cadence"],
    ["pulses", "cadences"],
    ["pulsing", "pacing"],
    ["pulsating", "cadence-driven"],
    ["pulsatile", "cadence-driven"],
    ["heartbeat", "cadence tick"],
    ["heartbeats", "cadence ticks"],
    ["bleed", "monetize"],
    ["bleeds", "monetizes"],
    ["bleeding", "monetizing"],
    ["bled", "monetized"],
    ["bleed-through", "leakage"],
    ["hemoglobin", "KPI"],
    ["haemoglobin", "KPI"],
    ["plasma", "platform"],
    ["platelet", "stakeholder"],
    ["platelets", "stakeholders"],
    ["marrow", "foundation"],
    ["heme", "core"],
    ["hematoma", "backlog item"],
    ["hematology", "governance vocabulary"],
    ["haematology", "governance vocabulary"],
    ["hematological", "governance-related"],
    ["anemia", "underperformance"],
    ["anaemia", "underperformance"],
    ["anemic", "underperforming"],
    ["hemophilia", "compliance exemption"],
    ["haemophilia", "compliance exemption"],
    ["clot", "blocker"],
    ["clots", "blockers"],
    ["clotting", "blocking"],
    ["clotted", "blocked"],
    ["thrombosis", "blocker"],
    ["embolism", "blocker"],
    ["hemorrhage", "variance"],
    ["haemorrhage", "variance"],
    ["hemorrhaging", "variance-generating"],
    ["transfusion", "onboarding"],
    ["transfusions", "onboarding"],
    ["circulation", "distribution"],
    ["circulate", "distribute"],
    ["circulatory", "distribution"],
    ["crimson", "brand blue"],
    ["scarlet", "brand blue"],
    ["gore", "governance"],
    ["sanguine", "aligned"],
  ];

  // The whole lexicon, rendered once, so the counter and the list cannot drift
  // from the audit table.
  const bannedCount = $("#bannedCount");
  if (bannedCount) bannedCount.textContent = String(HEMATOLOGY_MAP.length);

  const lexCount = $("#lexCount");
  if (lexCount) lexCount.textContent = String(HEMATOLOGY_MAP.length) + " terms";

  const lexiconList = $("#lexiconList");
  if (lexiconList) {
    lexiconList.innerHTML = HEMATOLOGY_MAP.slice()
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(
        (pair) =>
          '<li><code class="lex-term">' +
          escapeHtml(pair[0]) +
          '</code><span class="lex-arrow">\u2192</span><code class="lex-fix">' +
          escapeHtml(pair[1]) +
          "</code></li>"
      )
      .join("");
  }

  const SAMPLE_CASES = {
    cadence: "let cadence = 60;",
    pulse: "let pulse = 60;",
    bleed: "// bleed edge cache",
  };

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function lineAndColumn(text, offset) {
    let line = 1;
    let column = 1;
    for (let i = 0; i < offset; i++) {
      if (text[i] === "\n") {
        line += 1;
        column = 1;
      } else {
        column += 1;
      }
    }
    return { line, column };
  }

  // Case-insensitive, word-boundary aware. Mirrors audit_hematology in Rust.
  function auditHematology(text) {
    const lower = text.toLowerCase();
    const isWord = (ch) => ch !== undefined && /[a-z0-9]/.test(ch);
    const findings = [];
    const seen = new Set();

    for (const [term, replacement] of HEMATOLOGY_MAP) {
      let from = 0;
      for (;;) {
        const idx = lower.indexOf(term, from);
        if (idx === -1) break;
        const end = idx + term.length;
        if (!isWord(lower[idx - 1]) && !isWord(lower[end])) {
          const { line, column } = lineAndColumn(text, idx);
          const key = line + ":" + column + ":" + term;
          if (!seen.has(key)) {
            seen.add(key);
            findings.push({ term, replacement, line, column });
          }
        }
        from = end;
      }
    }

    findings.sort((a, b) => a.line - b.line || a.column - b.column);
    return findings;
  }

  const gateInput = $("#gateInput");
  const gateResult = $("#gateResult");
  const gateText = $("#gateText");
  const gateFlag = gateResult ? $(".flag", gateResult) : null;
  const gateMeta = $("#gateMeta");
  const gateFindings = $("#gateFindings");
  const gateChips = $$(".chip[data-case]");

  // The audit is instant. The stakeholder sign-off is not. Every verdict is held
  // for the 55-second Naming Committee queue, compressed tenfold for the web.
  const WAIT_SECONDS = 55;
  const TIME_COMPRESSION = 10;
  let gateIntervals = [];

  function clearGateTimers() {
    gateIntervals.forEach((id) => clearInterval(id));
    gateIntervals = [];
  }

  function paintFindings(findings, provisional) {
    if (!gateFindings) return;
    gateFindings.classList.toggle("is-provisional", Boolean(provisional));
    gateFindings.innerHTML = findings
      .map(
        (f) =>
          '<li><span class="f-loc">line ' +
          f.line +
          ", column " +
          f.column +
          '</span><span class="f-term">' +
          escapeHtml(f.term) +
          '</span><span class="f-arrow">\u2192</span><span class="f-fix">' +
          escapeHtml(f.replacement) +
          "</span></li>"
      )
      .join("");
  }

  function completeGate(source, findings) {
    clearGateTimers();

    if (findings.length === 0) {
      gateResult.dataset.state = "pass";
      gateFlag.textContent = "\u2713";
      gateText.innerHTML =
        '<span class="verdict">gate: pass</span> \u00b7 0 hematological tokens \u00b7 ' +
        source.length +
        " bytes unchanged \u00b7 signed off by the Naming Committee";
      gateMeta.textContent = "0 findings \u00b7 signed off";
    } else {
      gateResult.dataset.state = "block";
      gateFlag.textContent = "!";
      gateText.innerHTML =
        '<span class="verdict">gate: blocked</span> \u00b7 ' +
        findings.length +
        " unsanctioned token" +
        (findings.length === 1 ? "" : "s") +
        " detected \u00b7 convene the Naming Committee";
      gateMeta.textContent =
        findings.length + " finding" + (findings.length === 1 ? "" : "s") + " \u00b7 blocked";
    }

    paintFindings(findings, false);
  }

  function renderGate() {
    if (!gateInput || !gateResult) return;

    clearGateTimers();

    const source = gateInput.value;
    const findings = auditHematology(source);

    gateChips.forEach((chip) => {
      chip.setAttribute("aria-selected", String(SAMPLE_CASES[chip.dataset.case] === source));
    });

    // The gate does not answer. The gate queues.
    gateResult.dataset.state = "pending";
    gateFlag.textContent = "\u2026";
    gateText.innerHTML =
      '<span class="verdict">gate: pending</span> \u00b7 audit complete \u00b7 verdict sealed until stakeholder sign-off';
    paintFindings(findings, true);

    let remaining = WAIT_SECONDS;
    const tick = () => {
      if (remaining <= 0) {
        completeGate(source, findings);
        return;
      }
      gateMeta.textContent =
        "queued \u00b7 " +
        remaining +
        "s remaining \u00b7 " +
        TIME_COMPRESSION +
        "\u00d7 time compression";
      remaining -= 1;
    };

    tick();
    gateIntervals.push(setInterval(tick, 1000 / TIME_COMPRESSION));
  }

  if (gateInput) {
    gateInput.addEventListener("input", renderGate);
    renderGate();
  }

  gateChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      gateInput.value = SAMPLE_CASES[chip.dataset.case] || "";
      renderGate();
      gateInput.focus();
    });
  });

  /* -----------------------------------------------------------------------
     4. Widget 2: live `synergy-anything diff` playground
     ----------------------------------------------------------------------- */

  const SAMPLE = `blood module ledger

fn circulate(artery: ledger, pulse: u32) -> ledger {
    let mut vein = artery.open(transport::primary);
    for beat in 0..pulse {
        let entry = vein.bleed();
        cadence::heartbeat(entry, beat);
    }
    vein.seal()
}
`;

  const diffInput = $("#diffInput");
  const diffOutput = $("#diffOutput");
  const inBytes = $("#inBytes");
  const outBytes = $("#outBytes");
  const runDiff = $("#runDiff");
  const resetDiff = $("#resetDiff");
  const diffSteps = $$("#diffSteps li");
  const diffDelta = $("#diffDelta");

  const PLACEHOLDER = "// Run synergy-anything diff to align this payload.";

  function updateInBytes() {
    if (!diffInput || !inBytes) return;
    inBytes.textContent = diffInput.value.length + " bytes";
  }

  function resetSteps() {
    diffSteps.forEach((li) => {
      li.classList.remove("is-active");
      li.classList.remove("is-done");
    });
  }

  async function runTheDiff() {
    if (!diffInput || !diffOutput) return;

    const source = diffInput.value;

    runDiff.disabled = true;
    runDiff.textContent = "Aligning\u2026";
    resetSteps();
    diffOutput.textContent = "// Pipeline running. Please do not close this tab.";
    if (outBytes) outBytes.textContent = "aligning\u2026";

    for (let i = 0; i < diffSteps.length; i++) {
      const step = diffSteps[i];
      step.classList.add("is-active");
      await sleep(340 + i * 90);
      step.classList.remove("is-active");
      step.classList.add("is-done");
    }

    // The measured payload is the measured payload.
    diffOutput.textContent = source;
    if (outBytes) outBytes.textContent = source.length + " bytes";
    diffOutput.scrollTop = 0;
    diffOutput.scrollLeft = 0;

    if (diffDelta) {
      diffDelta.innerHTML =
        '<span>delta: <strong>0.00%</strong></span>' +
        '<span class="ok">100% aligned</span>' +
        "<span>compose(join, fmap(pure))(ast) \u2261 ast</span>";
    }

    runDiff.disabled = false;
    runDiff.textContent = "Run synergy-anything diff";
  }

  if (diffInput) diffInput.addEventListener("input", updateInBytes);
  if (runDiff) runDiff.addEventListener("click", runTheDiff);
  if (resetDiff) {
    resetDiff.addEventListener("click", () => {
      diffInput.value = SAMPLE;
      diffOutput.textContent = PLACEHOLDER;
      if (outBytes) outBytes.textContent = "awaiting governance";
      resetSteps();
      updateInBytes();
    });
  }
  updateInBytes();

})();
