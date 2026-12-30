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

})();
