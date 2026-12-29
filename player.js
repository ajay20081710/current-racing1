(() => {
  "use strict";

  // Default configurable player sprite properties
  const DEFAULT_SPRITE = {
    // Logical sprite dimensions (px on 1280x720 arena)
    width: 48,
    height: 26,
    scale: 1.0,
    // Normalized pivot/anchor (0.5, 0.5 = center for rotation & banking)
    originX: 0.5,
    originY: 0.5,
    // Offscreen supersampled sprite sheet/cache dimensions
    cacheWidth: 112,
    cacheHeight: 72,
    cacheScale: 2,
    // Visibility, opacity & draw order
    visible: true,
    opacity: 1.0,
    zIndex: 20,
    flipX: false,
    flipY: false,
    // Dynamic shadow properties
    shadowOffsetX: 4,
    shadowOffsetY: 6,
    shadowBlur: 8,
    shadowColor: "rgba(2, 14, 24, 0.36)",
    // Color & visual theme defaults (synced per level)
    primaryColor: "#00e5ff",
    secondaryColor: "#043752",
    trimColor: "#ffffff",
    canopyColor: "#0c2238",
    glowColor: "#00e5ff",
    glowBlur: 12,
    number: "01",
    label: "VOLT-01",
    // Collision geometry derived from hull
    hitboxRadius: 14,
    collisionBox: { width: 42, height: 22 },
    // Live animation properties
    animState: "idle", // idle | accelerate | turnLeft | turnRight | drift | boost | reverse | limp
    frame: 0,
    frameRate: 12,
    frameTimer: 0,
    rotation: 0,
    bankAngle: 0, // -1 (left) .. 1 (right)
    pitchScale: 1.0,
    bobOffset: 0,
  };

  // Movement & physics tuning parameters (balanced for crisp steering & fair current play)
  const PHYSICS = {
    maxSpeed: 315,
    boostMultiplier: 1.48,
    limpMultiplier: 0.62,
    reverseMaxSpeed: 115,
    accelRate: 315,
    brakeRate: 360,
    reverseAccel: 190,
    dragWater: 1.38,
    dragLateralNormal: 6.4,
    dragLateralDrift: 2.15,
    turnRate: 3.15,
    driftTurnBonus: 1.34,
    driftMinSpeed: 50,
    driftChargeRate: 14, // % / sec
    laneChargeRate: 16, // % / sec
    boostDrainRate: 24, // % / sec
    boostMinCurrent: 12,
    padChargeInstant: 22,
    wallBounce: 0.36,
    wallCurrentDrain: 4,
    currentInfluence: 0.92, // fair water-relative drift & boost influence
    currentResponse: 9.0, // smooth exponential blend rate when entering/exiting zones
  };

  function cloneSprite(overrides = {}) {
    return {
      ...DEFAULT_SPRITE,
      collisionBox: { ...DEFAULT_SPRITE.collisionBox },
      ...overrides,
    };
  }

  function createEmptyInput() {
    return {
      up: false,
      down: false,
      left: false,
      right: false,
      drift: false,
      boost: false,
    };
  }

  // Build a crisp supersampled offscreen canvas sprite for the player boat hull
  function buildHullSpriteCanvas(sprite) {
    const c = document.createElement("canvas");
    const s = sprite.cacheScale || 2;
    c.width = sprite.cacheWidth * s;
    c.height = sprite.cacheHeight * s;
    const g = c.getContext("2d");
    g.scale(s, s);
    g.translate(sprite.cacheWidth / 2, sprite.cacheHeight / 2);

    const hw = sprite.width * 0.5;
    const hh = sprite.height * 0.5;

    // 1. Rear twin outboard / hydro-jet housing pods
    g.fillStyle = "#162436";
    g.strokeStyle = "#475569";
    g.lineWidth = 1.2;
    [-hh * 0.44, hh * 0.44].forEach((py) => {
      g.beginPath();
      g.roundRect(-hw - 1, py - 3.6, 8, 7.2, 2);
      g.fill();
      g.stroke();
    });

    // 2. Stepped side hydroplane sponsons (left & right pontoons)
    [-1, 1].forEach((side) => {
      const grad = g.createLinearGradient(0, side * hh, 0, side * (hh * 0.35));
      grad.addColorStop(0, sprite.secondaryColor);
      grad.addColorStop(0.55, sprite.primaryColor);
      grad.addColorStop(1, sprite.primaryColor);

      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(hw * 0.62, side * hh * 0.36);
      g.quadraticCurveTo(hw * 0.12, side * hh * 1.05, -hw * 0.72, side * hh * 0.96);
      g.lineTo(-hw * 0.94, side * hh * 0.72);
      g.lineTo(-hw * 0.86, side * hh * 0.28);
      g.closePath();
      g.fill();

      // Crisp sponson edge highlight
      g.strokeStyle = sprite.trimColor;
      g.globalAlpha = 0.75;
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(hw * 0.48, side * hh * 0.44);
      g.quadraticCurveTo(hw * 0.08, side * hh * 0.92, -hw * 0.68, side * hh * 0.85);
      g.stroke();
      g.globalAlpha = 1;

      // Air intake vent along side deck
      g.fillStyle = "rgba(5, 14, 24, 0.72)";
      g.beginPath();
      g.moveTo(hw * 0.08, side * hh * 0.62);
      g.lineTo(-hw * 0.34, side * hh * 0.68);
      g.lineTo(-hw * 0.34, side * hh * 0.5);
      g.lineTo(hw * 0.08, side * hh * 0.48);
      g.closePath();
      g.fill();
    });

    // 3. Central aerodynamic hydro-hull fuselage
    const bodyGrad = g.createLinearGradient(hw, 0, -hw, 0);
    bodyGrad.addColorStop(0, sprite.trimColor);
    bodyGrad.addColorStop(0.28, sprite.primaryColor);
    bodyGrad.addColorStop(0.88, sprite.primaryColor);
    bodyGrad.addColorStop(1, sprite.secondaryColor);

    g.fillStyle = bodyGrad;
    g.strokeStyle = "rgba(5, 15, 28, 0.68)";
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(hw, 0); // Sharp piercing bow nose
    g.quadraticCurveTo(hw * 0.58, -hh * 0.46, -hw * 0.22, -hh * 0.58);
    g.lineTo(-hw * 0.88, -hh * 0.52);
    g.lineTo(-hw * 0.76, 0);
    g.lineTo(-hw * 0.88, hh * 0.52);
    g.lineTo(-hw * 0.22, hh * 0.58);
    g.quadraticCurveTo(hw * 0.58, hh * 0.46, hw, 0);
    g.closePath();
    g.fill();
    g.stroke();

    // 4. Center racing stripe & nose split line
    g.strokeStyle = sprite.trimColor;
    g.globalAlpha = 0.88;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(hw * 0.92, 0);
    g.lineTo(hw * 0.22, 0);
    g.stroke();
    g.globalAlpha = 1;

    // 5. Rear stabilizer wing / spoiler crossbar
    g.fillStyle = "#0f172a";
    g.strokeStyle = sprite.primaryColor;
    g.lineWidth = 1;
    g.beginPath();
    g.roundRect(-hw * 0.82, -hh * 0.76, 5.5, hh * 1.52, 2);
    g.fill();
    g.stroke();

    // 6. Recessed cockpit canopy glass
    g.fillStyle = "#0f172a";
    g.beginPath();
    g.ellipse(-1, 0, hw * 0.4, hh * 0.34, 0, 0, Math.PI * 2);
    g.fill();

    const glassGrad = g.createLinearGradient(hw * 0.25, -hh * 0.25, -hw * 0.28, hh * 0.25);
    glassGrad.addColorStop(0, "rgba(180, 246, 255, 0.88)");
    glassGrad.addColorStop(0.35, sprite.canopyColor);
    glassGrad.addColorStop(1, "#020a14");
    g.fillStyle = glassGrad;
    g.beginPath();
    g.ellipse(-0.5, 0, hw * 0.33, hh * 0.26, 0, 0, Math.PI * 2);
    g.fill();

    // Canopy specular streak
    g.strokeStyle = "rgba(255, 255, 255, 0.72)";
    g.lineWidth = 1.4;
    g.beginPath();
    g.ellipse(1.5, -2.1, hw * 0.19, hh * 0.08, -0.1, Math.PI * 1.05, Math.PI * 1.85);
    g.stroke();

    // 7. Pilot helmet silhouette inside canopy
    g.fillStyle = sprite.trimColor;
    g.beginPath();
    g.arc(-2.5, 0, 3.1, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#0f172a";
    g.beginPath();
    g.arc(-0.8, 0, 2.2, -Math.PI * 0.45, Math.PI * 0.45);
    g.fill();

    // 8. Racing number badge on foredeck
    g.fillStyle = "rgba(8, 20, 36, 0.82)";
    g.beginPath();
    g.roundRect(hw * 0.26, -4.4, 9.5, 8.8, 2);
    g.fill();
    g.fillStyle = sprite.trimColor;
    g.font = "700 6px Segoe UI, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(sprite.number || "01", hw * 0.26 + 4.8, 0.3);

    return c;
  }

  function createPlayer(cfg, spriteOverrides = {}) {
    const racerMeta = (cfg && cfg.theme && cfg.theme.racers && cfg.theme.racers[0]) || {
      name: "VOLT-01",
      color: "#00e5ff",
      trim: "#ffffff",
    };

    const isNight = Boolean(cfg && cfg.theme && cfg.theme.isNight);
    const sprite = cloneSprite({
      label: racerMeta.name,
      primaryColor: racerMeta.color,
      secondaryColor: isNight ? "#5a3204" : "#034566",
      trimColor: isNight ? "#fff6d6" : "#ffffff",
      canopyColor: isNight ? "#1c2538" : "#0c3554",
      glowColor: racerMeta.color,
      glowBlur: isNight ? 18 : 10,
      number: "01",
      ...spriteOverrides,
    });

    const player = {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      angle: 0,
      speed: 0,
      forwardSpeed: 0,
      lateralSpeed: 0,
      steer: 0,
      throttle: 0,
      current: 100, // 0..100 %
      drifting: false,
      boosting: false,
      inLiveLane: false,
      limpMode: false,
      rudderAngle: 0,
      slipAngle: 0,
      pulseFlash: 0,
      padCooldown: 0,
      wallCooldown: 0,
      spriteCooldown: 0,
      arcCooldown: 0,
      hitFlash: 0,
      invulnTimer: 0,
      stallTimer: 0,
      surgeTimer: 0,
      lastCollisionType: null,
      hasMoved: false,
      time: 0,
      effectiveCurrent: { x: 0, y: 0 },
      currentFlow: {
        x: 0,
        y: 0,
        speed: 0,
        dirAngle: 0,
        headingAlignment: 0,
        trackAlignment: 0,
        zoneName: "MAIN CHANNEL",
        zoneType: "ambient",
        tier: "CALM",
        tierColor: "#7cc7d9",
      },
      // Spawn snapshot (set by setStartPosition)
      spawn: { x: 0, y: 0, angle: 0, u: 0, laneOffset: 0 },
      // Configurable sprite properties + cached supersampled canvas
      sprite,
      spriteCanvas: buildHullSpriteCanvas(sprite),
      // Animation trail / particle pools
      wakeTrail: [],
      particles: [],
      ripples: [],
      rippleTimer: 0,
      input: createEmptyInput(),
    };

    return player;
  }

  function applyLevelTheme(player, cfg) {
    if (!player || !cfg) return;
    const racerMeta = (cfg.theme && cfg.theme.racers && cfg.theme.racers[0]) || {
      name: "VOLT-01",
      color: "#00e5ff",
      trim: "#ffffff",
    };
    const isNight = Boolean(cfg.theme && cfg.theme.isNight);
    player.sprite.label = racerMeta.name;
    player.sprite.primaryColor = racerMeta.color;
    player.sprite.secondaryColor = isNight ? "#633804" : "#044263";
    player.sprite.trimColor = isNight ? "#fff5d1" : "#ffffff";
    player.sprite.canopyColor = isNight ? "#1a263b" : "#0b3554";
    player.sprite.glowColor = racerMeta.color;
    player.sprite.glowBlur = isNight ? 18 : 10;
    player.spriteCanvas = buildHullSpriteCanvas(player.sprite);
  }

  // Explicitly configure/update sprite properties at runtime
  function configureSprite(player, updates = {}) {
    if (!player || !updates) return player;
    const needsRebuild =
      "width" in updates ||
      "height" in updates ||
      "primaryColor" in updates ||
      "secondaryColor" in updates ||
      "trimColor" in updates ||
      "canopyColor" in updates ||
      "number" in updates ||
      "cacheWidth" in updates ||
      "cacheHeight" in updates ||
      "cacheScale" in updates;

    if (updates.collisionBox) {
      player.sprite.collisionBox = { ...player.sprite.collisionBox, ...updates.collisionBox };
    }
    const { collisionBox, ...rest } = updates;
    Object.assign(player.sprite, rest);

    if (needsRebuild) {
      player.spriteCanvas = buildHullSpriteCanvas(player.sprite);
    }
    return player.sprite;
  }

  // Compute and assign the player's starting grid position from track geometry
  function setStartPosition(player, cfg, sampleTrackFn, slotIndex = 0) {
    if (!player || !cfg || typeof sampleTrackFn !== "function") return;

    const tw = cfg.trackWidth || 96;
    const isTimeTrial = !cfg.theme || !cfg.theme.racers || cfg.theme.racers.length <= 2;

    // Pole position behind the start/finish gantry
    let uOffset = 0.017;
    let laneOffset = 0;

    if (cfg.playerStart && typeof cfg.playerStart.u === "number") {
      uOffset = ((cfg.startU - cfg.playerStart.u) + 1) % 1;
      laneOffset = cfg.playerStart.laneOffset || 0;
    } else {
      const row = Math.floor(slotIndex / 2);
      const col = slotIndex % 2 === 0 ? -1 : 1;
      uOffset = 0.017 + row * 0.018;
      laneOffset = isTimeTrial && slotIndex === 0 ? -tw * 0.16 : col * (tw * 0.22);
    }

    const startU = (cfg.startU - uOffset + 1) % 1;
    const s = sampleTrackFn(startU);
    const x = s.x + s.nx * laneOffset;
    const y = s.y + s.ny * laneOffset;

    player.spawn = { x, y, angle: s.angle, u: startU, laneOffset };
    player.x = x;
    player.y = y;
    player.angle = s.angle;
    player.vx = 0;
    player.vy = 0;
    player.speed = 0;
    player.forwardSpeed = 0;
    player.lateralSpeed = 0;
    player.steer = 0;
    player.throttle = 0;
    player.rudderAngle = 0;
    player.slipAngle = 0;
    player.drifting = false;
    player.boosting = false;
    player.inLiveLane = false;
    player.limpMode = false;
    player.current = 100;
    player.pulseFlash = 0;
    player.padCooldown = 0;
    player.wallCooldown = 0;
    player.spriteCooldown = 0;
    player.arcCooldown = 0;
    player.hitFlash = 0;
    player.invulnTimer = 0;
    player.stallTimer = 0;
    player.surgeTimer = 0;
    player.lastCollisionType = null;
    player.hasMoved = false;
    player.effectiveCurrent = { x: 0, y: 0 };
    player.currentFlow = {
      x: 0,
      y: 0,
      speed: 0,
      dirAngle: s.angle,
      headingAlignment: 0,
      trackAlignment: 0,
      zoneName: "MAIN CHANNEL",
      zoneType: "ambient",
      tier: "CALM",
      tierColor: "#7cc7d9",
    };
    player.wakeTrail = [];
    player.particles = [];
    player.ripples = [];
    player.rippleTimer = 0;

    // Reset sprite animation transform
    player.sprite.rotation = s.angle;
    player.sprite.bankAngle = 0;
    player.sprite.pitchScale = 1.0;
    player.sprite.bobOffset = 0;
    player.sprite.animState = "idle";
    player.sprite.frame = 0;
    player.sprite.frameTimer = 0;
  }

  function spawnParticle(player, p) {
    if (player.particles.length > 150) player.particles.shift();
    player.particles.push(p);
  }

  function normalizeAngleDiff(a, b) {
    let d = a - b;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  function update(player, dt, context) {
    if (!player || dt <= 0) return;
    const { cfg, trackSamples, sampleTrackFn, currentField, time, collisionsFx, obstacles, rivals, onEvent } = context;
    const inp = player.input;
    const simTime = typeof time === "number" ? time : player.time;

    player.time += dt;
    player.padCooldown = Math.max(0, player.padCooldown - dt);
    player.wallCooldown = Math.max(0, player.wallCooldown - dt);
    player.spriteCooldown = Math.max(0, (player.spriteCooldown || 0) - dt);
    player.arcCooldown = Math.max(0, (player.arcCooldown || 0) - dt);
    player.pulseFlash = Math.max(0, player.pulseFlash - dt * 2.6);
    player.hitFlash = Math.max(0, (player.hitFlash || 0) - dt * 3.8);
    player.invulnTimer = Math.max(0, (player.invulnTimer || 0) - dt);
    player.stallTimer = Math.max(0, (player.stallTimer || 0) - dt);
    player.surgeTimer = Math.max(0, (player.surgeTimer || 0) - dt);

    const steerInput = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
    const rawThrottle = (inp.up ? 1 : 0) - (inp.down ? 1 : 0);
    const isStalled = player.stallTimer > 0;
    const throttleInput = isStalled ? rawThrottle * 0.25 : rawThrottle;
    if (steerInput !== 0 || rawThrottle !== 0 || inp.boost) player.hasMoved = true;

    player.steer += (steerInput - player.steer) * Math.min(1, dt * 11);
    player.throttle += (throttleInput - player.throttle) * Math.min(1, dt * 9);

    // Sample local water current vector field (spatial + temporal variations)
    let rawCur = {
      x: 0,
      y: 0,
      speed: 0,
      dirAngle: player.angle,
      alignment: 0,
      zoneName: "CALM WATER",
      zoneType: "ambient",
      tier: "CALM",
      tierColor: "#7cc7d9",
    };
    if (currentField && typeof currentField.sample === "function") {
      rawCur = currentField.sample(player.x, player.y, simTime);
    }

    const blend = 1 - Math.exp(-PHYSICS.currentResponse * dt);
    const inf = PHYSICS.currentInfluence;
    player.effectiveCurrent.x += (rawCur.x * inf - player.effectiveCurrent.x) * blend;
    player.effectiveCurrent.y += (rawCur.y * inf - player.effectiveCurrent.y) * blend;
    const ecX = player.effectiveCurrent.x;
    const ecY = player.effectiveCurrent.y;

    // Local forward & right basis vectors
    const fx = Math.cos(player.angle);
    const fy = Math.sin(player.angle);
    const rx = -fy;
    const ry = fx;

    // Water-relative velocity decomposition so current naturally pushes, slows, boosts & drifts boat
    const relVx = player.vx - ecX;
    const relVy = player.vy - ecY;
    let fwd = relVx * fx + relVy * fy;
    let lat = relVx * rx + relVy * ry;

    // Limp mode & boost gating
    player.limpMode = player.current <= 0.1;
    const wantsBoost = inp.boost && player.current >= (player.boosting ? 1 : PHYSICS.boostMinCurrent);
    if (wantsBoost && (throttleInput >= 0 || fwd > 20)) {
      player.boosting = true;
      player.current = Math.max(0, player.current - PHYSICS.boostDrainRate * dt);
    } else {
      player.boosting = false;
    }

    // Drift detection
    const speedMag = Math.hypot(player.vx, player.vy);
    player.drifting = inp.drift && speedMag > PHYSICS.driftMinSpeed && Math.abs(steerInput) > 0.01 && !player.boosting;
    if (player.drifting) {
      player.current = Math.min(100, player.current + PHYSICS.driftChargeRate * dt);
    }

    // Compute active top speed ceiling
    let maxFwd = PHYSICS.maxSpeed;
    if (player.limpMode) maxFwd *= PHYSICS.limpMultiplier;
    if (isStalled) maxFwd *= 0.45;
    if (player.boosting) maxFwd *= PHYSICS.boostMultiplier;
    if (player.surgeTimer > 0) maxFwd *= 1.18;
    if (player.inLiveLane) maxFwd *= 1.15;

    // Forward acceleration / braking / reverse
    if (player.boosting) {
      fwd += PHYSICS.accelRate * 1.55 * dt;
    } else if (player.surgeTimer > 0 && throttleInput >= 0) {
      fwd += PHYSICS.accelRate * 1.32 * dt;
    } else if (throttleInput > 0) {
      fwd += PHYSICS.accelRate * (player.limpMode ? 0.72 : 1) * dt;
    } else if (throttleInput < 0) {
      if (fwd > 12) {
        fwd -= PHYSICS.brakeRate * dt;
      } else {
        fwd -= PHYSICS.reverseAccel * dt;
      }
    } else {
      fwd *= Math.exp(-PHYSICS.dragWater * dt);
    }

    fwd = Math.max(-PHYSICS.reverseMaxSpeed, Math.min(maxFwd, fwd));

    // Steering response scales smoothly with water velocity
    const speedFactor = Math.min(1, Math.abs(fwd) / 95);
    const reverseSign = fwd < -8 ? -1 : 1;
    const turnMult = player.drifting ? PHYSICS.driftTurnBonus : 1.0;
    const turnDelta = player.steer * PHYSICS.turnRate * turnMult * (0.28 + 0.72 * speedFactor) * reverseSign * dt;
    if (Math.abs(steerInput) > 0.01 || Math.abs(fwd) > 6) {
      player.angle += turnDelta;
    }

    // Recompute basis after turning
    const nfx = Math.cos(player.angle);
    const nfy = Math.sin(player.angle);
    const nrx = -nfy;
    const nry = nfx;

    // Lateral grip (lower grip during drift for sliding carve feel)
    const latDrag = player.drifting ? PHYSICS.dragLateralDrift : PHYSICS.dragLateralNormal;
    lat *= Math.exp(-latDrag * dt);
    if (player.drifting) {
      // Push tail outward slightly for satisfying arc slide
      lat -= steerInput * Math.min(90, Math.abs(fwd) * 0.25) * dt * 2.2;
    }

    // Recombine water-relative velocity with water current advection
    player.vx = nfx * fwd + nrx * lat + ecX;
    player.vy = nfy * fwd + nry * lat + ecY;
    player.forwardSpeed = fwd;
    player.lateralSpeed = lat;
    player.speed = Math.hypot(player.vx, player.vy);

    // Record live flow state for HUD telemetry and boat current-push indicator
    const ecSpeed = Math.hypot(ecX, ecY);
    player.currentFlow = {
      x: ecX,
      y: ecY,
      speed: ecSpeed,
      dirAngle: ecSpeed > 0.05 ? Math.atan2(ecY, ecX) : rawCur.dirAngle,
      headingAlignment: ecSpeed > 1 ? (ecX * nfx + ecY * nfy) / ecSpeed : 0,
      trackAlignment: rawCur.alignment || 0,
      zoneName: rawCur.zoneName || "MAIN CHANNEL",
      zoneType: rawCur.zoneType || "ambient",
      tier: rawCur.tier || "CALM",
      tierColor: rawCur.tierColor || "#7cc7d9",
    };

    player.x += player.vx * dt;
    player.y += player.vy * dt;

    // Full sprite, arena boundary, obstacle & hazard collision detection + response effects
    if (window.Collisions && collisionsFx) {
      window.Collisions.resolveAll(
        player,
        { cfg, trackSamples, obstacles, rivals, time: simTime },
        collisionsFx,
        onEvent
      );
    }

    // Track u checks for Charge Pads & Live Current Lane (plus fallback corridor clamp if Collisions absent)
    if (trackSamples && trackSamples.length && cfg) {
      let bestDistSq = Infinity;
      let bestIdx = 0;
      for (let i = 0; i < trackSamples.length; i += 2) {
        const sp = trackSamples[i];
        const dx = player.x - sp.x;
        const dy = player.y - sp.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestDistSq) {
          bestDistSq = d2;
          bestIdx = i;
        }
      }
      const nearest = trackSamples[bestIdx];
      const nextPt = trackSamples[(bestIdx + 1) % trackSamples.length];
      const tdx = nextPt.x - nearest.x;
      const tdy = nextPt.y - nearest.y;
      const tmag = Math.hypot(tdx, tdy) || 1;
      const nx = -tdy / tmag;
      const ny = tdx / tmag;

      const relX = player.x - nearest.x;
      const relY = player.y - nearest.y;
      const signedDist = relX * nx + relY * ny;

      if (!window.Collisions || !collisionsFx) {
        const maxCorridor = cfg.trackWidth * 0.5 - player.sprite.hitboxRadius + 5;
        if (Math.abs(signedDist) > maxCorridor) {
          const sign = signedDist > 0 ? 1 : -1;
          player.x = nearest.x + nx * sign * maxCorridor;
          player.y = nearest.y + ny * sign * maxCorridor;
          const vn = player.vx * nx + player.vy * ny;
          if (vn * sign > 0) {
            player.vx -= (1 + PHYSICS.wallBounce) * vn * nx;
            player.vy -= (1 + PHYSICS.wallBounce) * vn * ny;
          }
        }
      }

      const totalSamples = trackSamples.length;
      const approxU = bestIdx / totalSamples;
      player.inLiveLane = false;
      if (cfg.liveLane && approxU >= cfg.liveLane.start && approxU <= cfg.liveLane.end) {
        if (signedDist > 0 && signedDist < cfg.trackWidth * 0.48) {
          player.inLiveLane = true;
          player.current = Math.min(100, player.current + PHYSICS.laneChargeRate * dt);
        }
      }

      if (cfg.chargePads && player.padCooldown <= 0 && typeof sampleTrackFn === "function") {
        for (const padU of cfg.chargePads) {
          const ps = sampleTrackFn(padU);
          if (Math.hypot(player.x - ps.x, player.y - ps.y) < cfg.trackWidth * 0.42) {
            player.current = Math.min(100, player.current + PHYSICS.padChargeInstant);
            player.padCooldown = 2.0;
            player.pulseFlash = 1.0;
            player.ripples.push({ x: player.x, y: player.y, r: 10, maxR: 54, alpha: 0.9, color: "#00e5ff" });
            if (collisionsFx) {
              collisionsFx.spawnPopup(player.x, player.y - 24, `CHARGE +${PHYSICS.padChargeInstant}%`, "#00e5ff", 0.85);
            }
            if (onEvent) onEvent({ type: "chargePad", gain: PHYSICS.padChargeInstant });
            break;
          }
        }
      }
    }

    // Clamp safely inside logical canvas bounds
    player.x = Math.max(36, Math.min(1280 - 36, player.x));
    player.y = Math.max(36, Math.min(720 - 36, player.y));

    // ==========================================================
    // Movement Animation State & Sprite Transform Updates
    // ==========================================================
    const sprite = player.sprite;
    sprite.rotation = player.angle;
    player.rudderAngle += (-player.steer * 0.62 - player.rudderAngle) * Math.min(1, dt * 14);
    player.slipAngle = player.speed > 18 ? normalizeAngleDiff(Math.atan2(player.vy, player.vx), player.angle) : 0;

    // Smooth lateral banking & acceleration nose pitch
    const targetBank = Math.max(-1, Math.min(1, player.steer * (0.45 + 0.55 * Math.min(1, player.speed / 190))));
    sprite.bankAngle += (targetBank - sprite.bankAngle) * Math.min(1, dt * 10);

    const targetPitch = player.boosting
      ? 1.11
      : fwd > 30
        ? 1.0 + Math.min(0.06, (fwd / PHYSICS.maxSpeed) * 0.06)
        : fwd < -15
          ? 0.95
          : 1.0;
    sprite.pitchScale += (targetPitch - sprite.pitchScale) * Math.min(1, dt * 9);

    // Gentle sinusoidal wave bob (tightens & speeds up slightly as boat planes on water)
    const bobAmp = player.speed > 110 ? 0.9 : 1.7;
    const bobFreq = player.speed > 110 ? 7.5 : 2.8;
    sprite.bobOffset = Math.sin(player.time * bobFreq) * bobAmp;

    // Determine named animation state
    if (player.boosting) sprite.animState = "boost";
    else if (player.drifting) sprite.animState = "drift";
    else if (player.limpMode && player.speed > 8) sprite.animState = "limp";
    else if (fwd < -12) sprite.animState = "reverse";
    else if (Math.abs(player.steer) > 0.25 && player.speed > 35) {
      sprite.animState = player.steer < 0 ? "turnLeft" : "turnRight";
    } else if (player.speed > 20 || throttleInput > 0.1) sprite.animState = "accelerate";
    else sprite.animState = "idle";

    // Sprite frame counter progression (for thruster flicker, capacitor pulse, animations)
    const fps = player.boosting ? 24 : player.drifting ? 18 : player.speed > 30 ? 12 : 6;
    sprite.frameRate = fps;
    sprite.frameTimer += dt;
    if (sprite.frameTimer >= 1 / fps) {
      sprite.frameTimer = 0;
      sprite.frame = (sprite.frame + 1) % 8;
    }

    // Wake ribbon trail points
    const sternX = player.x - Math.cos(player.angle) * (sprite.width * 0.48);
    const sternY = player.y - Math.sin(player.angle) * (sprite.width * 0.48);
    if (player.speed > 16) {
      player.wakeTrail.push({
        x: sternX,
        y: sternY,
        angle: player.angle,
        width: 8 + Math.min(16, player.speed * 0.055),
        alpha: Math.min(0.65, player.speed / 280),
        boost: player.boosting,
        drift: player.drifting,
      });
      if (player.wakeTrail.length > 34) player.wakeTrail.shift();
    } else if (player.wakeTrail.length) {
      player.wakeTrail.shift();
    }

    // Periodic expanding idle ripples
    player.rippleTimer += dt;
    if (player.speed < 45 && player.rippleTimer > 0.58) {
      player.rippleTimer = 0;
      player.ripples.push({
        x: player.x,
        y: player.y + sprite.bobOffset * 0.4,
        r: 14,
        maxR: 38,
        alpha: 0.42,
        color: "rgba(225, 252, 255, 0.8)",
      });
    }

    // Update expanding rings
    for (let i = player.ripples.length - 1; i >= 0; i--) {
      const rp = player.ripples[i];
      rp.r += (rp.maxR - rp.r) * Math.min(1, dt * 3.4) + 14 * dt;
      rp.alpha -= dt * 0.72;
      if (rp.alpha <= 0 || rp.r >= rp.maxR) player.ripples.splice(i, 1);
    }

    // Bow spray, drift rooster-tail, boost plasma sparks
    const hw = sprite.width * 0.5;
    const hh = sprite.height * 0.5;

    if (fwd > 48 && Math.random() < Math.min(0.9, fwd / 230)) {
      const side = Math.random() < 0.5 ? -1 : 1;
      const bowX = player.x + nfx * (hw * 0.52) + nrx * side * (hh * 0.44);
      const bowY = player.y + nfy * (hw * 0.52) + nry * side * (hh * 0.44);
      spawnParticle(player, {
        x: bowX,
        y: bowY,
        vx: nrx * side * (36 + Math.random() * 44) - nfx * (22 + Math.random() * 32),
        vy: nry * side * (36 + Math.random() * 44) - nfy * (22 + Math.random() * 32),
        size: 1.8 + Math.random() * 2.4,
        life: 0.24 + Math.random() * 0.16,
        maxLife: 0.4,
        color: "rgba(235, 253, 255, 0.88)",
        type: "spray",
      });
    }

    // Asymmetric outer spray when turning sharply or drifting
    if ((Math.abs(player.steer) > 0.35 && fwd > 60) || player.drifting) {
      const outerSide = player.steer > 0 ? -1 : 1;
      const count = player.drifting ? 3 : 1;
      for (let i = 0; i < count; i++) {
        const px = player.x - nfx * (Math.random() * 14) + nrx * outerSide * (hh * 0.88);
        const py = player.y - nfy * (Math.random() * 14) + nry * outerSide * (hh * 0.88);
        spawnParticle(player, {
          x: px,
          y: py,
          vx: nrx * outerSide * (55 + Math.random() * 75) - nfx * (30 + Math.random() * 45),
          vy: nry * outerSide * (55 + Math.random() * 75) - nfy * (30 + Math.random() * 45),
          size: player.drifting ? 2.6 + Math.random() * 2.8 : 2 + Math.random() * 1.8,
          life: 0.26 + Math.random() * 0.22,
          maxLife: 0.48,
          color: player.drifting && Math.random() < 0.34 ? "#00e5ff" : "rgba(240, 253, 255, 0.92)",
          type: player.drifting ? "drift" : "spray",
        });
      }
    }

    // Overdrive boost plasma sparks
    if (player.boosting) {
      for (let i = 0; i < 2; i++) {
        const nozSide = i === 0 ? -1 : 1;
        spawnParticle(player, {
          x: sternX + nrx * nozSide * 5.2,
          y: sternY + nry * nozSide * 5.2,
          vx: -nfx * (120 + Math.random() * 110) + (Math.random() - 0.5) * 42,
          vy: -nfy * (120 + Math.random() * 110) + (Math.random() - 0.5) * 42,
          size: 2.2 + Math.random() * 2.6,
          life: 0.16 + Math.random() * 0.16,
          maxLife: 0.32,
          color: Math.random() < 0.45 ? "#ffffff" : sprite.primaryColor,
          type: "boost",
        });
      }
    }

    // Reverse wash bubbles
    if (fwd < -14 && Math.random() < 0.6) {
      const side = Math.random() < 0.5 ? -1 : 1;
      spawnParticle(player, {
        x: player.x - nfx * (hw * 0.72) + nrx * side * 7,
        y: player.y - nfy * (hw * 0.72) + nry * side * 7,
        vx: nfx * (45 + Math.random() * 35) + nrx * side * 26,
        vy: nfy * (45 + Math.random() * 35) + nry * side * 26,
        size: 2 + Math.random() * 2.4,
        life: 0.28,
        maxLife: 0.28,
        color: "rgba(220, 248, 255, 0.8)",
        type: "bubble",
      });
    }

    // Advance particles
    for (let i = player.particles.length - 1; i >= 0; i--) {
      const p = player.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        player.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.exp(-3.2 * dt);
      p.vy *= Math.exp(-3.2 * dt);
    }
  }

  // Draw painted/floating starting grid box under P1 spawn position
  function drawStartBox(ctx, player, t) {
    if (!player || !player.spawn) return;
    const { x, y, angle } = player.spawn;
    const pulse = 0.5 + 0.5 * Math.sin(t * 3.2);

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    const alpha = player.hasMoved ? 0.24 : 0.55 + pulse * 0.22;
    ctx.strokeStyle = player.sprite.primaryColor;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 2.4;

    // Bracket front & side corners (classic racing grid box)
    const bx = 26;
    const by = 17;
    ctx.beginPath();
    ctx.moveTo(bx - 16, -by);
    ctx.lineTo(bx, -by);
    ctx.lineTo(bx, by);
    ctx.lineTo(bx - 16, by);
    ctx.stroke();

    // Subtle P1 label painted slightly behind box
    ctx.fillStyle = player.sprite.primaryColor;
    ctx.globalAlpha = alpha * 0.85;
    ctx.font = "700 9px Bahnschrift, Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("P1", -34, 0);

    ctx.restore();
  }

  // Render wake, ripples, spray, dynamic thruster flames, rudder, and sprite hull
  function render(ctx, player, cfg, t) {
    if (!player || !player.sprite || !player.sprite.visible) return;
    const sp = player.sprite;
    const isNight = Boolean(cfg && cfg.theme && cfg.theme.isNight);

    // 1. Expanding idle/charge ripples
    ctx.save();
    for (const rp of player.ripples) {
      ctx.strokeStyle = rp.color;
      ctx.globalAlpha = Math.max(0, rp.alpha);
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.62, player.angle, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // 2. Trailing V-wake foam ribbon
    if (player.wakeTrail.length > 2) {
      ctx.save();
      for (let i = 1; i < player.wakeTrail.length; i++) {
        const a = player.wakeTrail[i - 1];
        const b = player.wakeTrail[i];
        const frac = i / player.wakeTrail.length;
        const spread = (1 - frac) * 18 + b.width * 0.45;
        const anx = -Math.sin(a.angle);
        const any = Math.cos(a.angle);
        const bnx = -Math.sin(b.angle);
        const bny = Math.cos(b.angle);

        ctx.strokeStyle = b.boost ? sp.primaryColor : b.drift ? "#9efaff" : "rgba(235, 253, 255, 0.86)";
        ctx.globalAlpha = frac * b.alpha * (b.boost ? 0.62 : 0.46);
        ctx.lineWidth = 1.4 + (1 - frac) * 2.2;
        ctx.beginPath();
        ctx.moveTo(a.x + anx * spread, a.y + any * spread);
        ctx.lineTo(b.x + bnx * spread, b.y + bny * spread);
        ctx.moveTo(a.x - anx * spread, a.y - any * spread);
        ctx.lineTo(b.x - bnx * spread, b.y - bny * spread);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3. Spray / drift / boost particles
    ctx.save();
    for (const p of player.particles) {
      const lifeRatio = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = lifeRatio * 0.9;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.55 + lifeRatio * 0.55), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 4. Boat local transform using configured sprite origin, scale, opacity, banking & pitch
    const drawW = sp.width * sp.scale;
    const drawH = sp.height * sp.scale;
    const anchorOffsetX = (sp.originX - 0.5) * drawW;
    const anchorOffsetY = (sp.originY - 0.5) * drawH;
    const bankCompression = 1 - Math.abs(sp.bankAngle) * 0.14;
    const flipX = sp.flipX ? -1 : 1;
    const flipY = sp.flipY ? -1 : 1;

    ctx.save();
    ctx.translate(player.x, player.y + sp.bobOffset);
    ctx.rotate(sp.rotation);
    ctx.globalAlpha = sp.opacity;

    // Optional forward headlight cone (prominent in twilight harbor Level 2)
    if (isNight) {
      const coneLen = player.boosting ? 135 : 95;
      const beam = ctx.createLinearGradient(drawW * 0.45, 0, drawW * 0.45 + coneLen, 0);
      beam.addColorStop(0, "rgba(220, 248, 255, 0.34)");
      beam.addColorStop(1, "rgba(220, 248, 255, 0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(drawW * 0.42, 0);
      ctx.lineTo(drawW * 0.42 + coneLen, -32);
      ctx.lineTo(drawW * 0.42 + coneLen, 32);
      ctx.closePath();
      ctx.fill();
    }

    // Dynamic drop shadow scaled by lift/boost
    const boostLift = player.boosting ? 2.6 : 0;
    ctx.save();
    ctx.translate(sp.shadowOffsetX + boostLift, sp.shadowOffsetY + boostLift);
    ctx.scale(sp.pitchScale * flipX, bankCompression * flipY);
    ctx.fillStyle = sp.shadowColor;
    ctx.beginPath();
    ctx.moveTo(drawW * 0.5, 0);
    ctx.quadraticCurveTo(drawW * 0.16, -drawH * 0.58, -drawW * 0.48, -drawH * 0.48);
    ctx.lineTo(-drawW * 0.42, 0);
    ctx.lineTo(-drawW * 0.48, drawH * 0.48);
    ctx.quadraticCurveTo(drawW * 0.16, drawH * 0.58, drawW * 0.5, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Animated stern rudder blade (rotates opposite steering direction)
    ctx.save();
    ctx.translate(-drawW * 0.45, 0);
    ctx.rotate(player.rudderAngle);
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(-6, -1.6, 7, 3.2);
    ctx.restore();

    // Dual animated hydro-jet thruster flames
    const flicker = 0.8 + 0.35 * Math.sin(t * 42 + sp.frame);
    const thrustNorm = Math.max(0, Math.min(1, player.forwardSpeed / PHYSICS.maxSpeed));
    const jetLen = player.boosting
      ? (22 + Math.random() * 9) * flicker
      : player.forwardSpeed > 12
        ? (6 + thrustNorm * 14) * flicker
        : player.throttle > 0.1
          ? 7 * flicker
          : 2.5 + Math.sin(t * 7) * 1.1;

    const jetColor = player.boosting
      ? "#ffffff"
      : player.limpMode
        ? "#ff4d6d"
        : player.drifting
          ? "#4cff9f"
          : sp.primaryColor;

    [-drawH * 0.22, drawH * 0.22].forEach((py) => {
      ctx.save();
      ctx.translate(-drawW * 0.48, py);
      ctx.fillStyle = jetColor;
      ctx.shadowColor = jetColor;
      ctx.shadowBlur = player.boosting ? 18 : 9;
      ctx.globalAlpha = player.limpMode ? 0.55 + Math.random() * 0.3 : 0.88;
      ctx.beginPath();
      ctx.moveTo(0, -3.2);
      ctx.lineTo(-jetLen, 0);
      ctx.lineTo(0, 3.2);
      ctx.closePath();
      ctx.fill();

      // Hot inner core
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(0, -1.5);
      ctx.lineTo(-jetLen * 0.52, 0);
      ctx.lineTo(0, 1.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });

    // Apply banking roll, pitch lift, and sprite scale around configured origin
    ctx.save();
    ctx.scale(sp.pitchScale * flipX, bankCompression * flipY);
    ctx.translate(-anchorOffsetX, -anchorOffsetY);

    // Subtle energy glow halo under hull (intensifies on boost / drift / charge pad)
    const auraStrength = player.boosting ? 1 : player.pulseFlash > 0 ? player.pulseFlash : player.drifting ? 0.65 : 0;
    ctx.shadowColor = player.drifting && !player.boosting ? "#4cff9f" : sp.glowColor;
    ctx.shadowBlur = sp.glowBlur + auraStrength * 14;

    // Draw cached supersampled player boat sprite
    const destW = sp.cacheWidth * sp.scale;
    const destH = sp.cacheHeight * sp.scale;
    ctx.drawImage(player.spriteCanvas, -destW / 2, -destH / 2, destW, destH);
    ctx.shadowBlur = 0;

    // Collision / status feedback flashes directly on hull
    if ((player.hitFlash || 0) > 0.05) {
      ctx.strokeStyle = player.lastCollisionType === "arc" ? "#ff4d6d" : "#ffd166";
      ctx.globalAlpha = Math.min(0.95, player.hitFlash);
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.ellipse(0, 0, drawW * 0.56, drawH * 0.62, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if ((player.surgeTimer || 0) > 0) {
      ctx.strokeStyle = "#4cff9f";
      ctx.globalAlpha = 0.5 + 0.35 * Math.sin(t * 16);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, drawW * 0.6, drawH * 0.66, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if ((player.stallTimer || 0) > 0) {
      ctx.strokeStyle = "#ff4d6d";
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.75 + Math.random() * 0.25;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + t * 18;
        const rr = drawH * (0.55 + Math.random() * 0.35);
        const px = Math.cos(a) * rr * 1.45;
        const py = Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
    if ((player.invulnTimer || 0) > 0) {
      ctx.strokeStyle = "rgba(0, 229, 255, 0.7)";
      ctx.globalAlpha = 0.4 + 0.35 * Math.sin(t * 18);
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, drawW * 0.58, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Live animated hull capacitor bars (reflect current % 0..100)
    const chargeRatio = player.current / 100;
    const barColor = player.limpMode ? "#ff4d6d" : player.drifting ? "#4cff9f" : player.boosting ? "#ffffff" : "#7cf9ff";
    ctx.fillStyle = barColor;
    ctx.globalAlpha = player.limpMode ? 0.4 + Math.sin(t * 20) * 0.35 : 0.92;
    [-drawH * 0.33, drawH * 0.33].forEach((by) => {
      const bw = 12 * chargeRatio;
      ctx.fillRect(-drawW * 0.24, by - 1.1, bw, 2.2);
    });

    // Dynamic bank shading cue (highlights upper edge while rolling into turns)
    if (Math.abs(sp.bankAngle) > 0.08) {
      ctx.strokeStyle = "rgba(255,255,255,0.45)";
      ctx.lineWidth = 1.6;
      ctx.globalAlpha = Math.abs(sp.bankAngle) * 0.7;
      const side = sp.bankAngle > 0 ? -1 : 1;
      ctx.beginPath();
      ctx.moveTo(drawW * 0.36, side * drawH * 0.14);
      ctx.quadraticCurveTo(0, side * drawH * 0.42, -drawW * 0.34, side * drawH * 0.36);
      ctx.stroke();
    }

    ctx.restore();
    ctx.restore();

    // 5. Subtle live current-push vector arrow anchored around the boat when flow is active
    if (player.currentFlow && player.currentFlow.speed > 26) {
      const cf = player.currentFlow;
      const pushLen = Math.min(34, 10 + cf.speed * 0.16);
      const pushColor =
        cf.zoneType === "headwind"
          ? "#ff5a76"
          : cf.zoneType === "cross"
            ? "#ffb300"
            : cf.zoneType === "eddy"
              ? "#c084fc"
              : "#4cff9f";

      ctx.save();
      ctx.translate(player.x, player.y + sp.bobOffset);
      ctx.rotate(cf.dirAngle);
      ctx.strokeStyle = pushColor;
      ctx.fillStyle = pushColor;
      ctx.globalAlpha = Math.min(0.85, 0.35 + cf.speed / 160);
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(22, 0);
      ctx.lineTo(22 + pushLen, 0);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(26 + pushLen, 0);
      ctx.lineTo(19 + pushLen, -4);
      ctx.lineTo(19 + pushLen, 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 6. Crisp P1 overhead micro-tag (fades out softly once moving so view stays clean)
    if (!player.hasMoved) {
      const bob = Math.sin(t * 4) * 2;
      ctx.save();
      ctx.translate(player.x, player.y - 28 + bob);
      ctx.fillStyle = "rgba(6, 16, 28, 0.85)";
      ctx.strokeStyle = sp.primaryColor;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(-18, -9, 36, 16, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = sp.primaryColor;
      ctx.font = "700 9px Bahnschrift, Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("YOU", 0, -0.5);
      ctx.restore();
    }
  }

  function getHudTelemetry(player) {
    if (!player) {
      return {
        speedKnots: 0,
        currentPct: 100,
        animState: "idle",
        boosting: false,
        drifting: false,
        flow: null,
      };
    }
    const cf = player.currentFlow || {
      speed: 0,
      dirAngle: 0,
      headingAlignment: 0,
      trackAlignment: 0,
      zoneName: "MAIN CHANNEL",
      zoneType: "ambient",
      tier: "CALM",
      tierColor: "#7cc7d9",
    };
    const flowKnots = Math.round((cf.speed / PHYSICS.maxSpeed) * 72);
    const flowEffect =
      cf.speed < 20
        ? "CALM"
        : cf.headingAlignment > 0.45
          ? "WITH"
          : cf.headingAlignment < -0.45
            ? "AGAINST"
            : "CROSS";
    return {
      speedKnots: Math.round((player.speed / PHYSICS.maxSpeed) * 72),
      waterSpeedKnots: Math.round((Math.abs(player.forwardSpeed) / PHYSICS.maxSpeed) * 72),
      currentPct: Math.round(player.current),
      animState: player.sprite.animState,
      boosting: player.boosting,
      drifting: player.drifting,
      limpMode: player.limpMode,
      stalling: (player.stallTimer || 0) > 0,
      surging: (player.surgeTimer || 0) > 0,
      position: { x: Math.round(player.x), y: Math.round(player.y) },
      rotationDeg: Math.round(((player.angle * 180) / Math.PI + 360) % 360),
      flow: {
        knots: flowKnots,
        dirDeg: Math.round(((cf.dirAngle * 180) / Math.PI + 360) % 360),
        zoneName: cf.zoneName,
        zoneType: cf.zoneType,
        tier: cf.tier,
        tierColor: cf.tierColor,
        effect: flowEffect,
      },
    };
  }

  window.PlayerBoat = {
    DEFAULT_SPRITE,
    PHYSICS,
    createPlayer,
    applyLevelTheme,
    configureSprite,
    setStartPosition,
    update,
    render,
    drawStartBox,
    getHudTelemetry,
  };
})();
