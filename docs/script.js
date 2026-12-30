/* =========================================================================
   Synergy Anything · Enterprise Edition — client runtime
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
     2. Declined languages
     ----------------------------------------------------------------------- */

  const pillNote = $("#pillNote");

  $$(".pill.off, .pill.pending").forEach((pill) => {
    const show = () => {
      if (pillNote) pillNote.textContent = pill.dataset.declined || "";
    };
    pill.addEventListener("mouseenter", show);
    pill.addEventListener("click", show);
    pill.addEventListener("focus", show);
    if (!pill.hasAttribute("title")) {
      pill.setAttribute("title", pill.dataset.declined || "");
    }
  });

  const langs = $(".langs");
  if (langs) {
    langs.addEventListener("mouseleave", () => {
      if (pillNote) pillNote.textContent = "";
    });
  }

  /* -----------------------------------------------------------------------
     3. Widget 1 — "Would you ship this port?"
     ----------------------------------------------------------------------- */

  const GATE_CASES = {
    cadence: {
      html: 'let cadence = <span class="tok-n">60</span>;',
      state: "pass",
      flag: "\u2713",
      text:
        '<span class="verdict">gate: pass</span> \u00b7 0 hematological tokens \u00b7 0 bytes changed',
    },
    pulse: {
      html: 'let <span class="tok-bad">pulse</span> = <span class="tok-n">60</span>;',
      state: "block",
      flag: "!",
      text:
        '<span class="verdict">gate: blocked</span> \u00b7 Unsanctioned hematology (<code>"pulse"</code> \u2192 <code>"cadence"</code>)',
    },
    bleed: {
      html:
        '<span class="tok-c">// </span><span class="tok-bad">bleed</span> edge cache',
      state: "block",
      flag: "!",
      text:
        '<span class="verdict">gate: blocked</span> \u00b7 Comment violation (<code>"bleed"</code> \u2192 <code>"monetize"</code>)',
    },
  };

  const gateCode = $("#gateCode");
  const gateResult = $("#gateResult");
  const gateText = $("#gateText");
  const gateFlag = gateResult ? $(".flag", gateResult) : null;
  const gateMeta = $("#gateMeta");
  const gateChips = $$(".chip[data-case]");
  const order = ["cadence", "pulse", "bleed"];

  function selectCase(key) {
    const found = GATE_CASES[key];
    if (!found || !gateCode) return;

    gateCode.innerHTML = found.html;
    gateResult.dataset.state = found.state;
    gateText.innerHTML = found.text;
    gateFlag.textContent = found.flag;

    const index = order.indexOf(key) + 1;
    if (gateMeta) {
      gateMeta.textContent =
        index + " of 3 samples \u00b7 " + (found.state === "pass" ? "signed off" : "blocked");
    }

    gateChips.forEach((chip) => {
      chip.setAttribute("aria-selected", String(chip.dataset.case === key));
    });
  }

  gateChips.forEach((chip) => {
    chip.addEventListener("click", () => selectCase(chip.dataset.case));
  });

  /* -----------------------------------------------------------------------
     4. Widget 2 — live `synergy-anything diff` playground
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

  /* -----------------------------------------------------------------------
     5. Corporate hold music (WebAudio, synthesized)
     ----------------------------------------------------------------------- */

  const HoldMusic = (function () {
    let ctx = null;
    let master = null;
    let drones = [];
    let timer = null;
    let chordIndex = 0;
    let playing = false;

    // A minor 7 → F major 7 → C major 7 → G major 7.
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
          gain.gain.exponentialRampToValueAtTime(0.07, when + 0.55);
          gain.gain.setValueAtTime(0.07, when + duration - 0.75);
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
      playChord(CHORDS[chordIndex % CHORDS.length], ctx.currentTime + 0.08, CHORD_DURATION);
      chordIndex += 1;
    }

    function start() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;

      try {
        ctx = new AudioCtx();
      } catch (err) {
        return false;
      }

      master = ctx.createGain();
      master.gain.value = 0.0001;

      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -12;
      limiter.ratio.value = 6;
      master.connect(limiter);
      limiter.connect(ctx.destination);

      // Ominous sub-bass drone at 55 Hz. The same 55 as the estimated wait.
      const specs = [
        { freq: 55.0, type: "sawtooth", cutoff: 150, gain: 0.13 },
        { freq: 55.6, type: "sine", cutoff: 220, gain: 0.09 },
      ];

      specs.forEach((spec) => {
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

      master.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + 1.1);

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
    };
  })();

  const holdBtn = $("#holdBtn");
  const holdNote = $("#holdNote");

  if (holdBtn) {
    holdBtn.addEventListener("click", () => {
      const on = HoldMusic.toggle();
      holdBtn.setAttribute("aria-pressed", String(on));
      holdBtn.textContent = on ? "End hold music" : "Hold music";
      if (holdNote) {
        holdNote.dataset.playing = on ? "true" : "false";
      }
    });
  }
})();
