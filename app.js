(() => {
  "use strict";

  const LEVELS = {
    0: {
      id: 0,
      badge: "BEGINNER · TUTORIAL",
      name: "Breeze Cove",
      previewLabel: "BREEZE COVE (TUTORIAL)",
      playLabel: "START TUTORIAL",
      desc: "Wide calm lagoon introducing basic tailwinds, crossflows, backflows, drifting, and boost through 6 guided lessons.",
      par: { gold: "50s", silver: "65s", bronze: "90s" },
      theme: {
        bgTop: "#0c7c9e",
        bgBottom: "#063b54",
        grid: "rgba(140, 255, 220, 0.08)",
        road: "#179ec2",
        roadEdge: "#7cf9d4",
        accent: "#4cff9f",
        accentAlt: "#ffd166",
        currentGlow: "rgba(76, 255, 159, 0.55)",
        racers: ["#4cff9f"],
      },
      points: [
        [0.44, 0.21],
        [0.64, 0.16],
        [0.84, 0.24],
        [0.90, 0.44],
        [0.81, 0.65],
        [0.64, 0.84],
        [0.45, 0.81],
        [0.31, 0.66],
        [0.24, 0.44],
        [0.30, 0.26],
      ],
      trackWidth: 74,
      chargePads: [0.14, 0.44, 0.91],
      liveLane: { start: 0.19, end: 0.35 },
      arcGates: [],
    },
    1: {
      id: 1,
      badge: "LEVEL 01 · TIME TRIAL",
      name: "Capacitor Lagoon",
      previewLabel: "CAPACITOR LAGOON",
      playLabel: "PLAY LEVEL 1",
      desc: "Sunlit tropical hydro-arena with sandy central island, swaying palms, floating charge pads, and a turquoise turbo current lane. Complete 3 laps solo within 90 seconds.",
      par: { gold: "65s", silver: "75s", bronze: "90s" },
      theme: {
        bgTop: "#07537a",
        bgBottom: "#04253d",
        grid: "rgba(120, 240, 255, 0.08)",
        road: "#0f7ea8",
        roadEdge: "#56d4dc",
        accent: "#00e5ff",
        accentAlt: "#ffb300",
        currentGlow: "rgba(0, 229, 255, 0.55)",
        racers: ["#00e5ff", "#ffd56b"],
      },
      // Normalized closed-loop control points (0..1) biased slightly right so left hero text stays clear
      points: [
        [0.44, 0.22],
        [0.64, 0.16],
        [0.84, 0.24],
        [0.90, 0.44],
        [0.79, 0.62],
        [0.85, 0.81],
        [0.64, 0.86],
        [0.45, 0.72],
        [0.34, 0.56],
        [0.24, 0.44],
        [0.30, 0.27],
      ],
      trackWidth: 66,
      chargePads: [0.07, 0.36, 0.71],
      liveLane: { start: 0.46, end: 0.61 },
      arcGates: [],
    },
    2: {
      id: 2,
      badge: "LEVEL 02 · 4-RACER GRID",
      name: "Volt Foundry Basin",
      previewLabel: "VOLT FOUNDRY BASIN",
      playLabel: "PLAY LEVEL 2",
      desc: "Twilight industrial harbor featuring twin turbine islands, floodlight towers, alternating arc gates, and 3 AI hydro-crafts. Complete 3 laps and finish 1st or 2nd inside 105 seconds.",
      par: { gold: "78s", silver: "90s", bronze: "105s" },
      theme: {
        bgTop: "#0b2e49",
        bgBottom: "#051224",
        grid: "rgba(255, 179, 0, 0.08)",
        road: "#114669",
        roadEdge: "#ffb300",
        accent: "#ffb300",
        accentAlt: "#00e5ff",
        currentGlow: "rgba(255, 179, 0, 0.55)",
        racers: ["#ffb300", "#00e5ff", "#ff4d6d", "#4cff9f"],
      },
      points: [
        [0.40, 0.18],
        [0.60, 0.26],
        [0.78, 0.16],
        [0.92, 0.30],
        [0.82, 0.49],
        [0.90, 0.71],
        [0.72, 0.87],
        [0.54, 0.76],
        [0.40, 0.86],
        [0.25, 0.67],
        [0.34, 0.47],
        [0.22, 0.31],
      ],
      trackWidth: 56,
      chargePads: [0.14, 0.52, 0.84],
      liveLane: { start: 0.24, end: 0.38 },
      arcGates: [0.06, 0.44, 0.66],
    },
    3: {
      id: 3,
      badge: "LEVEL 03 · EXPERT GAUNTLET",
      name: "Maelstrom Spillway",
      previewLabel: "MAELSTROM SPILLWAY",
      playLabel: "PLAY LEVEL 3",
      desc: "Narrow storm basin with reversing cross-shears, twin vortices, 4 arc gates, and 4 fast AI hydro-crafts.",
      par: { gold: "88s", silver: "100s", bronze: "115s" },
      theme: {
        bgTop: "#141038",
        bgBottom: "#060618",
        grid: "rgba(255, 77, 109, 0.08)",
        road: "#18244f",
        roadEdge: "#ff4d6d",
        accent: "#ff4d6d",
        accentAlt: "#c084fc",
        currentGlow: "rgba(192, 132, 252, 0.55)",
        racers: ["#ff4d6d", "#00f0ff", "#ffb300", "#c084fc", "#4cff9f"],
      },
      points: [
        [0.34, 0.20],
        [0.52, 0.28],
        [0.68, 0.16],
        [0.86, 0.26],
        [0.90, 0.44],
        [0.78, 0.56],
        [0.88, 0.74],
        [0.70, 0.87],
        [0.54, 0.72],
        [0.38, 0.85],
        [0.24, 0.66],
        [0.32, 0.46],
        [0.20, 0.30],
      ],
      trackWidth: 48,
      chargePads: [0.19, 0.51, 0.81],
      liveLane: { start: 0.23, end: 0.36 },
      arcGates: [0.09, 0.39, 0.64, 0.89],
    },
  };

  let selectedLevel = 1;
  let soundEnabled = true;
  let audioCtx = null;
  let waterNoiseNode = null;
  let waterFilterNode = null;
  let waterGainNode = null;

  // UI elements
  const mainScreen = document.getElementById("mainScreen");
  const gameScreen = document.getElementById("gameScreen");
  const gameCanvas = document.getElementById("gameCanvas");
  const canvasStageWrap = document.querySelector(".canvas-stage-wrap");
  const canvasStage = document.getElementById("canvasStage");
  const backToMenuBtn = document.getElementById("backToMenuBtn");
  const restartBtn = document.getElementById("restartBtn");
  const pauseRestartBtn = document.getElementById("pauseRestartBtn");
  const pauseToggleBtn = document.getElementById("pauseToggleBtn");
  const pauseLabel = document.getElementById("pauseLabel");
  const startOverlay = document.getElementById("startOverlay");
  const startOverlayKicker = document.getElementById("startOverlayKicker");
  const startOverlayTitle = document.getElementById("startOverlayTitle");
  const startOverlaySub = document.getElementById("startOverlaySub");
  const startRaceBtn = document.getElementById("startRaceBtn");
  const startMenuBtn = document.getElementById("startMenuBtn");
  const pauseOverlay = document.getElementById("pauseOverlay");
  const loseOverlay = document.getElementById("loseOverlay");
  const loseSummary = document.getElementById("loseSummary");
  const loseRetryBtn = document.getElementById("loseRetryBtn");
  const loseMenuBtn = document.getElementById("loseMenuBtn");
  const resumeBtn = document.getElementById("resumeBtn");
  const pauseMenuBtn = document.getElementById("pauseMenuBtn");
  const gameSoundToggle = document.getElementById("gameSoundToggle");
  const gameSoundLabel = document.getElementById("gameSoundLabel");
  const gameArenaKicker = document.getElementById("gameArenaKicker");
  const gameArenaTitle = document.getElementById("gameArenaTitle");
  const gameParGold = document.getElementById("gameParGold");
  const gameParSilver = document.getElementById("gameParSilver");
  const gameParBronze = document.getElementById("gameParBronze");
  const hudCanvasDims = document.getElementById("hudCanvasDims");
  const hudLap = document.getElementById("hudLap");
  const hudCp = document.getElementById("hudCp");
  const hudScore = document.getElementById("hudScore");
  const hudProgressFill = document.getElementById("hudProgressFill");
  const hudProgressNodes = document.getElementById("hudProgressNodes");
  const hudSavedCp = document.getElementById("hudSavedCp");
  const hudProgressPct = document.getElementById("hudProgressPct");
  const hudLevelBadge = document.getElementById("hudLevelBadge");
  const hudTimerPill = document.getElementById("hudTimerPill");
  const hudTimer = document.getElementById("hudTimer");
  const hudSpeed = document.getElementById("hudSpeed");
  const hudCurrentFill = document.getElementById("hudCurrentFill");
  const hudCurrentVal = document.getElementById("hudCurrentVal");
  const hudOptLap = document.getElementById("hudOptLap");
  const hudRouteSave = document.getElementById("hudRouteSave");
  const hudFlowArrow = document.getElementById("hudFlowArrow");
  const hudFlowVal = document.getElementById("hudFlowVal");
  const hudFlowTier = document.getElementById("hudFlowTier");
  const toggleCurrentsBtn = document.getElementById("toggleCurrentsBtn");
  const toggleRouteBtn = document.getElementById("toggleRouteBtn");
  const tutorialCard = document.getElementById("tutorialCard");
  const tutorialStepBadge = document.getElementById("tutorialStepBadge");
  const tutorialDots = document.getElementById("tutorialDots");
  const tutorialHideBtn = document.getElementById("tutorialHideBtn");
  const tutorialTitle = document.getElementById("tutorialTitle");
  const tutorialDesc = document.getElementById("tutorialDesc");
  const tutorialHint = document.getElementById("tutorialHint");
  const tutorialKeys = document.getElementById("tutorialKeys");
  const tutorialCompleteActions = document.getElementById("tutorialCompleteActions");
  const tutorialNextLevelBtn = document.getElementById("tutorialNextLevelBtn");
  const tutorialKeepPracticingBtn = document.getElementById("tutorialKeepPracticingBtn");
  const resultsOverlay = document.getElementById("resultsOverlay");
  const resultsLevelLabel = document.getElementById("resultsLevelLabel");
  const resultsTitle = document.getElementById("resultsTitle");
  const resultsMedal = document.getElementById("resultsMedal");
  const resTime = document.getElementById("resTime");
  const resBestLap = document.getElementById("resBestLap");
  const resTotalScore = document.getElementById("resTotalScore");
  const resRouteLabel = document.getElementById("resRouteLabel");
  const resRoutePct = document.getElementById("resRoutePct");
  const resRouteFill = document.getElementById("resRouteFill");
  const resTailwind = document.getElementById("resTailwind");
  const resCrossflow = document.getElementById("resCrossflow");
  const resBackflow = document.getElementById("resBackflow");
  const resHits = document.getElementById("resHits");
  const resBdCp = document.getElementById("resBdCp");
  const resBdLap = document.getElementById("resBdLap");
  const resBdRoute = document.getElementById("resBdRoute");
  const resBdTime = document.getElementById("resBdTime");
  const resBdClean = document.getElementById("resBdClean");
  const resCpPills = document.getElementById("resCpPills");
  const resNextBtn = document.getElementById("resNextBtn");
  const resReplayBtn = document.getElementById("resReplayBtn");
  const resMenuBtn = document.getElementById("resMenuBtn");
  const arenaSwitchBtns = Array.from(document.querySelectorAll(".switch-btn"));

  const canvas = document.getElementById("bgCanvas");
  const ctx = canvas.getContext("2d");
  const playBtn = document.getElementById("playBtn");
  const playBtnLabel = document.getElementById("playBtnLabel");
  const previewName = document.getElementById("previewName");
  const controlsBtn = document.getElementById("controlsBtn");
  const rulesBtn = document.getElementById("rulesBtn");
  const soundToggle = document.getElementById("soundToggle");
  const soundIconOn = document.getElementById("soundIconOn");
  const soundIconOff = document.getElementById("soundIconOff");
  const soundLabel = document.getElementById("soundLabel");
  const levelCards = Array.from(document.querySelectorAll(".level-card"));
  const medalCountEl = document.getElementById("medalCount");
  const bestTimeEl = document.getElementById("bestTimeValue");

  let inGameScreen = false;

  // Keep canvas stage strictly locked to 1280x720 (16:9) inside available viewport
  function fitCanvasStage() {
    if (!canvasStageWrap || !canvasStage || !window.WaterArena) return;
    const rect = canvasStageWrap.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const targetRatio = window.WaterArena.WIDTH / window.WaterArena.HEIGHT;
    let w = rect.width;
    let h = w / targetRatio;
    if (h > rect.height) {
      h = rect.height;
      w = h * targetRatio;
    }
    canvasStage.style.width = `${Math.floor(w)}px`;
    canvasStage.style.height = `${Math.floor(h)}px`;
  }

  function syncSoundUI() {
    soundToggle.setAttribute("aria-pressed", String(soundEnabled));
    soundToggle.title = soundEnabled ? "Sound: ON" : "Sound: OFF";
    soundLabel.textContent = soundEnabled ? "SFX ON" : "SFX OFF";
    soundIconOn.classList.toggle("hidden", !soundEnabled);
    soundIconOff.classList.toggle("hidden", soundEnabled);
    if (gameSoundToggle && gameSoundLabel) {
      gameSoundToggle.setAttribute("aria-pressed", String(soundEnabled));
      gameSoundLabel.textContent = soundEnabled ? "SFX ON" : "SFX OFF";
    }
  }

  function syncArenaHUD(levelId) {
    if (!window.WaterArena) return;
    const cfg = window.WaterArena.CONFIGS[levelId];
    if (!cfg) return;
    gameArenaKicker.textContent = cfg.subtitle;
    gameArenaTitle.textContent = cfg.name;
    if (startOverlayKicker) startOverlayKicker.textContent = cfg.subtitle;
    if (startOverlayTitle) startOverlayTitle.textContent = cfg.name;
    if (startOverlaySub) startOverlaySub.textContent = `Complete ${cfg.laps} laps before the ${cfg.timeLimit}s countdown ends.`;
    if (hudLevelBadge) {
      hudLevelBadge.textContent = levelId === 0 ? "TUT" : `L${levelId}`;
    }
    gameParGold.textContent = cfg.par.gold;
    gameParSilver.textContent = cfg.par.silver;
    gameParBronze.textContent = cfg.par.bronze;
    hudCanvasDims.textContent = `${window.WaterArena.WIDTH} × ${window.WaterArena.HEIGHT}`;
    arenaSwitchBtns.forEach((btn) => {
      btn.classList.toggle("is-active", Number(btn.dataset.arena) === levelId);
    });
  }

  function syncGameOverlays(stateName) {
    if (startOverlay) startOverlay.classList.toggle("hidden", stateName !== "start");
    if (pauseOverlay) pauseOverlay.classList.toggle("hidden", stateName !== "paused");
    if (loseOverlay) loseOverlay.classList.toggle("hidden", stateName !== "lost");
    if (stateName !== "won") hideResultsOverlay();
    if (pauseToggleBtn && pauseLabel) {
      const isP = stateName === "paused";
      pauseToggleBtn.setAttribute("aria-pressed", String(isP));
      pauseLabel.textContent = isP ? "RESUME" : "PAUSE";
    }
  }

  function setPausedUI(isPaused) {
    pauseOverlay.classList.toggle("hidden", !isPaused);
    pauseToggleBtn.setAttribute("aria-pressed", String(isPaused));
    pauseLabel.textContent = isPaused ? "RESUME" : "PAUSE";
  }

  function hideResultsOverlay() {
    if (resultsOverlay) resultsOverlay.classList.add("hidden");
  }

  function persistProgress(res) {
    if (!res) return;
    try {
      const saved = JSON.parse(localStorage.getItem("currentRacingProgress") || "{}");
      saved.levelRecords = saved.levelRecords || {};
      const key = String(res.levelId);
      const prev = saved.levelRecords[key] || {};
      const rank = { CLEAR: 0, BRONZE: 1, SILVER: 2, GOLD: 3 };
      const bestMedal = (rank[res.medal] || 0) >= (rank[prev.medal] || 0) ? res.medal : prev.medal;
      const bestTime = prev.bestTime ? Math.min(prev.bestTime, res.finishTime) : res.finishTime;
      const bestScore = prev.bestScore ? Math.max(prev.bestScore, res.breakdown.totalScore) : res.breakdown.totalScore;
      saved.levelRecords[key] = { medal: bestMedal, bestTime, bestScore };

      // Count total medals earned across all levels (1 medal for bronze/silver/gold)
      const medalSum = Object.values(saved.levelRecords).reduce((acc, rec) => {
        if (rec.medal === "GOLD") return acc + 3;
        if (rec.medal === "SILVER") return acc + 2;
        if (rec.medal === "BRONZE") return acc + 1;
        return acc;
      }, 0);
      saved.medals = Math.min(6, medalSum);
      const allTimes = Object.values(saved.levelRecords).map((r) => r.bestTime).filter(Boolean);
      if (allTimes.length) {
        saved.bestTime = formatTimer(Math.min(...allTimes));
      }
      localStorage.setItem("currentRacingProgress", JSON.stringify(saved));
      if (medalCountEl) medalCountEl.textContent = `${saved.medals} / 6`;
      if (bestTimeEl && saved.bestTime) bestTimeEl.textContent = saved.bestTime;
    } catch {
      // Ignore storage errors
    }
  }

  function showResultsOverlay(res) {
    if (!resultsOverlay || !res) return;
    if (resultsLevelLabel) resultsLevelLabel.textContent = res.levelId === 0 ? "TUTORIAL COMPLETE" : `LEVEL 0${res.levelId} COMPLETE`;
    if (resultsTitle) resultsTitle.textContent = res.levelName;
    if (resultsMedal) {
      resultsMedal.textContent = res.medal;
      resultsMedal.className = `results-medal is-${res.medal.toLowerCase()}`;
    }
    if (resTime) resTime.textContent = formatTimer(res.finishTime);
    if (resBestLap) resBestLap.textContent = res.bestLapTime ? `${res.bestLapTime.toFixed(1)}s` : "--";
    if (resTotalScore) resTotalScore.textContent = String(res.breakdown.totalScore);
    if (resRouteLabel) resRouteLabel.textContent = res.routeLabel;
    if (resRoutePct) resRoutePct.textContent = `${res.routeAccuracyPct}%`;
    if (resRouteFill) resRouteFill.style.width = `${res.routeAccuracyPct}%`;
    if (resTailwind) resTailwind.textContent = `${res.tailwindTime.toFixed(1)}s`;
    if (resCrossflow) resCrossflow.textContent = `${res.crossflowTime.toFixed(1)}s`;
    if (resBackflow) resBackflow.textContent = `${res.backflowTime.toFixed(1)}s`;
    if (resHits) resHits.textContent = String(res.collisionCount);
    if (resBdCp) resBdCp.textContent = `+${res.breakdown.checkpointScore}`;
    if (resBdLap) resBdLap.textContent = `+${res.breakdown.lapScore}`;
    if (resBdRoute) resBdRoute.textContent = `+${res.breakdown.routeBonus}`;
    if (resBdTime) resBdTime.textContent = `+${res.breakdown.timeBonus}`;
    if (resBdClean) resBdClean.textContent = `+${res.breakdown.cleanBonus}`;

    if (resCpPills) {
      resCpPills.innerHTML = "";
      (res.gateChoices || []).forEach((gc) => {
        const pill = document.createElement("span");
        pill.className = `cp-choice-pill ${gc.wasOptimal ? "is-opt" : ""}`;
        pill.textContent = `L${gc.lap}·CP${gc.number} ${gc.label}`;
        resCpPills.appendChild(pill);
      });
    }

    if (resNextBtn) {
      resNextBtn.textContent = res.levelId < 3 ? `NEXT: LEVEL ${res.levelId + 1} →` : "PLAY TUTORIAL";
    }
    resultsOverlay.classList.remove("hidden");
    persistProgress(res);
  }

  function openGameScreen(levelId) {
    if (!window.WaterArena) return;
    closeAllModals();
    hideResultsOverlay();
    selectLevel(levelId, true);
    inGameScreen = true;
    mainScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");
    syncArenaHUD(levelId);
    setPausedUI(false);
    fitCanvasStage();
    window.WaterArena.start(levelId);
    playUiTone(620, 0.09, "triangle", 0.055);
  }

  function returnToMenu() {
    if (!inGameScreen) return;
    inGameScreen = false;
    if (window.WaterArena) window.WaterArena.stop();
    setPausedUI(false);
    gameScreen.classList.add("hidden");
    mainScreen.classList.remove("hidden");
    playUiTone(380, 0.07, "sine", 0.04);
  }

  function formatTimer(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const tenths = Math.floor((seconds % 1) * 10);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${tenths}`;
  }

  function syncOverlayButtons(showVectors, showRoute) {
    if (toggleCurrentsBtn) {
      toggleCurrentsBtn.classList.toggle("is-toggled", Boolean(showVectors));
      toggleCurrentsBtn.setAttribute("aria-pressed", String(Boolean(showVectors)));
    }
    if (toggleRouteBtn) {
      toggleRouteBtn.classList.toggle("is-toggled", Boolean(showRoute));
      toggleRouteBtn.setAttribute("aria-pressed", String(Boolean(showRoute)));
    }
  }

  function syncTutorialUI(tut) {
    if (!tutorialCard) return;
    if (!tut || !tut.enabled || !tut.visible) {
      tutorialCard.classList.add("hidden");
      return;
    }
    tutorialCard.classList.remove("hidden");
    tutorialCard.classList.toggle("is-flash", Boolean(tut.stepFlash));

    if (tutorialDots && tut.completedSteps) {
      if (tutorialDots.childElementCount !== tut.totalSteps) {
        tutorialDots.innerHTML = "";
        for (let i = 0; i < tut.totalSteps; i++) {
          const d = document.createElement("span");
          d.className = "tutorial-dot";
          tutorialDots.appendChild(d);
        }
      }
      tut.completedSteps.forEach((done, i) => {
        const dot = tutorialDots.children[i];
        if (!dot) return;
        dot.classList.toggle("is-done", done);
        dot.classList.toggle("is-active", !tut.completed && i === tut.stepIndex);
      });
    }

    if (tut.completed) {
      if (tutorialStepBadge) tutorialStepBadge.textContent = "TUTORIAL COMPLETE";
      if (tutorialTitle) tutorialTitle.textContent = "You've Mastered Water Currents!";
      if (tutorialDesc) tutorialDesc.textContent = "You can read tailwinds, counter crossflows, dodge backflows, drift, and boost. Ready for Capacitor Lagoon?";
      if (tutorialHint) tutorialHint.textContent = "Press H anytime to toggle this panel.";
      if (tutorialKeys) tutorialKeys.innerHTML = "";
      if (tutorialCompleteActions) tutorialCompleteActions.classList.remove("hidden");
      tutorialCard.style.setProperty("--tut-accent", "#4cff9f");
    } else if (tut.current) {
      const c = tut.current;
      if (tutorialStepBadge) tutorialStepBadge.textContent = `LESSON ${tut.stepIndex + 1} / ${tut.totalSteps}`;
      if (tutorialTitle) tutorialTitle.textContent = c.title;
      if (tutorialDesc) tutorialDesc.textContent = c.instruction;
      if (tutorialHint) tutorialHint.textContent = c.hint;
      if (tutorialKeys) {
        tutorialKeys.innerHTML = (c.keys || []).map((k) => `<kbd>${k}</kbd>`).join(" ");
      }
      if (tutorialCompleteActions) tutorialCompleteActions.classList.add("hidden");
      tutorialCard.style.setProperty("--tut-accent", c.accent || "#00e5ff");
    }
  }

  // Continuous synthesized water movement sound scaled by boat speed
  function ensureWaterAudio() {
    if (!soundEnabled) return false;
    try {
      if (!audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return false;
        audioCtx = new AudioContextClass();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      if (!waterNoiseNode) {
        const bufferSize = audioCtx.sampleRate * 2;
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
        waterNoiseNode = audioCtx.createBufferSource();
        waterNoiseNode.buffer = buffer;
        waterNoiseNode.loop = true;

        waterFilterNode = audioCtx.createBiquadFilter();
        waterFilterNode.type = "bandpass";
        waterFilterNode.frequency.value = 340;
        waterFilterNode.Q.value = 0.85;

        waterGainNode = audioCtx.createGain();
        waterGainNode.gain.value = 0.0001;

        waterNoiseNode.connect(waterFilterNode);
        waterFilterNode.connect(waterGainNode);
        waterGainNode.connect(audioCtx.destination);
        waterNoiseNode.start();
      }
      return true;
    } catch {
      return false;
    }
  }

  function updateWaterAudio(snap) {
    if (!waterGainNode || !audioCtx) {
      if (soundEnabled && snap && snap.gameState === "playing" && snap.boat && snap.boat.speedKnots > 3) {
        ensureWaterAudio();
      }
      return;
    }
    const active = soundEnabled && inGameScreen && snap && snap.gameState === "playing" && !snap.paused;
    const speedRatio = snap && snap.boat ? Math.min(1, snap.boat.speedKnots / 75) : 0;
    const driftBoost = snap && snap.boat && snap.boat.drifting ? 0.015 : 0;
    const targetGain = active ? 0.004 + speedRatio * 0.028 + driftBoost : 0.0001;
    const targetFreq = 260 + speedRatio * 780 + (snap && snap.boat && snap.boat.boosting ? 260 : 0);
    const now = audioCtx.currentTime;
    waterGainNode.gain.setTargetAtTime(targetGain, now, 0.08);
    waterFilterNode.frequency.setTargetAtTime(targetFreq, now, 0.08);
  }

  function updateHudFromTelemetry(snap) {
    if (!snap) return;
    updateWaterAudio(snap);
    const cfg = window.WaterArena && window.WaterArena.CONFIGS ? window.WaterArena.CONFIGS[snap.levelId] : null;
    const limit = (cfg && cfg.timeLimit) || 90;
    const remaining = Math.max(0, limit - (snap.elapsed || 0));
    if (hudTimer) hudTimer.textContent = formatTimer(remaining);
    if (hudTimerPill) {
      hudTimerPill.classList.toggle("is-warn", remaining <= 20 && remaining > 10);
      hudTimerPill.classList.toggle("is-danger", remaining <= 10);
    }
    if (hudLevelBadge && typeof snap.levelId === "number") {
      hudLevelBadge.textContent = snap.levelId === 0 ? "TUT" : `L${snap.levelId}`;
    }
    syncOverlayButtons(snap.showCurrentVectors, snap.showOptimalRoute);
    syncTutorialUI(snap.tutorial);

    if (snap.route) {
      if (hudOptLap) hudOptLap.textContent = `${snap.route.optimalTime.toFixed(1)}s`;
      if (hudRouteSave) {
        const saved = snap.route.timeSaved;
        hudRouteSave.textContent = saved >= 0 ? `(-${saved.toFixed(1)}s)` : `(+${Math.abs(saved).toFixed(1)}s)`;
        hudRouteSave.classList.toggle("is-gain", saved > 0.2);
      }
    }

    if (snap.progress) {
      const pr = snap.progress;
      if (hudLap) hudLap.textContent = `${pr.lap} / ${pr.totalLaps}`;
      if (hudCp) hudCp.textContent = `${pr.checkpointsPassedLap} / ${pr.totalCheckpoints}`;
      if (hudScore) hudScore.textContent = `${pr.score}`;
      if (hudProgressFill) hudProgressFill.style.width = `${Math.round(pr.lapProgress * 100)}%`;
      if (hudProgressPct) hudProgressPct.textContent = `${Math.round(pr.overallProgress * 100)}%`;
      if (hudSavedCp) {
        hudSavedCp.textContent = pr.latestCheckpoint ? `SAVED: CP ${pr.latestCheckpoint.number}` : "SAVED: START";
      }
      if (hudProgressNodes && Array.isArray(pr.gateStates)) {
        if (hudProgressNodes.childElementCount !== pr.gateStates.length) {
          hudProgressNodes.innerHTML = "";
          pr.gateStates.forEach((g) => {
            const dot = document.createElement("span");
            dot.className = "cp-node";
            dot.textContent = String(g.number);
            hudProgressNodes.appendChild(dot);
          });
        }
        pr.gateStates.forEach((g, idx) => {
          const dot = hudProgressNodes.children[idx];
          if (!dot) return;
          dot.classList.toggle("is-passed", g.passed);
          dot.classList.toggle("is-next", g.isNext);
          dot.classList.toggle("is-saved", g.isSaved);
          dot.textContent = g.passed && !g.isNext ? "✓" : String(g.number);
        });
      }
    }

    if (!snap.boat) return;
    if (hudSpeed) hudSpeed.textContent = `${snap.boat.speedKnots} KTS`;
    if (hudCurrentVal) hudCurrentVal.textContent = `${snap.boat.currentPct}%`;
    if (hudCurrentFill) {
      hudCurrentFill.style.width = `${snap.boat.currentPct}%`;
      if (snap.boat.limpMode) {
        hudCurrentFill.style.background = "linear-gradient(90deg, #ff4d6d, #ff8fa3)";
      } else if (snap.boat.boosting) {
        hudCurrentFill.style.background = "linear-gradient(90deg, #ffffff, #00e5ff, #ffb300)";
      } else if (snap.boat.drifting) {
        hudCurrentFill.style.background = "linear-gradient(90deg, #00e5ff, #4cff9f)";
      } else {
        hudCurrentFill.style.background = "linear-gradient(90deg, var(--cyan), #7ef9ff 60%, var(--lime))";
      }
    }

    if (snap.boat.flow) {
      const f = snap.boat.flow;
      if (hudFlowArrow) {
        hudFlowArrow.style.transform = `rotate(${f.dirDeg}deg)`;
        hudFlowArrow.style.color =
          f.zoneType === "headwind"
            ? "#ff5a76"
            : f.zoneType === "cross"
              ? "#ffb300"
              : f.zoneType === "eddy"
                ? "#c084fc"
                : f.tierColor;
      }
      if (hudFlowVal) hudFlowVal.textContent = `${f.knots} KT`;
      if (hudFlowTier) {
        hudFlowTier.textContent = f.effect === "CALM" ? "CALM" : `${f.tier} · ${f.effect}`;
        hudFlowTier.style.color =
          f.effect === "AGAINST"
            ? "#ff5a76"
            : f.effect === "CROSS"
              ? "#ffb300"
              : f.effect === "WITH"
                ? "#4cff9f"
                : "#93a7c2";
      }
    }
  }

  function handleGameEvent(evt) {
    if (!evt) return;
    if (evt.type === "collision") {
      if (evt.kind === "arc") {
        playUiTone(190, 0.22, "sawtooth", 0.08);
        setTimeout(() => playUiTone(125, 0.16, "square", 0.05), 60);
      } else if (evt.kind === "hazard") {
        playUiTone(210, 0.14, "sawtooth", 0.075);
      } else if (evt.kind === "sprite") {
        playUiTone(280, 0.09, "triangle", 0.065);
      } else if (evt.kind === "obstacle") {
        playUiTone(165, 0.11, "triangle", 0.07);
      } else {
        playUiTone(140, 0.07, "sine", 0.045);
      }
    } else if (evt.type === "checkpoint") {
      playUiTone(evt.optimal ? 740 : 580, 0.09, "triangle", 0.06);
      if (evt.optimal) setTimeout(() => playUiTone(980, 0.11, "sine", 0.055), 70);
    } else if (evt.type === "lap") {
      playUiTone(523, 0.09, "triangle", 0.06);
      setTimeout(() => playUiTone(659, 0.1, "triangle", 0.06), 80);
      setTimeout(() => playUiTone(784, 0.14, "sine", 0.065), 160);
    } else if (evt.type === "finish") {
      playUiTone(523, 0.11, "triangle", 0.07);
      setTimeout(() => playUiTone(659, 0.11, "triangle", 0.07), 90);
      setTimeout(() => playUiTone(784, 0.11, "triangle", 0.07), 180);
      setTimeout(() => playUiTone(1046, 0.25, "sine", 0.075), 270);
      if (evt.results) showResultsOverlay(evt.results);
    } else if (evt.type === "lose") {
      playUiTone(280, 0.14, "sawtooth", 0.07);
      setTimeout(() => playUiTone(200, 0.18, "sawtooth", 0.07), 120);
      setTimeout(() => playUiTone(140, 0.28, "square", 0.05), 240);
      if (loseSummary && evt.progress) {
        loseSummary.textContent = `Lap ${evt.progress.lap}/${evt.progress.totalLaps} · Checkpoints ${evt.progress.checkpointsPassedLap}/${evt.progress.totalCheckpoints} · Score ${evt.progress.score}`;
      }
      if (loseOverlay) loseOverlay.classList.remove("hidden");
    } else if (evt.type === "chargePad") {
      playUiTone(640, 0.08, "sine", 0.05);
    } else if (evt.type === "respawn") {
      playUiTone(420, 0.08, "triangle", 0.05);
    } else if (evt.type === "tutorialStep") {
      playUiTone(620, 0.08, "sine", 0.055);
      setTimeout(() => playUiTone(820, 0.1, "triangle", 0.055), 75);
    } else if (evt.type === "tutorialComplete") {
      playUiTone(523, 0.1, "triangle", 0.065);
      setTimeout(() => playUiTone(659, 0.1, "triangle", 0.065), 80);
      setTimeout(() => playUiTone(784, 0.11, "triangle", 0.065), 160);
      setTimeout(() => playUiTone(1046, 0.22, "sine", 0.075), 250);
    }
  }

  if (window.WaterArena && gameCanvas) {
    window.WaterArena.init(gameCanvas, {
      levelId: selectedLevel,
      onStateChange: ({ paused, gameState }) => {
        if (inGameScreen) {
          if (gameState) syncGameOverlays(gameState);
          else setPausedUI(paused);
        }
      },
      onHudUpdate: updateHudFromTelemetry,
      onEvent: handleGameEvent,
    });
    if (window.ResizeObserver && canvasStageWrap) {
      new ResizeObserver(fitCanvasStage).observe(canvasStageWrap);
    }
  }

  // Load saved progress if present
  try {
    const saved = JSON.parse(localStorage.getItem("currentRacingProgress") || "{}");
    if (typeof saved.medals === "number") {
      medalCountEl.textContent = `${saved.medals} / 6`;
    }
    if (typeof saved.bestTime === "string") {
      bestTimeEl.textContent = saved.bestTime;
    }
  } catch {
    // Ignore storage errors
  }

  // Synthesized subtle UI audio (no external assets)
  function playUiTone(freq = 520, duration = 0.06, type = "triangle", gainPeak = 0.045) {
    if (!soundEnabled) return;
    try {
      if (!audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;
        audioCtx = new AudioContextClass();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.25, audioCtx.currentTime + duration);
      gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
      gain.gain.linearRampToValueAtTime(gainPeak, audioCtx.currentTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration + 0.01);
    } catch {
      // Ignore audio errors
    }
  }

  // Modals
  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    closeAllModals();
    el.classList.remove("hidden");
    playUiTone(460, 0.07, "sine", 0.04);
  }

  function closeAllModals() {
    document.querySelectorAll(".modal").forEach((m) => m.classList.add("hidden"));
  }

  function hasOpenModal() {
    return Array.from(document.querySelectorAll(".modal")).some((m) => !m.classList.contains("hidden"));
  }

  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => {
      closeAllModals();
      playUiTone(340, 0.05, "sine", 0.03);
    });
  });

  // Level Selection
  function selectLevel(id, silent = false) {
    if (!LEVELS[id]) return;
    selectedLevel = id;
    const cfg = LEVELS[id];

    levelCards.forEach((card) => {
      const active = Number(card.dataset.level) === id;
      card.classList.toggle("is-selected", active);
      card.setAttribute("aria-pressed", String(active));
    });

    playBtnLabel.textContent = cfg.playLabel;
    previewName.textContent = cfg.previewLabel;
    if (!silent) playUiTone(id === 1 ? 520 : 420, 0.07, "triangle", 0.05);
    rebuildTrackCache();
  }

  levelCards.forEach((card) => {
    card.addEventListener("click", () => selectLevel(Number(card.dataset.level)));
  });

  playBtn.addEventListener("click", () => {
    openGameScreen(selectedLevel);
  });

  backToMenuBtn.addEventListener("click", returnToMenu);
  pauseMenuBtn.addEventListener("click", returnToMenu);
  if (restartBtn) {
    restartBtn.addEventListener("click", () => {
      if (!window.WaterArena) return;
      hideResultsOverlay();
      window.WaterArena.fullRestart();
      playUiTone(560, 0.08, "triangle", 0.05);
    });
  }
  if (pauseRestartBtn) {
    pauseRestartBtn.addEventListener("click", () => {
      if (!window.WaterArena) return;
      hideResultsOverlay();
      window.WaterArena.fullRestart();
      playUiTone(560, 0.08, "triangle", 0.05);
    });
  }
  if (startMenuBtn) startMenuBtn.addEventListener("click", returnToMenu);
  if (loseMenuBtn) loseMenuBtn.addEventListener("click", returnToMenu);

  if (startRaceBtn) {
    startRaceBtn.addEventListener("click", () => {
      if (!window.WaterArena) return;
      window.WaterArena.beginRace();
      playUiTone(660, 0.1, "triangle", 0.06);
    });
  }

  if (loseRetryBtn) {
    loseRetryBtn.addEventListener("click", () => {
      if (!window.WaterArena) return;
      window.WaterArena.fullRestart();
      playUiTone(560, 0.08, "triangle", 0.05);
    });
  }

  pauseToggleBtn.addEventListener("click", () => {
    if (!window.WaterArena || !inGameScreen) return;
    const nowPaused = window.WaterArena.togglePause();
    playUiTone(nowPaused ? 320 : 540, 0.06, "sine", 0.04);
  });

  resumeBtn.addEventListener("click", () => {
    if (!window.WaterArena || !inGameScreen || !window.WaterArena.isPaused()) return;
    window.WaterArena.togglePause();
    playUiTone(540, 0.06, "sine", 0.04);
  });

  arenaSwitchBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.arena);
      selectLevel(id, true);
      if (window.WaterArena) {
        window.WaterArena.setLevel(id);
        syncArenaHUD(id);
      }
      playUiTone(id === 1 ? 520 : 420, 0.07, "triangle", 0.05);
    });
  });

  controlsBtn.addEventListener("click", () => openModal("controlsModal"));
  rulesBtn.addEventListener("click", () => openModal("rulesModal"));

  function toggleSound() {
    soundEnabled = !soundEnabled;
    syncSoundUI();
    if (soundEnabled) playUiTone(640, 0.07, "sine", 0.045);
  }

  soundToggle.addEventListener("click", toggleSound);
  if (gameSoundToggle) gameSoundToggle.addEventListener("click", toggleSound);

  if (toggleCurrentsBtn) {
    toggleCurrentsBtn.addEventListener("click", () => {
      if (!window.WaterArena) return;
      const on = window.WaterArena.toggleCurrentVectors();
      syncOverlayButtons(on, window.WaterArena.isOptimalRouteVisible());
      playUiTone(on ? 580 : 340, 0.06, "sine", 0.04);
    });
  }

  if (toggleRouteBtn) {
    toggleRouteBtn.addEventListener("click", () => {
      if (!window.WaterArena) return;
      const on = window.WaterArena.toggleOptimalRoute();
      syncOverlayButtons(window.WaterArena.isCurrentVectorsVisible(), on);
      playUiTone(on ? 660 : 360, 0.06, "triangle", 0.04);
    });
  }

  if (tutorialHideBtn) {
    tutorialHideBtn.addEventListener("click", () => {
      if (!window.WaterArena) return;
      window.WaterArena.skipTutorial();
      playUiTone(360, 0.05, "sine", 0.035);
    });
  }

  if (tutorialKeepPracticingBtn) {
    tutorialKeepPracticingBtn.addEventListener("click", () => {
      if (!window.WaterArena) return;
      window.WaterArena.skipTutorial();
      playUiTone(460, 0.06, "sine", 0.04);
    });
  }

  if (tutorialNextLevelBtn) {
    tutorialNextLevelBtn.addEventListener("click", () => {
      hideResultsOverlay();
      selectLevel(1, true);
      if (window.WaterArena) {
        window.WaterArena.setLevel(1);
        syncArenaHUD(1);
      }
      playUiTone(660, 0.09, "triangle", 0.055);
    });
  }

  if (resNextBtn) {
    resNextBtn.addEventListener("click", () => {
      const nextId = selectedLevel < 3 ? selectedLevel + 1 : 0;
      hideResultsOverlay();
      selectLevel(nextId, true);
      if (window.WaterArena) {
        window.WaterArena.setLevel(nextId);
        syncArenaHUD(nextId);
      }
      playUiTone(660, 0.09, "triangle", 0.055);
    });
  }

  if (resReplayBtn) {
    resReplayBtn.addEventListener("click", () => {
      hideResultsOverlay();
      if (window.WaterArena) window.WaterArena.fullRestart();
      playUiTone(560, 0.08, "triangle", 0.05);
    });
  }

  if (resMenuBtn) {
    resMenuBtn.addEventListener("click", () => {
      hideResultsOverlay();
      returnToMenu();
    });
  }

  // Map keyboard inputs to player boat driving actions
  function mapKeyToBoatAction(e) {
    switch (e.code) {
      case "KeyW":
      case "ArrowUp":
        return "up";
      case "KeyS":
      case "ArrowDown":
        return "down";
      case "KeyA":
      case "ArrowLeft":
        return "left";
      case "KeyD":
      case "ArrowRight":
        return "right";
      case "ShiftLeft":
      case "ShiftRight":
      case "KeyC":
        return "drift";
      case "Space":
      case "KeyX":
        return "boost";
      default:
        return null;
    }
  }

  // Keyboard shortcuts
  window.addEventListener("keydown", (e) => {
    if (inGameScreen) {
      if (window.WaterArena && window.WaterArena.getGameState && window.WaterArena.getGameState() === "start") {
        if (e.key === "Enter" || e.code === "Space") {
          e.preventDefault();
          window.WaterArena.beginRace();
          playUiTone(660, 0.1, "triangle", 0.06);
          return;
        }
      }
      const action = mapKeyToBoatAction(e);
      if (action && window.WaterArena) {
        if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
          e.preventDefault();
        }
        if (!window.WaterArena.isPaused()) {
          window.WaterArena.setPlayerInput(action, true);
        }
        return;
      }
      if (e.key === "Escape") {
        returnToMenu();
      } else if (e.key.toLowerCase() === "p") {
        if (window.WaterArena) {
          const nowPaused = window.WaterArena.togglePause();
          playUiTone(nowPaused ? 320 : 540, 0.06, "sine", 0.04);
        }
      } else if (e.key.toLowerCase() === "r") {
        if (window.WaterArena) {
          if (e.shiftKey) {
            window.WaterArena.fullRestart();
            playUiTone(560, 0.08, "triangle", 0.05);
          } else {
            window.WaterArena.resetPlayer();
            playUiTone(480, 0.06, "triangle", 0.04);
          }
        }
      } else if (e.key.toLowerCase() === "v") {
        if (window.WaterArena) {
          const on = window.WaterArena.toggleCurrentVectors();
          syncOverlayButtons(on, window.WaterArena.isOptimalRouteVisible());
          playUiTone(on ? 580 : 340, 0.05, "sine", 0.035);
        }
      } else if (e.key.toLowerCase() === "o") {
        if (window.WaterArena) {
          const on = window.WaterArena.toggleOptimalRoute();
          syncOverlayButtons(window.WaterArena.isCurrentVectorsVisible(), on);
          playUiTone(on ? 660 : 360, 0.05, "triangle", 0.035);
        }
      } else if (e.key.toLowerCase() === "h") {
        if (window.WaterArena) {
          const on = window.WaterArena.toggleTutorial();
          playUiTone(on ? 540 : 340, 0.05, "sine", 0.035);
        }
      } else if (e.key === "0" || e.key.toLowerCase() === "t" || e.key === "1" || e.key === "2" || e.key === "3") {
        const id = e.key === "0" || e.key.toLowerCase() === "t" ? 0 : Number(e.key);
        selectLevel(id, true);
        if (window.WaterArena) {
          window.WaterArena.setLevel(id);
          syncArenaHUD(id);
        }
        playUiTone(id === 0 ? 580 : id === 1 ? 520 : id === 2 ? 420 : 340, 0.07, "triangle", 0.05);
      }
      return;
    }

    if (e.key === "Escape" && hasOpenModal()) {
      closeAllModals();
      playUiTone(340, 0.05, "sine", 0.03);
      return;
    }
    if (hasOpenModal()) return;
    if (e.key === "0" || e.key.toLowerCase() === "t") selectLevel(0);
    if (e.key === "1") selectLevel(1);
    if (e.key === "2") selectLevel(2);
    if (e.key === "3") selectLevel(3);
    if (e.key === "Enter") {
      if (document.activeElement === document.body) playBtn.click();
    }
  });

  window.addEventListener("keyup", (e) => {
    const action = mapKeyToBoatAction(e);
    if (action && window.WaterArena) {
      window.WaterArena.setPlayerInput(action, false);
    }
  });

  window.addEventListener("blur", () => {
    if (window.WaterArena) window.WaterArena.clearPlayerInput();
  });

  // ==========================================================
  // Live Animated Circuit Preview Canvas
  // ==========================================================
  let width = 0;
  let height = 0;
  let dpr = 1;
  let sampledTrack = [];
  let racers = [];
  let sparks = [];
  let lastTime = performance.now();

  function catmullRom(p0, p1, p2, p3, t) {
    const t2 = t * t;
    const t3 = t2 * t;
    return [
      0.5 *
        (2 * p1[0] +
          (-p0[0] + p2[0]) * t +
          (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
          (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
      0.5 *
        (2 * p1[1] +
          (-p0[1] + p2[1]) * t +
          (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
          (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
    ];
  }

  function buildClosedSpline(points, stepsPerSeg = 18) {
    const n = points.length;
    const out = [];
    for (let i = 0; i < n; i++) {
      const p0 = points[(i - 1 + n) % n];
      const p1 = points[i];
      const p2 = points[(i + 1) % n];
      const p3 = points[(i + 2) % n];
      for (let s = 0; s < stepsPerSeg; s++) {
        const pt = catmullRom(p0, p1, p2, p3, s / stepsPerSeg);
        out.push({ x: pt[0] * width, y: pt[1] * height });
      }
    }
    return out;
  }

  function sampleAt(u) {
    const len = sampledTrack.length;
    if (!len) return { x: 0, y: 0, angle: 0, nx: 0, ny: 0 };
    const norm = ((u % 1) + 1) % 1;
    const f = norm * len;
    const i0 = Math.floor(f) % len;
    const i1 = (i0 + 1) % len;
    const frac = f - Math.floor(f);
    const a = sampledTrack[i0];
    const b = sampledTrack[i1];
    const x = a.x + (b.x - a.x) * frac;
    const y = a.y + (b.y - a.y) * frac;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const angle = Math.atan2(dy, dx);
    const mag = Math.hypot(dx, dy) || 1;
    return { x, y, angle, nx: -dy / mag, ny: dx / mag };
  }

  function rebuildTrackCache() {
    const cfg = LEVELS[selectedLevel];
    sampledTrack = buildClosedSpline(cfg.points, 20);
    racers = cfg.theme.racers.map((color, idx) => ({
      u: (idx * 0.14 + 0.05) % 1,
      speed: 0.068 + idx * 0.006 + (idx === 0 ? 0.008 : 0),
      lane: (idx % 2 === 0 ? -1 : 1) * (cfg.trackWidth * 0.19),
      color,
      trail: [],
    }));
    sparks = [];
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    rebuildTrackCache();
  }

  function drawGrid(theme, time) {
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, theme.bgTop);
    grad.addColorStop(1, theme.bgBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    const step = 48;
    const driftX = (time * 10) % step;
    const driftY = (time * 6) % step;

    ctx.strokeStyle = theme.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = -step; x <= width + step; x += step) {
      ctx.moveTo(x + driftX, 0);
      ctx.lineTo(x + driftX, height);
    }
    for (let y = -step; y <= height + step; y += step) {
      ctx.moveTo(0, y + driftY);
      ctx.lineTo(width, y + driftY);
    }
    ctx.stroke();
  }

  function traceTrackPath() {
    if (!sampledTrack.length) return;
    ctx.beginPath();
    ctx.moveTo(sampledTrack[0].x, sampledTrack[0].y);
    for (let i = 1; i < sampledTrack.length; i++) {
      ctx.lineTo(sampledTrack[i].x, sampledTrack[i].y);
    }
    ctx.closePath();
  }

  function drawTrack(cfg, time) {
    const tw = cfg.trackWidth * (Math.min(width, 1400) / 1280);
    const { theme } = cfg;

    // Outer ambient glow
    ctx.save();
    traceTrackPath();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.strokeStyle = theme.currentGlow;
    ctx.lineWidth = tw + 22;
    ctx.globalAlpha = 0.16;
    ctx.stroke();
    ctx.restore();

    // Shoulder / barrier rim
    traceTrackPath();
    ctx.lineJoin = "round";
    ctx.strokeStyle = theme.roadEdge;
    ctx.lineWidth = tw + 10;
    ctx.stroke();

    // Main asphalt surface
    traceTrackPath();
    ctx.strokeStyle = theme.road;
    ctx.lineWidth = tw;
    ctx.stroke();

    // Animated dashed centerline
    ctx.save();
    traceTrackPath();
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.lineWidth = 2;
    ctx.setLineDash([14, 18]);
    ctx.lineDashOffset = -time * 42;
    ctx.stroke();
    ctx.restore();

    // Live Current Lane highlight
    if (cfg.liveLane) {
      const start = Math.floor(cfg.liveLane.start * sampledTrack.length);
      const end = Math.floor(cfg.liveLane.end * sampledTrack.length);
      ctx.save();
      ctx.beginPath();
      for (let i = start; i <= end; i++) {
        const s = sampleAt(i / sampledTrack.length);
        const lx = s.x + s.nx * (tw * 0.28);
        const ly = s.y + s.ny * (tw * 0.28);
        if (i === start) ctx.moveTo(lx, ly);
        else ctx.lineTo(lx, ly);
      }
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 9;
      ctx.lineCap = "round";
      ctx.shadowColor = theme.accent;
      ctx.shadowBlur = 18;
      ctx.globalAlpha = 0.65 + Math.sin(time * 5) * 0.2;
      ctx.stroke();
      ctx.restore();
    }

    // Charge Pads
    cfg.chargePads.forEach((u, idx) => {
      const s = sampleAt(u);
      const pulse = 0.65 + 0.35 * Math.sin(time * 4.5 + idx * 1.3);
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);
      ctx.fillStyle = `rgba(0, 229, 255, ${0.22 + pulse * 0.26})`;
      ctx.strokeStyle = "#7cf7ff";
      ctx.lineWidth = 2;
      ctx.shadowColor = "#00e5ff";
      ctx.shadowBlur = 14;
      ctx.fillRect(-14, -tw * 0.36, 28, tw * 0.72);
      ctx.strokeRect(-14, -tw * 0.36, 28, tw * 0.72);

      // Chevron inside pad
      ctx.beginPath();
      ctx.moveTo(-5, -8);
      ctx.lineTo(5, 0);
      ctx.lineTo(-5, 8);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    });

    // Alternating Arc Gates (Level 2)
    cfg.arcGates.forEach((u, idx) => {
      const s = sampleAt(u);
      const cycle = (time * 0.8 + idx * 0.7) % 2.5;
      const isHot = cycle > 1.35;
      const isWarning = cycle > 0.85 && cycle <= 1.35;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);
      if (isHot || isWarning) {
        ctx.beginPath();
        ctx.moveTo(0, -tw * 0.48);
        if (isHot) {
          for (let y = -tw * 0.35; y < tw * 0.45; y += 9) {
            ctx.lineTo((Math.random() - 0.5) * 9, y);
          }
        }
        ctx.lineTo(0, tw * 0.48);
        ctx.strokeStyle = isHot ? "#ff4d6d" : "rgba(255, 179, 0, 0.75)";
        ctx.lineWidth = isHot ? 3.5 : 2;
        ctx.shadowColor = isHot ? "#ff4d6d" : "#ffb300";
        ctx.shadowBlur = isHot ? 18 : 8;
        ctx.stroke();
      }
      // Pylon caps
      ctx.fillStyle = "#ffe29a";
      ctx.beginPath();
      ctx.arc(0, -tw * 0.52, 4.5, 0, Math.PI * 2);
      ctx.arc(0, tw * 0.52, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Start / Finish line
    const sf = sampleAt(0);
    ctx.save();
    ctx.translate(sf.x, sf.y);
    ctx.rotate(sf.angle);
    const cells = 8;
    const cellH = tw / cells;
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < cells; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? "rgba(255,255,255,0.9)" : "rgba(10,16,28,0.9)";
        ctx.fillRect(-7 + r * 7, -tw / 2 + c * cellH, 7, cellH);
      }
    }
    ctx.restore();
  }

  function updateAndDrawRacers(dt) {
    const scale = Math.min(width, 1400) / 1280;
    racers.forEach((r) => {
      r.u = (r.u + r.speed * dt) % 1;
      const s = sampleAt(r.u);
      const x = s.x + s.nx * r.lane * scale;
      const y = s.y + s.ny * r.lane * scale;

      r.trail.push({ x, y });
      if (r.trail.length > 26) r.trail.shift();

      if (Math.random() < 0.35) {
        sparks.push({
          x,
          y,
          vx: -Math.cos(s.angle) * (40 + Math.random() * 60) + (Math.random() - 0.5) * 40,
          vy: -Math.sin(s.angle) * (40 + Math.random() * 60) + (Math.random() - 0.5) * 40,
          life: 0.32 + Math.random() * 0.25,
          maxLife: 0.57,
          color: r.color,
        });
      }

      // Draw light trail
      for (let i = 1; i < r.trail.length; i++) {
        const a = r.trail[i - 1];
        const b = r.trail[i];
        const alpha = (i / r.trail.length) * 0.55;
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = (i / r.trail.length) * 6;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Draw electric craft body
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(s.angle);
      ctx.shadowColor = r.color;
      ctx.shadowBlur = 16;
      ctx.fillStyle = r.color;
      ctx.beginPath();
      ctx.moveTo(14 * scale, 0);
      ctx.lineTo(-9 * scale, -7 * scale);
      ctx.lineTo(-5 * scale, 0);
      ctx.lineTo(-9 * scale, 7 * scale);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(3 * scale, 0, 2.3 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.life -= dt;
      if (p.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);
    }
    ctx.globalAlpha = 1;
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const t = now / 1000;
    const cfg = LEVELS[selectedLevel];

    drawGrid(cfg.theme, t);
    drawTrack(cfg, t);
    updateAndDrawRacers(dt);

    requestAnimationFrame(frame);
  }

  window.addEventListener("resize", resize);
  resize();
  selectLevel(1, true);
  requestAnimationFrame(frame);
})();
