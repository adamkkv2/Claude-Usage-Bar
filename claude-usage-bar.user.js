// ==UserScript==
// @name         Claude Usage Bar
// @namespace    local.claude-usage
// @version      2.4
// @description  Shows your Claude usage limits above the chat input. Click the bar to refresh.
// @match        https://claude.ai/*
// @icon         https://claude.ai/favicon.ico
// @run-at       document-idle
// @grant        GM_addStyle
// @homepageURL  https://github.com/adamkkv2/Claude-Usage-Bar
// @updateURL    https://raw.githubusercontent.com/adamkkv2/Claude-Usage-Bar/main/claude-usage-bar.user.js
// @downloadURL  https://raw.githubusercontent.com/adamkkv2/Claude-Usage-Bar/main/claude-usage-bar.user.js
// ==/UserScript==

GM_addStyle(`
#claude-usage-panel {
  box-sizing: border-box;
  margin: 0;
  width: 100%;
  flex-shrink: 0;
  padding: 5px 12px 13px; /* text sits centered between the box's top edge and the divider */
  margin-bottom: 6px; /* room under the divider so Claude's stop button doesn't touch it */
  background: transparent;
  color: var(--cu-text-label);
  border: 0;
  border-bottom: 1px solid transparent;
  border-radius: 0;
  font-family: inherit;
  font-size: 12px;
  line-height: 1.35;
  cursor: pointer;
  user-select: none;
}


/* Divider under the bar: same color as the chat box's own edge */
#claude-usage-panel.cu-light { border-bottom-color: rgba(0, 0, 0, 0.12); }
#claude-usage-panel.cu-dark { border-bottom-color: rgba(255, 255, 255, 0.08); }

/* Text colors per theme (Claude's original values, measured) */
#claude-usage-panel.cu-light { --cu-text-label: rgb(56, 56, 53); --cu-text-value: rgb(19, 19, 19); --cu-text-sub: rgb(123, 121, 116); }
#claude-usage-panel.cu-dark { --cu-text-label: rgb(195, 194, 183); --cu-text-value: rgb(249, 249, 247); --cu-text-sub: rgb(151, 149, 141); }

/* Colors. Normal = Claude logo orange with our own tints.
   Orange track: a see-through wash of the orange, at the same strength Claude uses
   for its own blue tint (--cu-tint-pct, read from Claude's page; 12% if not found).
   Amber/red use Claude's own color variables (they switch with light/dark by themselves).
   Ring track: the tint in light mode, Claude's native gray in dark mode. */
#claude-usage-panel {
  --cu-orange-track: color-mix(in srgb, #D97757 var(--cu-tint-pct, 12%), transparent);
}
#claude-usage-panel.cu-light {
  --cu-fill: #D97757;
  --cu-track: var(--cu-orange-track);
  --cu-ring-track: var(--cu-orange-track);
  --cu-outline: var(--cds-alpha-1, rgba(11, 11, 11, 0.05));
}
#claude-usage-panel.cu-dark {
  --cu-fill: #D97757;
  --cu-track: var(--cu-orange-track);
  --cu-ring-track: var(--cds-border-strong, var(--cds-alpha-3, rgba(255, 255, 255, 0.2)));
  --cu-outline: var(--cds-alpha-1, rgba(255, 255, 255, 0.05));
}
#claude-usage-panel .cu-chip.cu-warn {
  --cu-fill: var(--cds-fill-warning, #FAB219);
  --cu-track: var(--cds-bg-warning, color-mix(in srgb, #FBB315 12%, transparent));
}
#claude-usage-panel .cu-chip.cu-crit {
  --cu-fill: var(--cds-fill-danger, #D03B3B);
  --cu-track: var(--cds-bg-danger, color-mix(in srgb, #DC3C3D 12%, transparent));
}
#claude-usage-panel.cu-light .cu-chip.cu-warn { --cu-ring-track: var(--cds-bg-warning, color-mix(in srgb, #FBB315 12%, transparent)); }
#claude-usage-panel.cu-light .cu-chip.cu-crit { --cu-ring-track: var(--cds-bg-danger, color-mix(in srgb, #DC3C3D 12%, transparent)); }

#claude-usage-panel .cu-chips {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: 20px;
}

#claude-usage-panel .cu-chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
}

#claude-usage-panel .cu-label {
  color: var(--cu-text-label);
  font-weight: 500;
}

#claude-usage-panel .cu-bar {
  display: inline-block;
  width: 66.83px; /* 56px + the space freed by dropping ".0" */
  height: 4px;
  background: var(--cu-track);
  box-shadow: inset 0 0 0 1px var(--cu-outline);
  border-radius: 2px;
  overflow: hidden;
  flex-shrink: 0;
}

#claude-usage-panel .cu-fill {
  display: block;
  height: 100%;
  background: var(--cu-fill);
  transition: width 0.3s ease;
}

#claude-usage-panel .cu-value {
  color: var(--cu-text-value);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

#claude-usage-panel .cu-sub {
  color: var(--cu-text-sub);
  font-weight: 400;
}

#claude-usage-panel:not(.cu-fit1) .cu-chips { justify-content: safe center; }
#claude-usage-panel.cu-fit1 .cu-chip + .cu-chip .cu-extra { display: none; }
#claude-usage-panel.cu-fit2 .cu-chip + .cu-chip .cu-sub { display: none; }
#claude-usage-panel.cu-fit3 .cu-chip + .cu-chip { display: none; }
#claude-usage-panel.cu-fit4 .cu-chip:first-child .cu-extra { display: none; }
#claude-usage-panel.cu-fit5 .cu-chip:first-child .cu-sub { display: none; }
#claude-usage-panel.cu-fit6 .cu-chip:first-child .cu-bar { display: none; }
#claude-usage-panel.cu-fit6 .cu-chip:first-child .cu-ring { display: inline-block; }
#claude-usage-panel.cu-fit7 .cu-chip:first-child .cu-label { display: none; }

#claude-usage-panel .cu-ring {
  display: none;
  width: 14px;
  height: 14px;
  flex-shrink: 0;
  transform: rotate(-90deg);
}
#claude-usage-panel .cu-ring-track { fill: none; stroke: var(--cu-ring-track); stroke-width: 2.5; }
#claude-usage-panel .cu-ring-fill { fill: none; stroke: var(--cu-fill); stroke-width: 2.5; stroke-linecap: round; transition: stroke-dashoffset 0.3s; }

#claude-usage-panel .cu-loading,
#claude-usage-panel .cu-empty {
  color: var(--cu-text-sub);
}
#claude-usage-panel .cu-error {
  color: #D97757;
}
`);

