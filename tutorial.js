(() => {
  "use strict";

  const STEPS = [
    {
      id: "drive",
      title: "1. Drive & Feel the Water",
      instruction: "Hold W or ↑ to accelerate. Even idle, gentle currents slowly drift your hull.",
      hint: "Watch the cyan arrows — they show water flow direction.",
      keys: ["W / ↑"],
      accent: "#00e5ff",
      targetU: 0.08,
      targetLat: 0,
    },
    {
      id: "tailwind",
      title: "2. Ride the Tailwind",
      instruction: "Stay inside the green TAILWIND arrows ahead for a free speed boost!",
      hint: "Riding WITH the current adds its speed directly to yours.",
      keys: ["A / D"],
      accent: "#4cff9f",
      targetU: 0.27,
      targetLat: 0,
    },
    {
      id: "drift",
      title: "3. Drift to Recharge",
      instruction: "Hold SHIFT while steering through the curve to drift and recharge Current.",
      hint: "Drifting builds +12% Current per second for Overdrive Boost.",
      keys: ["SHIFT", "A / D"],
      accent: "#7cf9ff",
      targetU: 0.39,
      targetLat: 0,
    },
    {
      id: "crossflow",
      title: "4. Counter a Crossflow",
      instruction: "Amber CROSSFLOW pushes sideways! Steer gently against the arrows to hold your line.",
      hint: "Point your bow slightly into the flow to crab straight ahead.",
      keys: ["A / D"],
      accent: "#ffb300",
      targetU: 0.52,
      targetLat: 0,
    },
    {
      id: "backflow",
      title: "5. Dodge the Backflow",
      instruction: "Red BACKFLOW slows you down! Follow the golden route into the clear outer lane.",
      hint: "Use the FLOW compass & golden line to spot the fastest path.",
      keys: ["O", "A / D"],
      accent: "#ff5a76",
      targetU: 0.78,
      targetLat: 0.5,
    },
    {
      id: "boost",
      title: "6. Boost & Finish the Lap",
      instruction: "Press SPACE to trigger Overdrive Boost and cross the checkered finish gate!",
      hint: "You need ≥15% Current to boost — recharge on pads or by drifting.",
      keys: ["SPACE"],
      accent: "#ffd56b",
      targetU: 0.02,
      targetLat: 0,
    },
  ];

  function createCoach(cfg, sampleTrackFn) {
    const enabled = Boolean(cfg && cfg.isTutorial);
    const halfW = ((cfg && cfg.trackWidth) || 132) * 0.5;
    const guides = (cfg && cfg.tutorialGuides) || [];

    const state = {
      enabled,
      visible: enabled,
      stepIndex: 0,
      completed: false,
      completedSteps: new Array(STEPS.length).fill(false),
      distDriven: 0,
      tailwindTime: 0,
      driftTime: 0,
      crossflowTime: 0,
      backflowDodgeTime: 0,
      boostUsed: false,
      stepFlash: 0,
      prevPos: null,
      startedLap: 1,
      lastAdvanceTime: 0,
      toastText: null,
      toastTimer: 0,
    };

    function advance(idx, elapsed, checkpointSys, fx, onEvent, rewardCurrent = 15, rewardScore = 250) {
      if (state.completedSteps[idx]) return;
      state.completedSteps[idx] = true;
      state.stepFlash = 1.0;
      state.lastAdvanceTime = elapsed;
      state.toastText = `✓ ${STEPS[idx].title.replace(/^\d+\.\s*/, "")} MASTERED!`;
      state.toastTimer = 1.9;

      if (checkpointSys && checkpointSys.state) {
        checkpointSys.state.score += rewardScore;
      }
      if (fx) {
        fx.spawnPopup(
          state.prevPos ? state.prevPos.x : 640,
          (state.prevPos ? state.prevPos.y : 360) - 34,
          `LESSON CLEAR +${rewardCurrent}%`,
          "#4cff9f",
          1.15
        );
      }

      // Move to next incomplete step
      const next = state.completedSteps.findIndex((done, i) => !done && i > idx);
      if (next !== -1) {
        state.stepIndex = next;
      } else {
        const anyLeft = state.completedSteps.findIndex((done) => !done);
        if (anyLeft !== -1) {
          state.stepIndex = anyLeft;
        } else {
          state.completed = true;
          state.stepIndex = STEPS.length;
          state.toastText = "TUTORIAL COMPLETE! READY FOR LEVEL 1";
          state.toastTimer = 4.0;
          if (onEvent) onEvent({ type: "tutorialComplete" });
          return;
        }
      }

      if (onEvent) onEvent({ type: "tutorialStep", step: idx + 1, id: STEPS[idx].id });
    }

    function update(dt, player, elapsed, currentField, checkpointSys, fx, onEvent) {
      if (!state.enabled || !player) return;

      if (state.stepFlash > 0) state.stepFlash = Math.max(0, state.stepFlash - dt * 2.2);
      if (state.toastTimer > 0) {
        state.toastTimer = Math.max(0, state.toastTimer - dt);
        if (state.toastTimer === 0) state.toastText = null;
      }

      if (state.prevPos) {
        const d = Math.hypot(player.x - state.prevPos.x, player.y - state.prevPos.y);
        if (d < 90 && player.hasMoved) state.distDriven += d;
      }
      state.prevPos = { x: player.x, y: player.y };

      if (state.completed) return;

      const cur = player.currentFlow || { zoneType: "ambient", speed: 0 };
      const proj =
        currentField && typeof currentField.projectPoint === "function"
          ? currentField.projectPoint(player.x, player.y)
          : { u: 0, signedDist: 0 };
      const latNorm = proj.signedDist / halfW;

      // Track live skill counters regardless of order so fast learners aren't punished
      if (cur.zoneType === "tailwind" || cur.zoneType === "surge") {
        state.tailwindTime += dt;
      }
      if (player.drifting) {
        state.driftTime += dt;
      }
      if (cur.zoneType === "cross") {
        state.crossflowTime += dt;
      }
      if (proj.u >= 0.68 && proj.u <= 0.88 && latNorm > 0.06) {
        state.backflowDodgeTime += dt;
      }
      if (player.boosting) {
        state.boostUsed = true;
      }

      const activeStep = STEPS[state.stepIndex];
      if (!activeStep) return;

      const applyReward = (amt) => {
        player.current = Math.min(100, player.current + amt);
      };

      switch (activeStep.id) {
        case "drive":
          if (state.distDriven >= 135) {
            applyReward(10);
            advance(0, elapsed, checkpointSys, fx, onEvent, 10, 150);
          }
          break;
        case "tailwind":
          if (state.tailwindTime >= 0.75) {
            applyReward(15);
            advance(1, elapsed, checkpointSys, fx, onEvent, 15, 250);
          }
          break;
        case "drift":
          if (state.driftTime >= 0.45) {
            applyReward(18);
            advance(2, elapsed, checkpointSys, fx, onEvent, 18, 250);
          }
          break;
        case "crossflow":
          if (state.crossflowTime >= 0.65) {
            applyReward(15);
            advance(3, elapsed, checkpointSys, fx, onEvent, 15, 250);
          }
          break;
        case "backflow":
          if (state.backflowDodgeTime >= 0.55) {
            applyReward(18);
            advance(4, elapsed, checkpointSys, fx, onEvent, 18, 300);
          }
          break;
        case "boost": {
          const finishedLap = checkpointSys && checkpointSys.state && (checkpointSys.state.lap >= 2 || checkpointSys.state.raceComplete);
          if ((state.boostUsed && finishedLap) || (checkpointSys && checkpointSys.state && checkpointSys.state.raceComplete)) {
            applyReward(25);
            advance(5, elapsed, checkpointSys, fx, onEvent, 25, 500);
          }
          break;
        }
        default:
          break;
      }
    }

    // Soft painted water-surface lesson labels inside Breeze Cove
    function renderWaterGuides(ctx, t) {
      if (!state.enabled || !guides.length || typeof sampleTrackFn !== "function") return;
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "800 10.5px Bahnschrift, Segoe UI, sans-serif";

      guides.forEach((g, idx) => {
        const s = sampleTrackFn(g.u);
        const latOffset = (g.lat || 0) * halfW;
        const x = s.x + s.nx * latOffset;
        const y = s.y + s.ny * latOffset;
        const pulse = 0.5 + 0.5 * Math.sin(t * 2.8 + idx * 0.9);
        const isCurrent = STEPS[state.stepIndex] && STEPS[state.stepIndex].id === g.stepId;

        ctx.save();
        ctx.translate(x, y);
        const label = g.text;
        const w = ctx.measureText(label).width + 16;

        ctx.fillStyle = isCurrent ? "rgba(4, 22, 34, 0.84)" : "rgba(4, 20, 32, 0.52)";
        ctx.strokeStyle = g.color || "#00e5ff";
        ctx.globalAlpha = isCurrent ? 0.88 + pulse * 0.12 : 0.48;
        ctx.lineWidth = isCurrent ? 2 : 1.1;
        ctx.beginPath();
        ctx.roundRect(-w * 0.5, -10.5, w, 21, 7);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = g.color || "#e0fbff";
        ctx.fillText(label, 0, 0.5);
        ctx.restore();
      });

      // Highlight pulsing beacon ring on current lesson target zone
      const activeStep = STEPS[state.stepIndex];
      if (activeStep && !state.completed && typeof activeStep.targetU === "number") {
        const ts = sampleTrackFn(activeStep.targetU);
        const tx = ts.x + ts.nx * (activeStep.targetLat || 0) * halfW;
        const ty = ts.y + ts.ny * (activeStep.targetLat || 0) * halfW;
        const r = 18 + Math.sin(t * 4.5) * 6;
        ctx.strokeStyle = activeStep.accent;
        ctx.globalAlpha = 0.5 + 0.3 * Math.sin(t * 4.5);
        ctx.lineWidth = 2.4;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.arc(tx, ty, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.restore();
    }

    function toggleVisible() {
      state.visible = !state.visible;
      return state.visible;
    }

    function skip() {
      state.visible = false;
    }

    function reset() {
      state.stepIndex = 0;
      state.completed = false;
      state.completedSteps = new Array(STEPS.length).fill(false);
      state.distDriven = 0;
      state.tailwindTime = 0;
      state.driftTime = 0;
      state.crossflowTime = 0;
      state.backflowDodgeTime = 0;
      state.boostUsed = false;
      state.stepFlash = 0;
      state.prevPos = null;
      state.toastText = null;
      state.toastTimer = 0;
      state.visible = state.enabled;
    }

    function getSnapshot() {
      if (!state.enabled) return null;
      const doneCount = state.completedSteps.filter(Boolean).length;
      const current = state.completed ? null : STEPS[state.stepIndex];
      return {
        enabled: true,
        visible: state.visible,
        completed: state.completed,
        doneCount,
        totalSteps: STEPS.length,
        stepIndex: state.stepIndex,
        current,
        completedSteps: state.completedSteps.slice(),
        toastText: state.toastText,
        stepFlash: state.stepFlash > 0.05,
      };
    }

    return {
      state,
      update,
      renderWaterGuides,
      toggleVisible,
      skip,
      reset,
      getSnapshot,
    };
  }

  window.TutorialCoach = {
    STEPS,
    createCoach,
  };
})();
