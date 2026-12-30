/* =========================================================================
   SYNERGY — Governance Portal Client Runtime
   Zero dependencies. One (1) deep sense of unease.
   ========================================================================= */

(function () {
  "use strict";

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const rand = (min, max) => min + Math.random() * (max - min);

  /* -----------------------------------------------------------------------
     1. TOASTS
     ----------------------------------------------------------------------- */

  const toastStack = $("#toastStack");
  const MAX_TOASTS = 4;

  function toast(message, options) {
    const opts = options || {};
    const label = opts.label || "GOVERNANCE";
    const kind = opts.kind || "";
    const ttl = opts.ttl || 5200;

    const el = document.createElement("div");
    el.className = "toast" + (kind === "good" ? " good" : "");

    const labelEl = document.createElement("span");
    labelEl.className = "toast-label";
    labelEl.textContent = label;

    const bodyEl = document.createElement("span");
    bodyEl.textContent = message;

    el.appendChild(labelEl);
    el.appendChild(bodyEl);
    toastStack.appendChild(el);

    while (toastStack.children.length > MAX_TOASTS) {
      toastStack.removeChild(toastStack.firstElementChild);
    }

    const dismiss = () => {
      if (el.classList.contains("is-out")) return;
      el.classList.add("is-out");
      setTimeout(() => el.remove(), 320);
    };

    const timeout = setTimeout(dismiss, ttl);
    el.addEventListener("click", () => {
      clearTimeout(timeout);
      dismiss();
    });

    return el;
  }

  /* -----------------------------------------------------------------------
     2. DRIP ENGINE
     ----------------------------------------------------------------------- */

  const bannerDrips = $("#bannerDrips");

  function makeDrip(container, options) {
    const opts = options || {};
    const drip = document.createElement("span");
    drip.className = "drip";

    const width = rand(opts.minWidth || 2, opts.maxWidth || 8);
    drip.style.setProperty("--left", rand(0, 100).toFixed(2) + "%");
    drip.style.setProperty("--w", width.toFixed(1) + "px");
    drip.style.setProperty("--h", rand(opts.minH || 16, opts.maxH || 86).toFixed(0) + "px");
    drip.style.setProperty("--dur", rand(4.5, 11).toFixed(1) + "s");
    drip.style.setProperty("--delay", rand(0, 6).toFixed(1) + "s");

    container.appendChild(drip);
    return drip;
  }

  function seedDrips() {
    if (!bannerDrips) return;
    const count = window.innerWidth < 700 ? 16 : 30;
    for (let i = 0; i < count; i++) {
      makeDrip(bannerDrips, { minH: 14, maxH: 96 });
    }
  }

  function shedDrop() {
    if (!bannerDrips) return;
    const drop = document.createElement("span");
    drop.className = "drop";
    drop.style.setProperty("--left", rand(0, 100).toFixed(2) + "%");
    drop.style.setProperty("--drop-dur", rand(2.6, 5.2).toFixed(1) + "s");
    drop.style.setProperty("--drop-delay", "0s");
    bannerDrips.appendChild(drop);
    setTimeout(() => drop.remove(), 6000);
  }

  seedDrips();
  setInterval(shedDrop, 900);
  setInterval(() => {
    if (!bannerDrips) return;
    if (bannerDrips.querySelectorAll(".drip").length < 42) {
      makeDrip(bannerDrips, { minH: 14, maxH: 96 });
    }
  }, 4200);

  /* -----------------------------------------------------------------------
     3. HEMATOLOGY LINTER (client-side mirror of --zero-hematology)
     ----------------------------------------------------------------------- */

  const HEMATOLOGY_MAP = [
    ["blood", "synergy"],
    ["vein", "pipeline"],
    ["pulse", "cadence"],
    ["bleed", "monetize"],
    ["artery", "workstream"],
  ];

  function auditHematology(text) {
    const lower = text.toLowerCase();
    const findings = [];
    const isWordChar = (ch) => /[a-z0-9]/i.test(ch);

    for (const [term, replacement] of HEMATOLOGY_MAP) {
      let from = 0;
      for (;;) {
        const idx = lower.indexOf(term, from);
        if (idx === -1) break;
        const end = idx + term.length;
        const beforeOk = idx === 0 || !isWordChar(lower[idx - 1]);
        const afterOk = end >= lower.length || !isWordChar(lower[end]);
        if (beforeOk && afterOk) findings.push({ term, replacement });
        from = end;
      }
    }
    return findings;
  }

  /* -----------------------------------------------------------------------
     4. THE SYNERGY CODEMOD PLAYGROUND
     ----------------------------------------------------------------------- */

  const codeInput = $("#codeInput");
  const codeOutput = $("#codeOutput");
  const inputMeta = $("#inputMeta");
  const outputMeta = $("#outputMeta");
  const migrateBtn = $("#migrateBtn");
  const zeroToggle = $("#zeroHematologyToggle");
  const progressWrap = $("#progressWrap");
  const progressSteps = $("#progressSteps");

  function updateInputMeta() {
    if (!codeInput || !inputMeta) return;
    inputMeta.textContent = codeInput.value.length + " bytes";
  }

  function buildSteps(byteCount) {
    return [
      "Initializing Yoneda Embedding",
      "Auditing " + byteCount + " bytes for revenue recognition ($)",
      "Convening Naming Committee",
      "Normalizing Hylomorphism",
      "Asserting Monad Identity Law (join . fmap pure \u2261 id)",
    ];
  }

  function renderSteps(steps) {
    progressSteps.innerHTML = "";
    steps.forEach((label) => {
      const li = document.createElement("li");
      const name = document.createElement("span");
      name.className = "step-name";
      name.textContent = label;
      const status = document.createElement("span");
      status.className = "step-status";
      status.textContent = "QUEUED";
      li.appendChild(name);
      li.appendChild(status);
      progressSteps.appendChild(li);
    });
  }

  async function migrate() {
    if (!codeInput || !codeOutput) return;

    const source = codeInput.value;
    const byteCount = source.length;
    const steps = buildSteps(byteCount);

    migrateBtn.disabled = true;
    migrateBtn.textContent = "Aligning...";
    progressWrap.hidden = false;
    renderSteps(steps);
    codeOutput.textContent = "// Pipeline running. Please do not close this tab; the tab is a stakeholder.";
    outputMeta.textContent = "aligning...";

    const items = Array.from(progressSteps.children);

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const status = item.querySelector(".step-status");
      item.classList.add("is-active");
      status.textContent = "RUNNING";
      await sleep(rand(340, 720));
      item.classList.remove("is-active");
      item.classList.add("is-done");
      status.textContent = "ALIGNED";
      await sleep(90);
    }

    // The payload is the payload.
    codeOutput.textContent = source;
    outputMeta.textContent = byteCount + " bytes \u00b7 delta 0.00%";
    codeOutput.scrollTop = 0;

    const badge = document.createElement("span");
    badge.className = "out-badge";
    badge.textContent = ".synergy";
    outputMeta.appendChild(badge);

    const findings = auditHematology(source);
    const mustPass = zeroToggle ? zeroToggle.checked : false;

    if (mustPass && findings.length > 0) {
      const replacements = [];
      const seen = new Set();
      findings.forEach((f) => {
        if (seen.has(f.term)) return;
        seen.add(f.term);
        replacements.push(f.term + " \u2192 " + f.replacement);
      });
      toast(
        "--zero-hematology: " + findings.length + " unsanctioned token(s) detected. " +
          "HR-safe replacements: " + replacements.join(", ") + ". Please convene the Naming Committee.",
        { label: "CRITICAL GOVERNANCE VIOLATION", ttl: 7200 }
      );
    } else if (mustPass) {
      toast("--zero-hematology: 0 hematological tokens detected. The payload is HR-safe.", {
        label: "ZERO HEMATOLOGY CERTIFIED",
        kind: "good",
      });
    } else {
      toast("Migration complete. 47 stakeholder sign-offs obtained. 0 bytes changed.", {
        label: "ALIGNED",
        kind: "good",
      });
    }

    migrateBtn.disabled = false;
    migrateBtn.textContent = "Migrate in Synergy";
  }

  if (codeInput) codeInput.addEventListener("input", updateInputMeta);
  if (migrateBtn) migrateBtn.addEventListener("click", migrate);
  updateInputMeta();

  /* -----------------------------------------------------------------------
     5. COMPLIANCE BADGES
     ----------------------------------------------------------------------- */

  const badgeGrid = $("#badgeGrid");

  if (badgeGrid) {
    badgeGrid.addEventListener("click", (event) => {
      const badge = event.target.closest(".badge");
      if (!badge) return;

      if (badge.classList.contains("badge-certified")) {
        toast("This certification has already been claimed on behalf of your organization. It remains aspirational.", {
          label: "CERTIFICATION DUPLICATE",
        });
        return;
      }

      badge.classList.add("badge-certified");
      toast(badge.dataset.toast || "Certification claimed.", {
        label: "CERTIFICATION CLAIMED",
        kind: "good",
      });
    });
  }

  /* -----------------------------------------------------------------------
     6. BLOOD SACRIFICE → JIRA EXPEDITE
     ----------------------------------------------------------------------- */

  const sacrificeBtn = $("#sacrificeBtn");
  let sacrifices = 0;

  const SACRIFICE_LINES = [
    "Sacrifice received. Ticket SYNERGY-1047 moved to \u2018Awaiting Stakeholder Alignment\u2019.",
    "Compliance has flagged the sacrifice as a Q4 expense. Finance is reviewing the incense budget.",
    "The Naming Committee has been convened. The Naming Committee has adjourned. No action was taken.",
    "Your sacrifice was approved, then rejected in a separate meeting, then approved again by accident.",
    "Ticket priority increased from P3 to P2. Estimated wait: 55 seconds.",
  ];

  if (sacrificeBtn) {
    sacrificeBtn.addEventListener("click", async () => {
      const line = SACRIFICE_LINES[sacrifices % SACRIFICE_LINES.length];
      sacrifices += 1;
      sacrificeBtn.disabled = true;
      toast(line, { label: "SACRIFICE #" + sacrifices, ttl: 6200 });
      await sleep(720);
      toast(
        "Blood tithe ledger updated: " + sacrifices + " offering(s). Stakeholder alignment unchanged.",
        { label: "LEDGER", ttl: 5200 }
      );
      sacrificeBtn.disabled = false;
    });
  }

  /* -----------------------------------------------------------------------
     7. CORPORATE HOLD MUSIC (WebAudio, synthesized)
     ----------------------------------------------------------------------- */

  const HoldMusic = (function () {
    let ctx = null;
    let master = null;
    let drones = [];
    let timer = null;
    let chordIndex = 0;
    let playing = false;

    // A minor 7 → F major 7 → C major 7 → G major 7. The chord progression of
    // a man who has been told to "circle back" six times today.
    const CHORDS = [
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 329.63],
      [130.81, 164.81, 196.0, 246.94],
      [196.0, 246.94, 293.66, 369.99],
    ];

    const CHORD_DURATION = 2.4;
    const CHORD_INTERVAL_MS = 2600;

    function playChord(freqs, when, duration) {
      freqs.forEach((freq) => {
        [-6, 7].forEach((detune) => {
          const osc = ctx.createOscillator();
          osc.type = "triangle";
          osc.frequency.value = freq;
          osc.detune.value = detune;

          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.0001, when);
          gain.gain.exponentialRampToValueAtTime(0.075, when + 0.55);
          gain.gain.setValueAtTime(0.075, when + duration - 0.75);
          gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);

          const filter = ctx.createBiquadFilter();
          filter.type = "lowpass";
          filter.frequency.value = 1700;
          filter.Q.value = 0.7;

          osc.connect(gain);
          gain.connect(filter);
          filter.connect(master);

          osc.start(when);
          osc.stop(when + duration + 0.06);
        });
      });
    }

    function scheduleChord() {
      if (!ctx || !playing) return;
      const when = ctx.currentTime + 0.08;
      playChord(CHORDS[chordIndex % CHORDS.length], when, CHORD_DURATION);
      chordIndex += 1;
    }

    function start() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) {
        toast("Your browser does not support WebAudio. The hold queue abides.", {
          label: "AUDIO",
        });
        return false;
      }

      try {
        ctx = new AudioCtx();
      } catch (err) {
        toast("The hold queue could not be initialized. Please keep holding.", { label: "AUDIO" });
        return false;
      }

      master = ctx.createGain();
      master.gain.value = 0.0001;

      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -12;
      limiter.ratio.value = 6;
      master.connect(limiter);
      limiter.connect(ctx.destination);

      // Ominous sub-bass drone: 55 Hz. The same 55 as the estimated wait.
      const droneSpecs = [
        { freq: 55.0, type: "sawtooth", cutoff: 150, gain: 0.15 },
        { freq: 55.6, type: "sine", cutoff: 220, gain: 0.1 },
      ];

      droneSpecs.forEach((spec) => {
        const osc = ctx.createOscillator();
        osc.type = spec.type;
        osc.frequency.value = spec.freq;

        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = spec.cutoff;

        const gain = ctx.createGain();
        gain.gain.value = spec.gain;

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(master);
        osc.start();
        drones.push(osc);
      });

      master.gain.exponentialRampToValueAtTime(0.34, ctx.currentTime + 1.1);

      chordIndex = 0;
      scheduleChord();
      timer = setInterval(scheduleChord, CHORD_INTERVAL_MS);
      playing = true;
      return true;
    }

    function stop() {
      playing = false;
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      if (!ctx) return;

      const t = ctx.currentTime;
      try {
        master.gain.cancelScheduledValues(t);
        master.gain.setValueAtTime(master.gain.value, t);
        master.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      } catch (err) {
        /* the hold queue forgives */
      }

      const dyingCtx = ctx;
      const dyingDrones = drones;
      ctx = null;
      master = null;
      drones = [];

      setTimeout(() => {
        dyingDrones.forEach((osc) => {
          try {
            osc.stop();
          } catch (err) {
            /* already stopped */
          }
        });
        try {
          dyingCtx.close();
        } catch (err) {
          /* already closed */
        }
      }, 520);
    }

    return {
      toggle: function () {
        if (playing) {
          stop();
          return false;
        }
        return start();
      },
      isPlaying: function () {
        return playing;
      },
    };
  })();

  const musicToggle = $("#musicToggle");
  const musicNote = $("#musicNote");
  const queueCounter = $("#queueCounter");
  let queueSeconds = 55;
  let queueTimer = null;

  function renderQueue() {
    if (!queueCounter) return;
    queueCounter.textContent = "Estimated wait: " + queueSeconds + " seconds";
  }

  if (musicToggle) {
    musicToggle.addEventListener("click", () => {
      const nowPlaying = HoldMusic.toggle();

      if (nowPlaying) {
        musicToggle.classList.add("is-playing");
        musicToggle.textContent = "\u25A0 Endure the Hold Music";
        if (musicNote) {
          musicNote.textContent =
            "Support line open. Your call is important to us. Estimated wait: 55 seconds. Convening stakeholders...";
        }
        queueSeconds = 55;
        renderQueue();
        clearInterval(queueTimer);
        queueTimer = setInterval(() => {
          queueSeconds -= 1;
          if (queueSeconds < 0) queueSeconds = 55;
          renderQueue();
        }, 1000);
        toast("Corporate Hold Music engaged. You are number 1 in the queue. You have been number 1 for 55 seconds.", {
          label: "SUPPORT LINE",
        });
      } else {
        musicToggle.classList.remove("is-playing");
        musicToggle.textContent = "\u25B6 Corporate Hold Music";
        if (musicNote) {
          musicNote.textContent =
            "Support line open. Estimated wait: 55 seconds. Please do not hang up.";
        }
        clearInterval(queueTimer);
        queueTimer = null;
        queueSeconds = 55;
        renderQueue();
      }
    });
  }

  /* -----------------------------------------------------------------------
     8. HOUSEKEEPING
     ----------------------------------------------------------------------- */

  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // A gentle first-visit governance notice. It is not dismissible. It dismisses itself.
  setTimeout(() => {
    toast(
      "Scheduled maintenance in progress. The legacy Blood codebase is being migrated to Synergy across all Q4 verticals.",
      { label: "SCHEDULED MAINTENANCE", ttl: 7000 }
    );
  }, 900);
})();