(() => {
  const PANEL_ID = "claude-usage-panel";
  if (document.getElementById(PANEL_ID)) return;

  let cachedOrgId = null;

  const panel = document.createElement("div");
  panel.id = PANEL_ID;
  panel.title = "Click to refresh";
  panel.addEventListener("click", (e) => {
    e.stopPropagation();
    load();
  });

  const chips = document.createElement("div");
  chips.className = "cu-chips";
  panel.appendChild(chips);

  function setStatus(cls, text) {
    chips.replaceChildren();
    const el = document.createElement("span");
    el.className = cls;
    el.textContent = text;
    chips.appendChild(el);
  }

  setStatus("cu-loading", "Loading…");

  // The bar goes at the top inside the chat box card (the rounded box around the text field)
  function findMountPoint() {
    const container = document.querySelector("[data-chat-input-container]");
    if (!container) return null;
    const editor = container.querySelector("[data-composer-editor]") || container.querySelector('[contenteditable="true"]');
    if (!editor) return null;
    let card = editor.closest("[data-cds-part]");
    if (!card || !container.contains(card)) {
      // Fallback: the nearest parent that draws a rounded background
      card = null;
      for (let el = editor.parentElement; el && el !== container; el = el.parentElement) {
        const cs = getComputedStyle(el);
        if (cs.backgroundColor !== "rgba(0, 0, 0, 0)" && parseFloat(cs.borderTopLeftRadius) > 0) { card = el; break; }
      }
    }
    if (!card) return null;
    let before = card.firstElementChild;
    if (before === panel) before = panel.nextElementSibling;
    return { parent: card, before };
  }


  function applyTheme(host) {
    // Follow Claude's own theme setting; fall back to checking the chat box's background
    const mode = document.documentElement.dataset.mode;
    let isDark;
    if (mode === "dark" || mode === "light") {
      isDark = mode === "dark";
    } else {
      const bg = getComputedStyle(host || document.body).backgroundColor;
      const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      isDark = !!m && (0.299 * +m[1] + 0.587 * +m[2] + 0.114 * +m[3]) / 255 < 0.5;
    }
    panel.classList.toggle("cu-dark", isDark);
    panel.classList.toggle("cu-light", !isDark);
    // Use the same tint strength as Claude's own blue tint (e.g. "color-mix(in srgb, #257de0 12%, transparent)")
    const accent = getComputedStyle(panel).getPropertyValue("--cds-bg-accent");
    const pct = accent.match(/color-mix\([^)]*?(\d+(?:\.\d+)?)%/);
    if (pct) panel.style.setProperty("--cu-tint-pct", pct[1] + "%");
    else panel.style.removeProperty("--cu-tint-pct");
  }


  function ensureMounted() {
    const point = findMountPoint();
    if (point) {
      if (panel.parentElement !== point.parent || panel.nextElementSibling !== point.before) {
        point.parent.insertBefore(panel, point.before);
      }
      applyTheme(point.parent);
    } else if (panel.parentElement) {
      panel.remove();
    }
  }

  let mountScheduled = false;
  new MutationObserver(() => {
    if (mountScheduled) return;
    mountScheduled = true;
    requestAnimationFrame(() => {
      mountScheduled = false;
      ensureMounted();
    });
  }).observe(document.body, { childList: true, subtree: true });

  // Switch instantly when Claude's theme changes
  new MutationObserver(() => applyTheme(panel.parentElement)).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-mode", "class", "style"],
  });

  async function getOrgs() {
    const res = await fetch("https://claude.ai/api/organizations", { credentials: "include" });
    if (!res.ok) throw new Error(`organizations: HTTP ${res.status}`);
    const orgs = await res.json();
    if (!Array.isArray(orgs) || orgs.length === 0) throw new Error("no orgs found");
    return orgs;
  }

  async function fetchUsage(orgId) {
    const res = await fetch(`https://claude.ai/api/organizations/${orgId}/usage`, { credentials: "include" });
    if (!res.ok) {
      const err = new Error(`usage: HTTP ${res.status}`);
      err.status = res.status;
      throw err;
    }
    return res.json();
  }

  async function getUsage() {
    if (cachedOrgId) {
      try {
        return await fetchUsage(cachedOrgId);
      } catch (e) {
        if (e.status !== 403) throw e;
        cachedOrgId = null;
      }
    }
    const orgs = await getOrgs();
    let lastErr;
    for (const org of orgs) {
      try {
        const usage = await fetchUsage(org.uuid);
        cachedOrgId = org.uuid;
        return usage;
      } catch (e) {
        lastErr = e;
        if (e.status !== 403) throw e;
      }
    }
    throw new Error(`usage: 403 on all ${orgs.length} orgs`);
  }

  function fmtResetIn(iso) {
    if (!iso) return null;
    const at = new Date(iso);
    const diffMs = at - new Date();
    if (diffMs <= 0) return { words: "", count: "resets soon", extra: "" };
    const mins = Math.round(diffMs / 60000);
    const hrs = Math.floor(mins / 60);
    const rMin = mins % 60;
    const time = at.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    if (mins < 60) return { words: "resets in ", count: `${mins}m`, extra: `(${time})` };
    if (hrs < 24) return { words: "resets in ", count: `${hrs}h ${rMin}m`, extra: `(${time})` };
    const days = Math.floor(hrs / 24);
    const date = at.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "2-digit" });
    return { words: "resets in ", count: `${days}d ${hrs % 24}h`, extra: `(${date})` };
  }


  function makeChip(label, pct, sub) {
    const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
    const chip = document.createElement("span");
    chip.className = "cu-chip";
    // Claude's own thresholds: 75% and up = warning (amber), 90% and up = critical (red)
    if (clamped >= 90) chip.classList.add("cu-crit");
    else if (clamped >= 75) chip.classList.add("cu-warn");

    const labelEl = document.createElement("span");
    labelEl.className = "cu-label";
    labelEl.textContent = label;
    chip.appendChild(labelEl);

    const bar = document.createElement("span");
    bar.className = "cu-bar";
    const fill = document.createElement("span");
    fill.className = "cu-fill";
    fill.style.width = clamped + "%";
    bar.appendChild(fill);
    chip.appendChild(bar);

    const NS = "http://www.w3.org/2000/svg";
    const ring = document.createElementNS(NS, "svg");
    ring.setAttribute("class", "cu-ring");
    ring.setAttribute("viewBox", "0 0 14 14");
    const circ = 2 * Math.PI * 5;
    for (const cls of ["cu-ring-track", "cu-ring-fill"]) {
      const c = document.createElementNS(NS, "circle");
      c.setAttribute("class", cls);
      c.setAttribute("cx", "7");
      c.setAttribute("cy", "7");
      c.setAttribute("r", "5");
      if (cls === "cu-ring-fill") {
        c.setAttribute("stroke-dasharray", String(circ));
        c.setAttribute("stroke-dashoffset", String(circ * (1 - clamped / 100)));
      }
      ring.appendChild(c);
    }
    chip.appendChild(ring);

    const value = document.createElement("span");
    value.className = "cu-value";
    value.textContent = Math.round(clamped) + "%";
    chip.appendChild(value);

    if (sub) {
      const subEl = document.createElement("span");
      subEl.className = "cu-sub";
      const info = typeof sub === "string" ? { words: "", count: sub, extra: "" } : sub;
      subEl.append("· ");
      if (info.words) {
        const wordsEl = document.createElement("span");
        wordsEl.className = "cu-words";
        wordsEl.textContent = info.words;
        subEl.appendChild(wordsEl);
      }
      subEl.append(info.count);
      if (info.extra) {
        const extraEl = document.createElement("span");
        extraEl.className = "cu-extra";
        extraEl.textContent = " " + info.extra;
        subEl.appendChild(extraEl);
      }
      chip.appendChild(subEl);
    }

    return chip;
  }

  function render(usage) {
    chips.replaceChildren();
    let any = false;
    const add = (label, pct, sub) => {
      chips.appendChild(makeChip(label, pct, sub));
      any = true;
    };
    if (usage.five_hour) {
      add("5-hour", usage.five_hour.utilization, fmtResetIn(usage.five_hour.resets_at));
    }
    if (usage.seven_day) {
      add("Weekly", usage.seven_day.utilization, fmtResetIn(usage.seven_day.resets_at));
    }
    if (usage.seven_day_opus) {
      add("Opus weekly", usage.seven_day_opus.utilization, fmtResetIn(usage.seven_day_opus.resets_at));
    }
    if (usage.seven_day_sonnet) {
      add("Sonnet weekly", usage.seven_day_sonnet.utilization, fmtResetIn(usage.seven_day_sonnet.resets_at));
    }
    if (usage.extra_usage && usage.extra_usage.is_enabled) {
      const eu = usage.extra_usage;
      add("Credits", eu.utilization, `$${(Number(eu.used_credits) / 100).toFixed(2)} spent`);
    }
    if (!any) setStatus("cu-empty", "No usage data");
    fit();
  }

  // Step down detail until the row fits:
  // 1 = weekly date, 2 = weekly countdown, 3 = weekly bar,
  // 4 = 5-hour time, 5 = 5-hour countdown, 6 = 5-hour bar becomes a ring, 7 = drop "5-hour" label
  function fit() {
    for (let lvl = 0; lvl <= 7; lvl++) {
      for (let n = 1; n <= 7; n++) panel.classList.toggle("cu-fit" + n, lvl >= n);
      if (chips.scrollWidth <= chips.clientWidth + 1) break;
    }
  }

  new ResizeObserver(fit).observe(panel);

  let hasData = false;

  async function load() {
    if (!hasData) setStatus("cu-loading", "Loading…");
    try {
      const usage = await getUsage();
      render(usage);
      hasData = true;
    } catch (err) {
      hasData = false;
      setStatus("cu-error", err.message);
    }
  }

  ensureMounted();
  load();
  setInterval(load, 60_000);
})();
