(() => {
  "use strict";

  const FLOOR_TYPES = [
    { id: 1, name: "Normale",          ascii: "  |         |  ", preview: "|         |" },
    { id: 2, name: "Finestrato",       ascii: "  |   [#]   |  ", preview: "|   [#]   |" },
    { id: 3, name: "Rinforzato",       ascii: "  |=========|  ", preview: "|=========|" },
    { id: 4, name: "Balcone",          ascii: "  |  [___]  |  ", preview: "|  [___]  |" },
    { id: 5, name: "Vetrate",          ascii: "  | [#####] |  ", preview: "| [#####] |" },
    { id: 6, name: "Orologio",         ascii: "  |  (12h)  |  ", preview: "|  (12h)  |" },
    { id: 7, name: "Mattoni",          ascii: "  |#########|  ", preview: "|#########|"},
    { id: 8, name: "Giardino Pensile", ascii: "  | *~*~*~* |  ", preview: "| *~*~*~* |" },
    { id: 9, name: "Attico",           ascii: "  | /-----\\ |  ", preview: "| /-----\\ |" },
  ];

  // Classic Spacebar cycle: 1 Normale, 2 Finestrati
  const DEFAULT_PATTERN = [1, 2, 2];
  const PIAGNUCOLOZER_MIN_FLOORS = 20;
  const RAIN_INTRO_MS = 2000;
  const FLOOD_DURATION_MS = 4000;

  const state = {
    view: "home",
    spaceDefault: "pattern", // "pattern" or "1".."9"
    games: {
      ascii: createGameState(),
      realistic: createGameState(),
    },
  };

  function createGameState() {
    return {
      floors: [],
      finished: false,
      flooding: false,
      patternIndex: 0,
      toast: "Premi Spazio per il piano default o 1–9 per scegliere.",
      introTimeout: null,
      countdownTimer: null,
      floodTimeout: null,
    };
  }

  /* ---------- Theme ---------- */
  const htmlEl = document.documentElement;
  const themeToggleBtn = document.getElementById("themeToggleBtn");
  const topbarThemeBtn = document.getElementById("topbarThemeBtn");
  const themeIcon = document.getElementById("themeIcon");
  const themeLabel = document.getElementById("themeLabel");
  const topbarThemeIcon = document.getElementById("topbarThemeIcon");
  const topbarThemeLabel = document.getElementById("topbarThemeLabel");

  function applyTheme(theme) {
    htmlEl.setAttribute("data-theme", theme);
    localStorage.setItem("dozer-theme", theme);
    const isDark = theme === "dark";
    const icon = isDark ? "☀️" : "🌙";
    const label = isDark ? "Tema Chiaro" : "Tema Scuro";
    themeIcon.textContent = icon;
    themeLabel.textContent = label;
    topbarThemeIcon.textContent = icon;
    topbarThemeLabel.textContent = label;
  }

  function initTheme() {
    const saved = localStorage.getItem("dozer-theme");
    if (saved === "light" || saved === "dark") {
      applyTheme(saved);
      return;
    }
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(prefersDark ? "dark" : "light");
  }

  function toggleTheme() {
    const current = htmlEl.getAttribute("data-theme") || "light";
    applyTheme(current === "dark" ? "light" : "dark");
  }

  themeToggleBtn.addEventListener("click", toggleTheme);
  topbarThemeBtn.addEventListener("click", toggleTheme);

  /* ---------- Navigation & Hidden Sidebar ---------- */
  const sidebar = document.getElementById("sidebar");
  const sidebarBackdrop = document.getElementById("sidebarBackdrop");
  const menuToggleBtn = document.getElementById("menuToggleBtn");
  const sidebarCloseBtn = document.getElementById("sidebarCloseBtn");
  const navItems = document.querySelectorAll(".nav-item[data-view]");
  const views = {
    home: document.getElementById("view-home"),
    ascii: document.getElementById("view-ascii"),
    realistic: document.getElementById("view-realistic"),
  };

  function openSidebar() {
    sidebar.classList.add("open");
    sidebar.setAttribute("aria-hidden", "false");
    menuToggleBtn.setAttribute("aria-expanded", "true");
    sidebarBackdrop.hidden = false;
  }

  function closeSidebar() {
    sidebar.classList.remove("open");
    sidebar.setAttribute("aria-hidden", "true");
    menuToggleBtn.setAttribute("aria-expanded", "false");
    sidebarBackdrop.hidden = true;
  }

  function setView(viewName) {
    if (!views[viewName]) return;
    state.view = viewName;

    Object.entries(views).forEach(([key, section]) => {
      const active = key === viewName;
      section.hidden = !active;
      section.classList.toggle("active", active);
    });

    navItems.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewName);
    });

    closeSidebar();
  }

  navItems.forEach((btn) => {
    btn.addEventListener("click", () => setView(btn.dataset.view));
  });

  document.querySelectorAll("[data-goto]").forEach((btn) => {
    btn.addEventListener("click", () => setView(btn.dataset.goto));
  });

  menuToggleBtn.addEventListener("click", () => {
    if (sidebar.classList.contains("open")) {
      closeSidebar();
    } else {
      openSidebar();
    }
  });

  sidebarCloseBtn.addEventListener("click", closeSidebar);
  sidebarBackdrop.addEventListener("click", closeSidebar);

  /* ---------- AD Lightbox Modal ---------- */
  const adTriggerBtn = document.getElementById("adTriggerBtn");
  const adModal = document.getElementById("adModal");
  const adModalBackdrop = document.getElementById("adModalBackdrop");
  const adModalCloseBtn = document.getElementById("adModalCloseBtn");

  function openAdModal() {
    adModal.hidden = false;
  }

  function closeAdModal() {
    adModal.hidden = true;
  }

  adTriggerBtn.addEventListener("click", openAdModal);
  adModalBackdrop.addEventListener("click", closeAdModal);
  adModalCloseBtn.addEventListener("click", closeAdModal);

  /* ---------- Controls Builder ---------- */
  function buildControlsPanels() {
    document.querySelectorAll(".controls-panel[data-mode]").forEach((panel) => {
      const mode = panel.dataset.mode;

      const spaceBox = document.createElement("div");
      spaceBox.className = "space-config";

      const spaceTop = document.createElement("div");
      spaceTop.className = "space-config-top";
      spaceTop.innerHTML = `<span>Piano default (Spazio)</span><kbd>Spazio</kbd>`;

      const select = document.createElement("select");
      select.className = "space-select";
      select.id = `spaceSelect-${mode}`;
      select.setAttribute("aria-label", "Scegli il piano predefinito per la barra spaziatrice");

      const patternOpt = document.createElement("option");
      patternOpt.value = "pattern";
      patternOpt.textContent = "Sequenza: 1 Normale, 2 Finestrati";
      select.appendChild(patternOpt);

      FLOOR_TYPES.forEach((floor) => {
        const opt = document.createElement("option");
        opt.value = String(floor.id);
        opt.textContent = `${floor.id}. ${floor.name}`;
        select.appendChild(opt);
      });

      select.value = state.spaceDefault;
      select.addEventListener("change", () => {
        state.spaceDefault = select.value;
        // Keep selector synced across both modes
        document.querySelectorAll(".space-select").forEach((el) => {
          el.value = state.spaceDefault;
        });
        // Reset cycle index so the 1-normale, 2-finestrati sequence starts cleanly
        state.games.ascii.patternIndex = 0;
        state.games.realistic.patternIndex = 0;
        select.blur();
      });

      const spaceBtn = document.createElement("button");
      spaceBtn.type = "button";
      spaceBtn.className = "btn btn-primary space-trigger-btn";
      spaceBtn.dataset.action = "space";
      spaceBtn.dataset.mode = mode;
      spaceBtn.innerHTML = `<span>+ Aggiungi default</span><kbd>Spazio</kbd>`;
      spaceBtn.addEventListener("click", () => addDefaultFloor(mode));

      spaceBox.append(spaceTop, select, spaceBtn);

      // 1-9 Floor buttons
      const floorGrid = document.createElement("div");
      floorGrid.className = "floor-grid";

      FLOOR_TYPES.forEach((floor) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "floor-btn";
        btn.dataset.mode = mode;
        btn.dataset.floorId = String(floor.id);
        btn.innerHTML = `
          <span class="floor-btn-left">
            <kbd>${floor.id}</kbd>
            <span>${floor.name}</span>
          </span>
          <span class="floor-preview">${floor.preview}</span>
        `;
        btn.addEventListener("click", () => addFloor(mode, floor.id));
        floorGrid.appendChild(btn);
      });

      // Action buttons
      const actions = document.createElement("div");
      actions.className = "action-row";

      const undoBtn = document.createElement("button");
      undoBtn.type = "button";
      undoBtn.className = "btn btn-secondary";
      undoBtn.dataset.action = "undo";
      undoBtn.dataset.mode = mode;
      undoBtn.textContent = "Annulla";
      undoBtn.addEventListener("click", () => undoFloor(mode));

      const resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "btn btn-danger";
      resetBtn.dataset.action = "reset";
      resetBtn.dataset.mode = mode;
      resetBtn.textContent = "Ricomincia";
      resetBtn.addEventListener("click", () => resetGame(mode));

      const finishBtn = document.createElement("button");
      finishBtn.type = "button";
      finishBtn.className = "btn btn-primary btn-complete";
      finishBtn.dataset.action = "finish";
      finishBtn.dataset.mode = mode;
      finishBtn.textContent = "Completa e mostra la torre";
      finishBtn.addEventListener("click", () => finishTower(mode));

      actions.append(undoBtn, resetBtn, finishBtn);
      panel.append(spaceBox, floorGrid, actions);
    });
  }

  /* ---------- Game Logic ---------- */
  function getFloorById(id) {
    return FLOOR_TYPES.find((f) => f.id === id) || FLOOR_TYPES[0];
  }

  function addDefaultFloor(mode) {
    const game = state.games[mode];
    if (game.flooding || game.finished) return;

    let floorId;
    if (state.spaceDefault === "pattern") {
      floorId = DEFAULT_PATTERN[game.patternIndex % DEFAULT_PATTERN.length];
      game.patternIndex += 1;
    } else {
      floorId = Number(state.spaceDefault);
    }
    addFloor(mode, floorId);
  }

  function addFloor(mode, floorId) {
    const game = state.games[mode];
    if (game.flooding || game.finished) return;

    const floor = getFloorById(floorId);
    game.floors.push(floor.id);
    game.toast = `Piano ${floor.name} aggiunto (${game.floors.length} totali).`;
    renderMode(mode);
  }

  function undoFloor(mode) {
    const game = state.games[mode];
    if (game.flooding || game.finished) return;
    if (game.floors.length === 0) {
      game.toast = "Nessun piano da rimuovere.";
      renderMode(mode);
      return;
    }

    const removedId = game.floors.pop();
    const floor = getFloorById(removedId);
    if (state.spaceDefault === "pattern" && game.patternIndex > 0) {
      game.patternIndex -= 1;
    }
    game.toast = `Rimosso piano ${floor.name}.`;
    renderMode(mode);
  }

  function finishTower(mode) {
    const game = state.games[mode];
    if (game.flooding || game.finished) return;

    game.finished = true;

    if (game.floors.length >= PIAGNUCOLOZER_MIN_FLOORS) {
      game.toast = "cos'è questa pioggia...";
      renderMode(mode);
      triggerPiagnucolozer(mode);
    } else {
      game.toast =
        game.floors.length === 0
          ? "Torre completata solo con le fondamenta!"
          : `Torre completata con ${game.floors.length} piani! Premi Ricomincia per una nuova partita.`;
      renderMode(mode);
    }
  }

  function clearFloodTimers(game) {
    if (game.introTimeout) {
      clearTimeout(game.introTimeout);
      game.introTimeout = null;
    }
    if (game.countdownTimer) {
      clearInterval(game.countdownTimer);
      game.countdownTimer = null;
    }
    if (game.floodTimeout) {
      clearTimeout(game.floodTimeout);
      game.floodTimeout = null;
    }
  }

  function resetGame(mode, customToast) {
    const game = state.games[mode];
    clearFloodTimers(game);

    game.floors = [];
    game.finished = false;
    game.flooding = false;
    game.patternIndex = 0;
    game.toast = customToast || "Nuova partita pronta! Premi Spazio o 1–9 per costruire.";

    const overlay = document.getElementById(`${mode}FloodOverlay`);
    const banner = document.getElementById(`${mode}FloodBanner`);
    const water = document.getElementById(`${mode}Water`);
    const tearsLayer = document.getElementById(`${mode}TearsLayer`);
    overlay.hidden = true;
    banner.classList.remove("is-piagnucolozer");
    water.classList.remove("rising");
    tearsLayer.innerHTML = "";

    renderMode(mode);
  }

  function spawnDroplets(mode, container, count, isSmall) {
    const asciiSymbols = isSmall ? [".", "'", ","] : ["'", "|", ",", ";", "💧", "T_T"];
    for (let i = 0; i < count; i += 1) {
      const drop = document.createElement("span");
      drop.className = `tear-drop tear-drop--${mode}${isSmall ? " tear-drop--small" : ""}`;
      if (mode === "ascii") {
        drop.textContent = asciiSymbols[i % asciiSymbols.length];
      }
      drop.style.left = `${(i / count) * 96 + Math.random() * 4}%`;
      drop.style.animationDuration = isSmall
        ? `${1.4 + Math.random() * 0.9}s`
        : `${0.85 + Math.random() * 0.85}s`;
      drop.style.animationDelay = `${Math.random() * 0.7}s`;
      container.appendChild(drop);
    }
  }

  /* ---------- Easter Egg: Piagnucolozer (20+ floors) ---------- */
  function triggerPiagnucolozer(mode) {
    const game = state.games[mode];
    clearFloodTimers(game);
    game.flooding = true;
    updateControlStates(mode);

    const overlay = document.getElementById(`${mode}FloodOverlay`);
    const banner = document.getElementById(`${mode}FloodBanner`);
    const titleEl = document.getElementById(`${mode}FloodTitle`);
    const subEl = document.getElementById(`${mode}FloodSub`);
    const water = document.getElementById(`${mode}Water`);
    const tearsLayer = document.getElementById(`${mode}TearsLayer`);

    // Phase 1 (2s): "cos'è questa pioggia" + small falling drops
    tearsLayer.innerHTML = "";
    banner.classList.remove("is-piagnucolozer");
    titleEl.textContent = "cos'è questa pioggia";
    subEl.textContent = "Qualche goccia inizia a cadere...";
    water.classList.remove("rising");
    spawnDroplets(mode, tearsLayer, 12, true);
    overlay.hidden = false;

    // Phase 2 (after 2s -> 4s flood): "È IL PIAGNUCOLOZER!!"
    game.introTimeout = setTimeout(() => {
      banner.classList.add("is-piagnucolozer");
      titleEl.textContent = "È IL PIAGNUCOLOZER!!";
      subEl.innerHTML = `Inondazione in <span id="${mode}Countdown">4.0</span>s`;

      const toastEl = document.getElementById(`${mode}Toast`);
      if (toastEl) toastEl.textContent = "È IL PIAGNUCOLOZER!!";
      if (mode === "ascii") {
        const statusEl = document.getElementById("asciiStatus");
        if (statusEl) statusEl.textContent = "PIAGNUCOLOZER!!";
      }

      tearsLayer.innerHTML = "";
      spawnDroplets(mode, tearsLayer, 30, false);

      // Trigger 4-second CSS height transition from 0% to 100%
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          water.classList.add("rising");
        });
      });

      const startTime = Date.now();
      const countdownEl = document.getElementById(`${mode}Countdown`);

      game.countdownTimer = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const remaining = Math.max(0, (FLOOD_DURATION_MS - elapsed) / 1000);
        if (countdownEl) countdownEl.textContent = remaining.toFixed(1);
      }, 100);

      game.floodTimeout = setTimeout(() => {
        resetGame(mode, "La torre è stata sommersa! Gioco riavviato.");
      }, FLOOD_DURATION_MS);
    }, RAIN_INTRO_MS);
  }

  /* ---------- Rendering ---------- */
  function updateControlStates(mode) {
    const game = state.games[mode];
    const panel = document.querySelector(`.controls-panel[data-mode="${mode}"]`);
    if (!panel) return;

    const lockBuild = game.flooding || game.finished;
    panel.querySelectorAll(".floor-btn, [data-action='space'], [data-action='undo'], [data-action='finish']").forEach((btn) => {
      btn.disabled = lockBuild;
    });
    panel.querySelector("[data-action='reset']").disabled = game.flooding;
    panel.querySelector(".space-select").disabled = game.flooding;
  }

  function renderMode(mode) {
    updateControlStates(mode);
    if (mode === "ascii") {
      renderAscii();
    } else {
      renderRealistic();
    }
  }

  function renderAscii() {
    const game = state.games.ascii;
    const output = document.getElementById("asciiTowerOutput");
    const countEl = document.getElementById("asciiFloorCount");
    const statusEl = document.getElementById("asciiStatus");
    const toastEl = document.getElementById("asciiToast");

    countEl.textContent = String(game.floors.length);
    statusEl.textContent = game.flooding
      ? "Pioggia..."
      : game.finished
      ? "Completata"
      : "In costruzione";
    toastEl.textContent = game.toast;

    const lines = [];
    if (game.finished) {
      lines.push(`<span class="ascii-line-roof">    _.---._    </span>`);
    } else {
      lines.push(`<span class="ascii-line-muted">    . . . .    </span>`);
    }

    if (game.floors.length === 0) {
      lines.push(`<span class="ascii-line-muted">  | (vuota) |  </span>`);
    } else {
      for (let i = game.floors.length - 1; i >= 0; i -= 1) {
        const floor = getFloorById(game.floors[i]);
        const num = String(i + 1).padStart(2, "0");
        lines.push(`${escapeHtml(floor.ascii)}  <span class="ascii-line-muted">#${num}</span>`);
      }
    }

    lines.push(` /___________\\ `);
    lines.push(`/_____________\\`);

    output.innerHTML = lines.join("\n");
    output.parentElement.scrollTop = 0;
  }

  function createRealisticFloorEl(floorId, floorNumber) {
    const el = document.createElement("div");
    el.className = `r-floor r-floor--${floorId}`;

    const badge = document.createElement("span");
    badge.className = "r-floor-num";
    badge.textContent = `#${floorNumber}`;
    el.appendChild(badge);

    if (floorId === 2) {
      for (let i = 0; i < 3; i += 1) {
        const win = document.createElement("span");
        win.className = "r-win";
        el.appendChild(win);
      }
    } else if (floorId === 4) {
      const door = document.createElement("span");
      door.className = "r-balcony-door";
      el.appendChild(door);
    } else if (floorId === 6) {
      const clock = document.createElement("span");
      clock.className = "r-clock";
      el.appendChild(clock);
    } else if (floorId === 8) {
      for (let i = 0; i < 4; i += 1) {
        const bush = document.createElement("span");
        bush.className = "r-bush";
        el.appendChild(bush);
      }
    } else if (floorId === 9) {
      for (let i = 0; i < 3; i += 1) {
        const arch = document.createElement("span");
        arch.className = "r-arch";
        el.appendChild(arch);
      }
    }

    return el;
  }

  function renderRealistic() {
    const game = state.games.realistic;
    const canvas = document.getElementById("realisticTowerCanvas");
    const countEl = document.getElementById("realisticFloorCount");
    const heightEl = document.getElementById("realisticHeight");
    const toastEl = document.getElementById("realisticToast");

    countEl.textContent = String(game.floors.length);
    heightEl.textContent = `${game.floors.length * 4} m`;
    toastEl.textContent = game.toast;

    canvas.innerHTML = "";

    if (game.finished) {
      const roof = document.createElement("div");
      roof.className = "r-roof";
      roof.innerHTML = `
        <div class="r-spire-tip"></div>
        <div class="r-spire"></div>
        <div class="r-crown"></div>
      `;
      canvas.appendChild(roof);
    }

    for (let i = game.floors.length - 1; i >= 0; i -= 1) {
      canvas.appendChild(createRealisticFloorEl(game.floors[i], i + 1));
    }

    const base = document.createElement("div");
    base.className = "r-base";
    base.innerHTML = `<div class="r-door"></div>`;

    const steps = document.createElement("div");
    steps.className = "r-steps";

    canvas.append(base, steps);
    canvas.parentElement.scrollTop = 0;
  }

  function escapeHtml(text) {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  /* ---------- Keyboard Controls ---------- */
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!adModal.hidden) {
        closeAdModal();
        return;
      }
      if (sidebar.classList.contains("open")) {
        closeSidebar();
        return;
      }
    }

    if (!adModal.hidden) return;
    if (state.view !== "ascii" && state.view !== "realistic") return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    const mode = state.view;
    const activeTag = document.activeElement ? document.activeElement.tagName : "";

    if (e.code === "Space" || e.key === " ") {
      if (activeTag !== "SELECT") {
        e.preventDefault();
        addDefaultFloor(mode);
      }
      return;
    }

    if (e.key >= "1" && e.key <= "9") {
      e.preventDefault();
      addFloor(mode, Number(e.key));
      return;
    }

    if (e.key === "Backspace") {
      if (activeTag !== "INPUT" && activeTag !== "TEXTAREA") {
        e.preventDefault();
        undoFloor(mode);
      }
      return;
    }

    if (e.key === "Enter" || e.key.toLowerCase() === "x") {
      if (
        e.key === "Enter" &&
        activeTag === "BUTTON" &&
        document.activeElement.closest(".sidebar, .topbar, .ad-popup, .ad-modal")
      ) {
        return;
      }
      e.preventDefault();
      finishTower(mode);
      return;
    }

    if (e.key.toLowerCase() === "r") {
      if (!state.games[mode].flooding) {
        e.preventDefault();
        resetGame(mode);
      }
    }
  });

  /* ---------- Init ---------- */
  initTheme();
  buildControlsPanels();
  renderMode("ascii");
  renderMode("realistic");
})();
