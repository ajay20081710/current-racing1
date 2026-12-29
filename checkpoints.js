(() => {
  "use strict";

  const DEFAULT_CHECKPOINT_US = [0.16, 0.31, 0.46, 0.62, 0.77, 0.9];

  function normalizeU(u) {
    return ((u % 1) + 1) % 1;
  }

  function storageKey(levelId) {
    return `currentRacingCheckpoint_L${levelId}`;
  }

  function loadSavedCheckpoint(levelId) {
    try {
      const raw = localStorage.getItem(storageKey(levelId));
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (typeof parsed.x === "number" && typeof parsed.y === "number" && typeof parsed.angle === "number") {
        return parsed;
      }
    } catch {
      // Ignore storage access errors
    }
    return null;
  }

  function persistCheckpoint(levelId, data) {
    try {
      if (!data) localStorage.removeItem(storageKey(levelId));
      else localStorage.setItem(storageKey(levelId), JSON.stringify(data));
    } catch {
      // Ignore quota/storage errors
    }
  }

  function segmentsIntersect(ax, ay, bx, by, cx, cy, dx, dy) {
    const rX = bx - ax;
    const rY = by - ay;
    const sX = dx - cx;
    const sY = dy - cy;
    const denom = rX * sY - rY * sX;
    if (Math.abs(denom) < 1e-6) return false;
    const u = ((cx - ax) * rY - (cy - ay) * rX) / denom;
    const t = ((cx - ax) * sY - (cy - ay) * sX) / denom;
    return t >= 0 && t <= 1 && u >= 0 && u <= 1;
  }

  function pointToSegmentDist(px, py, ax, ay, bx, by) {
    const abx = bx - ax;
    const aby = by - ay;
    const lenSq = abx * abx + aby * aby || 1;
    const t = Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / lenSq));
    return Math.hypot(px - (ax + abx * t), py - (ay + aby * t));
  }

  function pickOptimalPointAtU(optimalRoute, u, fallback) {
    if (!optimalRoute || !optimalRoute.points || !optimalRoute.points.length) {
      return { x: fallback.x, y: fallback.y, lat: 0 };
    }
    const pts = optimalRoute.points;
    let best = pts[0];
    let bestDu = Infinity;
    for (const p of pts) {
      let du = Math.abs(normalizeU(p.u) - normalizeU(u));
      if (du > 0.5) du = 1 - du;
      if (du < bestDu) {
        bestDu = du;
        best = p;
      }
    }
    return { x: best.x, y: best.y, lat: best.lat || 0 };
  }

  function createSystem(cfg, sampleTrackFn, optimalRoute = null, options = {}) {
    const levelId = cfg.id || 1;
    const totalLaps = cfg.laps || 3;
    const startU = cfg.startU ?? 0.02;
    const halfW = (cfg.trackWidth || 96) * 0.5;
    const checkpointUs = cfg.checkpoints && cfg.checkpoints.length ? cfg.checkpoints : DEFAULT_CHECKPOINT_US;

    // Build checkpoint gates spanning track width, anchored with optimal-route sweet spots
    const gates = checkpointUs.map((u, idx) => {
      const s = sampleTrackFn(u);
      const opt = pickOptimalPointAtU(optimalRoute, u, s);
      return {
        index: idx,
        number: idx + 1,
        u: normalizeU(u),
        x: s.x,
        y: s.y,
        angle: s.angle,
        tx: s.tx,
        ty: s.ty,
        nx: s.nx,
        ny: s.ny,
        halfWidth: halfW + 4,
        p1: { x: s.x - s.nx * (halfW + 4), y: s.y - s.ny * (halfW + 4) },
        p2: { x: s.x + s.nx * (halfW + 4), y: s.y + s.ny * (halfW + 4) },
        optX: opt.x,
        optY: opt.y,
        optLat: opt.lat,
        passedThisLap: false,
        passFlash: 0,
        lastPassTime: -99,
        wasOptimal: false,
      };
    });

    // Finish line gate matching startU
    const sf = sampleTrackFn(startU);
    const finishGate = {
      u: normalizeU(startU),
      x: sf.x,
      y: sf.y,
      angle: sf.angle,
      tx: sf.tx,
      ty: sf.ty,
      nx: sf.nx,
      ny: sf.ny,
      halfWidth: halfW + 6,
      p1: { x: sf.x - sf.nx * (halfW + 6), y: sf.y - sf.ny * (halfW + 6) },
      p2: { x: sf.x + sf.nx * (halfW + 6), y: sf.y + sf.ny * (halfW + 6) },
    };

    const persisted = options.restoreSaved ? loadSavedCheckpoint(levelId) : null;

    const state = {
      levelId,
      totalLaps,
      lap: 1,
      nextIndex: 0,
      checkpointsPassedLap: 0,
      totalCheckpointsPassed: 0,
      awaitingFinish: false,
      lapProgress: 0,
      overallProgress: 0,
      score: 0,
      streak: 0,
      optimalHits: 0,
      lapTimes: [],
      bestLapTime: null,
      currentLapStart: 0,
      finishTime: null,
      raceComplete: false,
      wrongWay: false,
      latestCheckpoint: persisted, // saved position in memory + localStorage
      prevPos: null,
      banner: null,
      lastEvent: null,
      // Route selection & scoring analytics
      routeSamples: 0,
      optimalSamples: 0,
      tailwindTime: 0,
      crossflowTime: 0,
      backflowTime: 0,
      collisionCount: 0,
      arcHitCount: 0,
      checkpointScore: 0,
      lapScore: 0,
      gateChoices: [],
      results: null,
    };

    function parseParSeconds(val, fallback) {
      if (typeof val === "number") return val;
      const n = parseFloat(String(val || "").replace(/[^\d.]/g, ""));
      return Number.isFinite(n) ? n : fallback;
    }

    function recordCollision(kind) {
      if (state.raceComplete) return;
      state.collisionCount++;
      if (kind === "arc") state.arcHitCount++;
    }

    function computeResults(finishTime) {
      const par = cfg.par || { gold: "65s", silver: "75s", bronze: "90s" };
      const goldSec = parseParSeconds(par.gold, 65);
      const silverSec = parseParSeconds(par.silver, 75);
      const bronzeSec = parseParSeconds(par.bronze, 90);

      let medal = "CLEAR";
      let timeBonus = 250;
      if (finishTime <= goldSec) {
        medal = "GOLD";
        timeBonus = 1500;
      } else if (finishTime <= silverSec) {
        medal = "SILVER";
        timeBonus = 1000;
      } else if (finishTime <= bronzeSec) {
        medal = "BRONZE";
        timeBonus = 600;
      }

      const routeAccuracyPct =
        state.routeSamples > 0 ? Math.round((state.optimalSamples / state.routeSamples) * 100) : 0;

      let routeLabel = "BALANCED LINE";
      if (routeAccuracyPct >= 62 || state.optimalHits >= Math.ceil(gates.length * 0.6)) {
        routeLabel = "OPTIMAL ROUTE";
      } else if (routeAccuracyPct < 30) {
        routeLabel = "OFF-LINE";
      }

      const routeBonus = Math.round(routeAccuracyPct * 12);
      const cleanBonus = Math.max(0, 800 - state.collisionCount * 100 - state.arcHitCount * 200);
      const totalScore = state.checkpointScore + state.lapScore + routeBonus + timeBonus + cleanBonus;
      state.score = totalScore;

      return {
        levelId,
        levelName: cfg.name || `Level ${levelId}`,
        finishTime: Number(finishTime.toFixed(2)),
        bestLapTime: state.bestLapTime,
        lapTimes: state.lapTimes.slice(),
        medal,
        par: { gold: goldSec, silver: silverSec, bronze: bronzeSec },
        routeLabel,
        routeAccuracyPct,
        optimalHits: state.optimalHits,
        totalCheckpointsPassed: state.totalCheckpointsPassed,
        tailwindTime: Number(state.tailwindTime.toFixed(1)),
        crossflowTime: Number(state.crossflowTime.toFixed(1)),
        backflowTime: Number(state.backflowTime.toFixed(1)),
        collisionCount: state.collisionCount,
        arcHitCount: state.arcHitCount,
        gateChoices: state.gateChoices.slice(),
        breakdown: {
          checkpointScore: state.checkpointScore,
          lapScore: state.lapScore,
          routeBonus,
          timeBonus,
          cleanBonus,
          totalScore,
        },
      };
    }

    function refreshOptimalTargets(route) {
      if (!route || !route.points || !route.points.length) return;
      for (const g of gates) {
        const opt = pickOptimalPointAtU(route, g.u, g);
        g.optX = opt.x;
        g.optY = opt.y;
        g.optLat = opt.lat;
      }
    }

    function showBanner(text, sub, color = "#00f0ff", duration = 1.65) {
      state.banner = { text, sub, color, life: duration, maxLife: duration };
    }

    function saveCheckpoint(gate, lap, elapsed, wasOptimal) {
      const saved = {
        levelId,
        index: gate.index,
        number: gate.number,
        u: gate.u,
        x: gate.optX,
        y: gate.optY,
        angle: gate.angle,
        lap,
        savedAt: Number(elapsed.toFixed(2)),
        wasOptimal,
      };
      state.latestCheckpoint = saved;
      persistCheckpoint(levelId, saved);
      return saved;
    }

    function checkGateCrossed(gate, prev, curr) {
      if (prev && segmentsIntersect(prev.x, prev.y, curr.x, curr.y, gate.p1.x, gate.p1.y, gate.p2.x, gate.p2.y)) {
        return true;
      }
      const d = pointToSegmentDist(curr.x, curr.y, gate.p1.x, gate.p1.y, gate.p2.x, gate.p2.y);
      return d <= 16;
    }

    function updateProgressAndWrongWay(player, currentField) {
      const targetGate = state.awaitingFinish ? finishGate : gates[state.nextIndex];
      if (!targetGate) return;

      let u = 0;
      if (currentField && typeof currentField.projectPoint === "function") {
        const proj = currentField.projectPoint(player.x, player.y);
        u = proj.u;
        // Wrong-way check when moving noticeably opposite the track tangent
        const headingDot = Math.cos(player.angle) * proj.tx + Math.sin(player.angle) * proj.ty;
        const velDot = player.speed > 38 ? (player.vx * proj.tx + player.vy * proj.ty) / player.speed : headingDot;
        state.wrongWay = player.hasMoved && player.speed > 36 && headingDot < -0.45 && velDot < -0.35;
      }

      // Compute smooth continuous lap progress relative to startU
      const relU = normalizeU(u - startU);
      const totalSegs = gates.length + 1;
      const baseSeg = state.awaitingFinish ? gates.length : state.checkpointsPassedLap;
      // Blend discrete checkpoint completion with smooth position within lap (prevents jump backwards past start)
      let smoothLap = Math.max(baseSeg / totalSegs, Math.min(0.99, relU));
      if (!state.awaitingFinish && state.checkpointsPassedLap === 0 && relU > 0.72) {
        smoothLap = 0;
      }
      if (state.raceComplete) {
        state.lapProgress = 1;
        state.overallProgress = 1;
      } else {
        state.lapProgress = smoothLap;
        state.overallProgress = Math.min(1, ((state.lap - 1) + smoothLap) / totalLaps);
      }
    }

    function update(dt, player, elapsed, currentField, optimalRouteNow, fx, onEvent) {
      if (!player) return;

      if (optimalRouteNow) refreshOptimalTargets(optimalRouteNow);

      // Decay gate flash & banner timers
      for (const g of gates) {
        if (g.passFlash > 0) g.passFlash = Math.max(0, g.passFlash - dt * 2.1);
      }
      if (state.banner) {
        state.banner.life -= dt;
        if (state.banner.life <= 0) state.banner = null;
      }

      const curr = { x: player.x, y: player.y };
      const prev = state.prevPos;

      updateProgressAndWrongWay(player, currentField);

      // Sample player route choice & current usage while racing
      if (!state.raceComplete && player.hasMoved) {
        if (currentField && optimalRouteNow && typeof currentField.getRouteAlignment === "function") {
          const align = currentField.getRouteAlignment(optimalRouteNow, player.x, player.y);
          state.routeSamples++;
          if (align.dist <= 26) state.optimalSamples++;
        }
        const flow = player.currentFlow;
        if (flow) {
          if (flow.zoneType === "tailwind" || flow.zoneType === "surge") state.tailwindTime += dt;
          else if (flow.zoneType === "cross") state.crossflowTime += dt;
          else if (flow.zoneType === "headwind") state.backflowTime += dt;
        }
      }

      if (!state.raceComplete && prev) {
        // 1. Check next ordered checkpoint gate
        if (!state.awaitingFinish) {
          const gate = gates[state.nextIndex];
          if (gate && checkGateCrossed(gate, prev, curr)) {
            const distToOptimal = Math.hypot(player.x - gate.optX, player.y - gate.optY);
            const isOptimal = distToOptimal <= 25;

            gate.passedThisLap = true;
            gate.passFlash = 1.0;
            gate.lastPassTime = elapsed;
            gate.wasOptimal = isOptimal;

            state.checkpointsPassedLap++;
            state.totalCheckpointsPassed++;
            state.streak++;
            if (isOptimal) state.optimalHits++;

            // Rewards: Current recharge + speed surge + score
            const currentBonus = isOptimal ? 18 : 12;
            const surgeDur = isOptimal ? 0.92 : 0.6;
            const scoreBonus = (isOptimal ? 400 : 250) + Math.min(300, (state.streak - 1) * 40);

            player.current = Math.min(100, player.current + currentBonus);
            player.surgeTimer = Math.max(player.surgeTimer || 0, surgeDur);
            player.pulseFlash = 1.0;
            // Immediate gentle forward boost kick
            const fxDir = Math.cos(player.angle);
            const fyDir = Math.sin(player.angle);
            player.vx += fxDir * (isOptimal ? 48 : 30);
            player.vy += fyDir * (isOptimal ? 48 : 30);
            player.speed = Math.hypot(player.vx, player.vy);

            state.score += scoreBonus;
            state.checkpointScore += scoreBonus;

            // Record route selection for this checkpoint
            const latDiff = (player.x - gate.x) * gate.nx + (player.y - gate.y) * gate.ny;
            const choiceLabel = isOptimal ? "OPTIMAL" : latDiff > 16 ? "OUTER" : latDiff < -16 ? "INNER" : "CENTER";
            state.gateChoices.push({
              lap: state.lap,
              number: gate.number,
              label: choiceLabel,
              distFromOptimal: Math.round(distToOptimal),
              wasOptimal: isOptimal,
            });

            // Save latest checkpoint position (in-memory + localStorage)
            const saved = saveCheckpoint(gate, state.lap, elapsed, isOptimal);

            // Advance sequence
            if (state.checkpointsPassedLap >= gates.length) {
              state.awaitingFinish = true;
            } else {
              state.nextIndex = (state.nextIndex + 1) % gates.length;
            }

            // Celebration VFX
            if (fx) {
              const burstColor = isOptimal ? "#fff176" : "#4cff9f";
              fx.spawnBurst(gate.p1.x, gate.p1.y, { count: 10, color: burstColor, colorAlt: "#00f0ff", speedMin: 50, speedMax: 150, kind: "spark" });
              fx.spawnBurst(gate.p2.x, gate.p2.y, { count: 10, color: burstColor, colorAlt: "#00f0ff", speedMin: 50, speedMax: 150, kind: "spark" });
              fx.spawnRing(player.x, player.y, burstColor, isOptimal ? 72 : 56, 3);
              fx.spawnPopup(
                player.x,
                player.y - 28,
                isOptimal ? `OPTIMAL +${currentBonus}%` : `CP ${gate.number} +${currentBonus}%`,
                burstColor,
                1.05
              );
            }

            showBanner(
              isOptimal ? `OPTIMAL CHECKPOINT ${gate.number}/${gates.length}` : `CHECKPOINT ${gate.number}/${gates.length}`,
              `+${currentBonus}% CURRENT · +${scoreBonus} PTS · SAVED`,
              isOptimal ? "#fff176" : "#4cff9f",
              1.4
            );

            state.lastEvent = {
              type: "checkpoint",
              index: gate.index,
              number: gate.number,
              optimal: isOptimal,
              currentBonus,
              scoreBonus,
              saved,
            };
            if (onEvent) onEvent(state.lastEvent);
          }
        } else {
          // 2. All checkpoints cleared -> check Finish/Lap line crossing
          if (checkGateCrossed(finishGate, prev, curr)) {
            const lapTime = Math.max(0.1, elapsed - state.currentLapStart);
            state.lapTimes.push(Number(lapTime.toFixed(2)));
            if (state.bestLapTime === null || lapTime < state.bestLapTime) {
              state.bestLapTime = Number(lapTime.toFixed(2));
            }
            state.currentLapStart = elapsed;

            // Lap completion reward
            player.current = Math.min(100, player.current + 25);
            player.surgeTimer = Math.max(player.surgeTimer || 0, 1.15);
            player.pulseFlash = 1.0;
            state.lapScore += 1000;
            state.score += 1000;

            if (fx) {
              fx.spawnBurst(finishGate.p1.x, finishGate.p1.y, { count: 16, color: "#ffd56b", colorAlt: "#00f0ff", speedMin: 70, speedMax: 210, kind: "spark" });
              fx.spawnBurst(finishGate.p2.x, finishGate.p2.y, { count: 16, color: "#ffd56b", colorAlt: "#4cff9f", speedMin: 70, speedMax: 210, kind: "spark" });
              fx.spawnRing(player.x, player.y, "#ffd56b", 88, 3.6);
            }

            if (state.lap >= totalLaps) {
              state.raceComplete = true;
              state.finishTime = Number(elapsed.toFixed(2));
              state.overallProgress = 1;
              state.lapProgress = 1;
              state.results = computeResults(state.finishTime);
              showBanner(
                `RACE COMPLETE · ${state.results.medal}!`,
                `TIME ${state.finishTime.toFixed(1)}s · SCORE ${state.results.breakdown.totalScore} · ${state.results.routeLabel}`,
                "#ffd56b",
                4.5
              );
              state.lastEvent = {
                type: "finish",
                finishTime: state.finishTime,
                score: state.results.breakdown.totalScore,
                lapTimes: state.lapTimes,
                results: state.results,
              };
            } else {
              state.lap++;
              state.checkpointsPassedLap = 0;
              state.nextIndex = 0;
              state.awaitingFinish = false;
              for (const g of gates) {
                g.passedThisLap = false;
                g.wasOptimal = false;
              }
              showBanner(
                `LAP ${state.lap} / ${totalLaps}`,
                `LAP TIME ${lapTime.toFixed(1)}s · +25% CURRENT · +1000 PTS`,
                "#00f0ff",
                2.1
              );
              state.lastEvent = { type: "lap", lap: state.lap, lapTime, score: state.score };
            }

            if (onEvent) onEvent(state.lastEvent);
          }
        }
      }

      state.prevPos = curr;
    }

    function resetRace(clearSaved = true) {
      state.lap = 1;
      state.nextIndex = 0;
      state.checkpointsPassedLap = 0;
      state.totalCheckpointsPassed = 0;
      state.awaitingFinish = false;
      state.lapProgress = 0;
      state.overallProgress = 0;
      state.score = 0;
      state.streak = 0;
      state.optimalHits = 0;
      state.lapTimes = [];
      state.bestLapTime = null;
      state.currentLapStart = 0;
      state.finishTime = null;
      state.raceComplete = false;
      state.wrongWay = false;
      state.banner = null;
      state.prevPos = null;
      state.routeSamples = 0;
      state.optimalSamples = 0;
      state.tailwindTime = 0;
      state.crossflowTime = 0;
      state.backflowTime = 0;
      state.collisionCount = 0;
      state.arcHitCount = 0;
      state.checkpointScore = 0;
      state.lapScore = 0;
      state.gateChoices = [];
      state.results = null;
      for (const g of gates) {
        g.passedThisLap = false;
        g.passFlash = 0;
        g.wasOptimal = false;
      }
      if (clearSaved) {
        state.latestCheckpoint = null;
        persistCheckpoint(levelId, null);
      }
    }

    function getRespawnTarget(fallbackSpawn) {
      if (state.latestCheckpoint) return state.latestCheckpoint;
      return fallbackSpawn || { x: finishGate.x, y: finishGate.y, angle: finishGate.angle, number: 0 };
    }

    function respawnPlayer(player, fallbackSpawn, fx, onEvent) {
      if (!player) return null;
      const target = getRespawnTarget(fallbackSpawn);
      player.x = target.x;
      player.y = target.y;
      player.angle = target.angle;
      player.vx = 0;
      player.vy = 0;
      player.speed = 0;
      player.forwardSpeed = 0;
      player.lateralSpeed = 0;
      player.steer = 0;
      player.throttle = 0;
      player.stallTimer = 0;
      player.invulnTimer = 1.2;
      player.current = Math.max(player.current, 35);
      player.wakeTrail = [];
      player.particles = [];
      state.prevPos = { x: player.x, y: player.y };

      const label = target.number ? `RESPAWN @ CP ${target.number}` : "RESPAWN @ START";
      if (fx) {
        fx.spawnRing(player.x, player.y, "#00f0ff", 58, 2.8);
        fx.spawnPopup(player.x, player.y - 26, label, "#00f0ff", 1.1);
      }
      showBanner(label, "CHECKPOINT POSITION RESTORED", "#00f0ff", 1.2);
      if (onEvent) onEvent({ type: "respawn", target });
      return target;
    }

    function renderGates(ctx, t) {
      ctx.save();
      for (const g of gates) {
        const isNext = !state.raceComplete && !state.awaitingFinish && g.index === state.nextIndex;
        const isPassed = g.passedThisLap;
        const pulse = 0.5 + 0.5 * Math.sin(t * 5.2 + g.index);

        // Choose gate palette by progression state
        const lineColor = isNext
          ? "#00f0ff"
          : g.passFlash > 0.05
            ? "#fff176"
            : isPassed
              ? "#4cff9f"
              : "rgba(180, 224, 240, 0.35)";

        const alpha = isNext ? 0.55 + pulse * 0.3 : g.passFlash > 0.05 ? 0.9 : isPassed ? 0.32 : 0.18;

        // Translucent ribbon across track width
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(g.p1.x, g.p1.y);
        ctx.lineTo(g.p2.x, g.p2.y);
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = isNext ? 4.2 + pulse * 1.6 : 2.6;
        ctx.globalAlpha = alpha;
        if (isNext) {
          ctx.shadowColor = "#00f0ff";
          ctx.shadowBlur = 14;
          ctx.setLineDash([9, 7]);
          ctx.lineDashOffset = -t * 36;
        }
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // Twin checkpoint marker buoys/beacons
        [g.p1, g.p2].forEach((pt) => {
          ctx.save();
          ctx.fillStyle = "#0b1929";
          ctx.strokeStyle = lineColor;
          ctx.lineWidth = isNext ? 2.4 : 1.6;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, isNext ? 6.5 : 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = isNext ? "#ffffff" : lineColor;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, isNext ? 2.6 : 1.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });

        // Optimal route sweet-spot diamond inside next checkpoint
        if (isNext) {
          ctx.save();
          ctx.translate(g.optX, g.optY);
          ctx.rotate(g.angle);
          const s = 6 + pulse * 2.5;
          ctx.strokeStyle = "#fff176";
          ctx.fillStyle = "rgba(255, 241, 118, 0.25)";
          ctx.lineWidth = 2;
          ctx.shadowColor = "#fff176";
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.moveTo(s, 0);
          ctx.lineTo(0, s * 0.8);
          ctx.lineTo(-s, 0);
          ctx.lineTo(0, -s * 0.8);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        // Saved latest checkpoint anchor halo
        if (state.latestCheckpoint && state.latestCheckpoint.index === g.index) {
          ctx.save();
          ctx.translate(state.latestCheckpoint.x, state.latestCheckpoint.y);
          ctx.strokeStyle = "#ffd56b";
          ctx.globalAlpha = 0.55 + pulse * 0.25;
          ctx.lineWidth = 1.8;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.arc(0, 0, 12 + pulse * 3, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }

        // Compact numbered badge on outer pylon
        const badgeX = g.p2.x + g.nx * 14;
        const badgeY = g.p2.y + g.ny * 14;
        ctx.save();
        ctx.fillStyle = isNext ? "#003044" : "rgba(6, 16, 28, 0.78)";
        ctx.strokeStyle = lineColor;
        ctx.globalAlpha = isNext ? 0.96 : isPassed ? 0.72 : 0.45;
        ctx.lineWidth = isNext ? 1.8 : 1.1;
        ctx.beginPath();
        ctx.arc(badgeX, badgeY, isNext ? 10 : 8.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isNext ? "#ffffff" : lineColor;
        ctx.font = `700 ${isNext ? 9.5 : 8}px Bahnschrift, Segoe UI, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(isPassed && !isNext ? "✓" : String(g.number), badgeX, badgeY + 0.4);
        ctx.restore();
      }
      ctx.restore();
    }

    function renderGuideAndBanner(ctx, t, player, width) {
      // Subtle floating directional chevron around player pointing toward next checkpoint / finish
      if (player && !state.raceComplete) {
        const target = state.awaitingFinish ? finishGate : gates[state.nextIndex];
        if (target) {
          const tx = state.awaitingFinish ? target.x : target.optX;
          const ty = state.awaitingFinish ? target.y : target.optY;
          const dx = tx - player.x;
          const dy = ty - player.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 72) {
            const ang = Math.atan2(dy, dx);
            const orbit = 38;
            ctx.save();
            ctx.translate(player.x + Math.cos(ang) * orbit, player.y + Math.sin(ang) * orbit);
            ctx.rotate(ang);
            ctx.fillStyle = state.awaitingFinish ? "#ffd56b" : "#00f0ff";
            ctx.shadowColor = state.awaitingFinish ? "#ffd56b" : "#00f0ff";
            ctx.shadowBlur = 8;
            ctx.globalAlpha = 0.72 + Math.sin(t * 6) * 0.2;
            ctx.beginPath();
            ctx.moveTo(7, 0);
            ctx.lineTo(-4, -5);
            ctx.lineTo(-2, 0);
            ctx.lineTo(-4, 5);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
        }
      }

      // Wrong-way warning pill
      if (state.wrongWay && !state.raceComplete) {
        const pulse = 0.6 + 0.4 * Math.sin(t * 10);
        ctx.save();
        ctx.translate(width * 0.5, 92);
        ctx.fillStyle = "rgba(40, 6, 14, 0.88)";
        ctx.strokeStyle = `rgba(255, 77, 109, ${pulse})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-86, -18, 172, 36, 10);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#ff6b86";
        ctx.font = "800 15px Bahnschrift, Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("⚠ WRONG WAY", 0, 1);
        ctx.restore();
      }

      // Milestone toast banner (top-center inside canvas)
      if (state.banner) {
        const b = state.banner;
        const fadeIn = Math.min(1, (b.maxLife - b.life) / 0.16);
        const fadeOut = Math.min(1, b.life / 0.35);
        const alpha = Math.min(fadeIn, fadeOut);
        ctx.save();
        ctx.translate(width * 0.5, 48 + (1 - fadeIn) * -10);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = "rgba(4, 15, 28, 0.88)";
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 2;
        ctx.shadowColor = b.color;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.roundRect(-162, -23, 324, 46, 12);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.fillStyle = b.color;
        ctx.font = "800 14px Bahnschrift, Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(b.text, 0, -6);

        ctx.fillStyle = "#cfe5f7";
        ctx.font = "600 10px Bahnschrift, Segoe UI, sans-serif";
        ctx.fillText(b.sub, 0, 10);
        ctx.restore();
      }
    }

    function getSnapshot() {
      return {
        lap: state.lap,
        totalLaps: state.totalLaps,
        nextIndex: state.nextIndex,
        nextNumber: state.awaitingFinish ? "FIN" : (gates[state.nextIndex] ? gates[state.nextIndex].number : 1),
        checkpointsPassedLap: state.checkpointsPassedLap,
        totalCheckpoints: gates.length,
        totalCheckpointsPassed: state.totalCheckpointsPassed,
        awaitingFinish: state.awaitingFinish,
        lapProgress: Number(state.lapProgress.toFixed(3)),
        overallProgress: Number(state.overallProgress.toFixed(3)),
        score: state.score,
        streak: state.streak,
        optimalHits: state.optimalHits,
        bestLapTime: state.bestLapTime,
        finishTime: state.finishTime,
        raceComplete: state.raceComplete,
        wrongWay: state.wrongWay,
        routeAccuracyPct:
          state.routeSamples > 0 ? Math.round((state.optimalSamples / state.routeSamples) * 100) : 0,
        results: state.results,
        latestCheckpoint: state.latestCheckpoint
          ? {
              number: state.latestCheckpoint.number,
              u: state.latestCheckpoint.u,
              x: Math.round(state.latestCheckpoint.x),
              y: Math.round(state.latestCheckpoint.y),
              lap: state.latestCheckpoint.lap,
            }
          : null,
        gateStates: gates.map((g) => ({
          number: g.number,
          passed: g.passedThisLap,
          isNext: !state.raceComplete && !state.awaitingFinish && g.index === state.nextIndex,
          isSaved: Boolean(state.latestCheckpoint && state.latestCheckpoint.index === g.index),
        })),
      };
    }

    return {
      gates,
      finishGate,
      state,
      update,
      refreshOptimalTargets,
      resetRace,
      recordCollision,
      computeResults,
      getRespawnTarget,
      respawnPlayer,
      renderGates,
      renderGuideAndBanner,
      getSnapshot,
    };
  }

  window.Checkpoints = {
    DEFAULT_CHECKPOINT_US,
    createSystem,
    loadSavedCheckpoint,
    persistCheckpoint,
  };
})();
