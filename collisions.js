(() => {
  "use strict";

  const WALL_INSET = 20; // Concrete breakwater inner lip on 1280x720 arena
  const CORNER_SHOALS = [
    { cx: 0, cy: 0, r: 175 },
    { cx: 1280, cy: 0, r: 190 },
    { cx: 1280, cy: 720, r: 190 },
    { cx: 0, cy: 720, r: 175 },
  ];

  // ==========================================================
  // Geometry & Intersection Primitives
  // ==========================================================
  function getSpriteOBB(x, y, angle, width, height) {
    const hw = width * 0.5;
    const hh = height * 0.5;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const ux = cos;
    const uy = sin;
    const vx = -sin;
    const vy = cos;
    return {
      cx: x,
      cy: y,
      hw,
      hh,
      axes: [
        { x: ux, y: uy },
        { x: vx, y: vy },
      ],
      corners: [
        { x: x + ux * hw + vx * hh, y: y + uy * hw + vy * hh },
        { x: x - ux * hw + vx * hh, y: y - uy * hw + vy * hh },
        { x: x - ux * hw - vx * hh, y: y - uy * hw - vy * hh },
        { x: x + ux * hw - vx * hh, y: y + uy * hw - vy * hh },
      ],
    };
  }

  function projectCorners(corners, axis) {
    let min = Infinity;
    let max = -Infinity;
    for (const c of corners) {
      const p = c.x * axis.x + c.y * axis.y;
      if (p < min) min = p;
      if (p > max) max = p;
    }
    return { min, max };
  }

  // Separating Axis Theorem (SAT) test between two Oriented Bounding Boxes
  function testOBBOverlap(a, b) {
    const axes = [a.axes[0], a.axes[1], b.axes[0], b.axes[1]];
    let minOverlap = Infinity;
    let bestAxis = null;

    for (const axis of axes) {
      const pa = projectCorners(a.corners, axis);
      const pb = projectCorners(b.corners, axis);
      const overlap = Math.min(pa.max, pb.max) - Math.max(pa.min, pb.min);
      if (overlap <= 0) return { hit: false, depth: 0, nx: 0, ny: 0 };
      if (overlap < minOverlap) {
        minOverlap = overlap;
        bestAxis = axis;
      }
    }

    // Orient normal from B toward A
    const dx = a.cx - b.cx;
    const dy = a.cy - b.cy;
    let nx = bestAxis.x;
    let ny = bestAxis.y;
    if (dx * nx + dy * ny < 0) {
      nx = -nx;
      ny = -ny;
    }
    return { hit: true, depth: minOverlap, nx, ny };
  }

  function testCircleCircle(ax, ay, ar, bx, by, br) {
    const dx = ax - bx;
    const dy = ay - by;
    const dist = Math.hypot(dx, dy);
    const minDist = ar + br;
    if (dist >= minDist) return { hit: false, depth: 0, nx: 0, ny: 0 };
    const nx = dist > 0.0001 ? dx / dist : 1;
    const ny = dist > 0.0001 ? dy / dist : 0;
    return { hit: true, depth: minDist - dist, nx, ny };
  }

  // Test circle against oriented rectangle (center rx, ry, full rw, rh, rotation angle)
  function testCircleOrientedRect(cx, cy, cr, rx, ry, rw, rh, angle = 0) {
    const cos = Math.cos(-angle);
    const sin = Math.sin(-angle);
    const relX = cx - rx;
    const relY = cy - ry;
    const lx = relX * cos - relY * sin;
    const ly = relX * sin + relY * cos;

    const hw = rw * 0.5;
    const hh = rh * 0.5;
    const clampedX = Math.max(-hw, Math.min(hw, lx));
    const clampedY = Math.max(-hh, Math.min(hh, ly));
    const dx = lx - clampedX;
    const dy = ly - clampedY;
    const distSq = dx * dx + dy * dy;

    if (distSq >= cr * cr) return { hit: false, depth: 0, nx: 0, ny: 0 };

    let lnx = 0;
    let lny = 0;
    let depth = 0;
    if (distSq > 0.0001) {
      const dist = Math.sqrt(distSq);
      lnx = dx / dist;
      lny = dy / dist;
      depth = cr - dist;
    } else {
      // Center is inside rect — push out along shallowest axis
      const px = hw - Math.abs(lx);
      const py = hh - Math.abs(ly);
      if (px < py) {
        lnx = lx >= 0 ? 1 : -1;
        depth = px + cr;
      } else {
        lny = ly >= 0 ? 1 : -1;
        depth = py + cr;
      }
    }

    // Rotate normal back to world space
    const wcos = Math.cos(angle);
    const wsin = Math.sin(angle);
    return {
      hit: true,
      depth,
      nx: lnx * wcos - lny * wsin,
      ny: lnx * wsin + lny * wcos,
    };
  }

  function pointInPolygon(x, y, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0];
      const yi = poly[i][1];
      const xj = poly[j][0];
      const yj = poly[j][1];
      const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi || 1e-6) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function testCirclePolygon(cx, cy, cr, poly) {
    const inside = pointInPolygon(cx, cy, poly);
    let minDistSq = Infinity;
    let closestX = 0;
    let closestY = 0;

    for (let i = 0; i < poly.length; i++) {
      const a = poly[i];
      const b = poly[(i + 1) % poly.length];
      const abx = b[0] - a[0];
      const aby = b[1] - a[1];
      const lenSq = abx * abx + aby * aby || 1;
      const t = Math.max(0, Math.min(1, ((cx - a[0]) * abx + (cy - a[1]) * aby) / lenSq));
      const px = a[0] + abx * t;
      const py = a[1] + aby * t;
      const dx = cx - px;
      const dy = cy - py;
      const d2 = dx * dx + dy * dy;
      if (d2 < minDistSq) {
        minDistSq = d2;
        closestX = px;
        closestY = py;
      }
    }

    const dist = Math.sqrt(minDistSq);
    if (!inside && dist >= cr) return { hit: false, depth: 0, nx: 0, ny: 0 };

    let nx = dist > 0.0001 ? (cx - closestX) / dist : 0;
    let ny = dist > 0.0001 ? (cy - closestY) / dist : -1;
    if (inside) {
      nx = -nx;
      ny = -ny;
      return { hit: true, depth: dist + cr, nx, ny };
    }
    return { hit: true, depth: cr - dist, nx, ny };
  }

  function distanceToSegment(px, py, ax, ay, bx, by) {
    const abx = bx - ax;
    const aby = by - ay;
    const lenSq = abx * abx + aby * aby || 1;
    const t = Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / lenSq));
    const qx = ax + abx * t;
    const qy = ay + aby * t;
    return { dist: Math.hypot(px - qx, py - qy), qx, qy, t };
  }

  // ==========================================================
  // Obstacle Builder per Arena
  // ==========================================================
  function buildObstacles(cfg, sampleTrackFn, buoys = []) {
    const rocks = (cfg.rocks || []).map(([x, y, r], i) => ({
      id: `rock-${i}`,
      kind: "rock",
      x,
      y,
      r: r * 0.9,
    }));

    // Smooth island polygon matching visual shoreline approximation
    const islands = (cfg.islands || []).map((isl, i) => ({
      id: `island-${i}`,
      kind: "island",
      points: isl.points,
    }));

    // Arc gate pylons + dynamic energized bolt line metadata
    const halfW = (cfg.trackWidth || 96) * 0.5 + 12;
    const arcGates = (cfg.arcGates || []).map((u, idx) => {
      const s = sampleTrackFn(u);
      const p1 = { x: s.x - s.nx * halfW, y: s.y - s.ny * halfW };
      const p2 = { x: s.x + s.nx * halfW, y: s.y + s.ny * halfW };
      return {
        id: `arc-${idx}`,
        idx,
        u,
        x: s.x,
        y: s.y,
        angle: s.angle,
        nx: s.nx,
        ny: s.ny,
        pylons: [
          { x: p1.x, y: p1.y, r: 9.5 },
          { x: p2.x, y: p2.y, r: 9.5 },
        ],
        p1,
        p2,
      };
    });

    // Start/finish side pontoons
    const sf = sampleTrackFn(cfg.startU || 0.02);
    const ptDist = (cfg.trackWidth || 96) * 0.5 + 14;
    const pontoons = [-1, 1].map((side, i) => ({
      id: `pontoon-${i}`,
      kind: "pontoon",
      x: sf.x + sf.nx * side * ptDist,
      y: sf.y + sf.ny * side * ptDist,
      w: 32,
      h: 20,
      angle: sf.angle,
    }));

    // Docks (stored top-left in arena config -> convert to center for OBB test)
    const docks = (cfg.docks || []).map((d, i) => {
      const cos = Math.cos(d.angle || 0);
      const sin = Math.sin(d.angle || 0);
      const cx = d.x + (d.w * 0.5) * cos - (d.h * 0.5) * sin;
      const cy = d.y + (d.w * 0.5) * sin + (d.h * 0.5) * cos;
      return {
        id: `dock-${i}`,
        kind: "dock",
        x: cx,
        y: cy,
        w: d.w,
        h: d.h,
        angle: d.angle || 0,
      };
    });

    return {
      rocks,
      islands,
      arcGates,
      pontoons,
      docks,
      buoys,
    };
  }

  function isArcGateHot(gate, t) {
    const cycle = (t * 0.85 + gate.idx * 0.72) % 2.6;
    return {
      isHot: cycle > 1.45,
      isWarning: cycle > 0.9 && cycle <= 1.45,
      cycle,
    };
  }

  // ==========================================================
  // Collision Response Effects Manager (Sparks, Splashes, Rings, Shake, Popups)
  // ==========================================================
  function createEffects() {
    return {
      particles: [],
      rings: [],
      popups: [],
      shakeTime: 0,
      shakeMag: 0,
      shakeX: 0,
      shakeY: 0,
      flashAlpha: 0,
      flashColor: "#ff4d6d",

      addShake(magnitude, duration = 0.2) {
        this.shakeMag = Math.max(this.shakeMag, magnitude);
        this.shakeTime = Math.max(this.shakeTime, duration);
      },

      addFlash(color, alpha = 0.28) {
        this.flashColor = color;
        this.flashAlpha = Math.max(this.flashAlpha, alpha);
      },

      spawnBurst(x, y, options = {}) {
        const count = options.count || 10;
        const color = options.color || "#ffffff";
        const colorAlt = options.colorAlt || color;
        const speedMin = options.speedMin ?? 55;
        const speedMax = options.speedMax ?? 165;
        const sizeMin = options.sizeMin ?? 2;
        const sizeMax = options.sizeMax ?? 4.5;
        const lifeMin = options.lifeMin ?? 0.22;
        const lifeMax = options.lifeMax ?? 0.5;
        const baseAngle = options.dirAngle ?? 0;
        const spread = options.spread ?? Math.PI * 2;
        const kind = options.kind || "spark";

        for (let i = 0; i < count; i++) {
          if (this.particles.length > 260) this.particles.shift();
          const a = baseAngle + (Math.random() - 0.5) * spread;
          const spd = speedMin + Math.random() * (speedMax - speedMin);
          const life = lifeMin + Math.random() * (lifeMax - lifeMin);
          this.particles.push({
            x,
            y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            size: sizeMin + Math.random() * (sizeMax - sizeMin),
            life,
            maxLife: life,
            color: i % 2 === 0 ? color : colorAlt,
            kind,
          });
        }
      },

      spawnRing(x, y, color = "#00e5ff", maxR = 52, lineWidth = 2.6) {
        if (this.rings.length > 24) this.rings.shift();
        this.rings.push({ x, y, r: 8, maxR, alpha: 0.92, color, lineWidth });
      },

      spawnPopup(x, y, text, color = "#ffffff", life = 0.95) {
        if (this.popups.length > 14) this.popups.shift();
        this.popups.push({ x, y, vy: -38, text, color, life, maxLife: life });
      },

      update(dt) {
        if (this.shakeTime > 0) {
          this.shakeTime = Math.max(0, this.shakeTime - dt);
          const falloff = this.shakeTime > 0 ? Math.min(1, this.shakeTime / 0.25) : 0;
          const mag = this.shakeMag * falloff;
          this.shakeX = (Math.random() * 2 - 1) * mag;
          this.shakeY = (Math.random() * 2 - 1) * mag;
          if (this.shakeTime === 0) {
            this.shakeMag = 0;
            this.shakeX = 0;
            this.shakeY = 0;
          }
        }

        if (this.flashAlpha > 0) {
          this.flashAlpha = Math.max(0, this.flashAlpha - dt * 1.45);
        }

        for (let i = this.particles.length - 1; i >= 0; i--) {
          const p = this.particles[i];
          p.life -= dt;
          if (p.life <= 0) {
            this.particles.splice(i, 1);
            continue;
          }
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vx *= Math.exp(-3.6 * dt);
          p.vy *= Math.exp(-3.6 * dt);
        }

        for (let i = this.rings.length - 1; i >= 0; i--) {
          const r = this.rings[i];
          r.r += (r.maxR - r.r) * Math.min(1, dt * 6.5) + 22 * dt;
          r.alpha -= dt * 1.55;
          if (r.alpha <= 0 || r.r >= r.maxR) this.rings.splice(i, 1);
        }

        for (let i = this.popups.length - 1; i >= 0; i--) {
          const pop = this.popups[i];
          pop.life -= dt;
          if (pop.life <= 0) {
            this.popups.splice(i, 1);
            continue;
          }
          pop.y += pop.vy * dt;
          pop.vy *= Math.exp(-2.8 * dt);
        }
      },

      renderWorld(ctx) {
        // Shockwave rings
        ctx.save();
        for (const r of this.rings) {
          ctx.strokeStyle = r.color;
          ctx.globalAlpha = Math.max(0, r.alpha);
          ctx.lineWidth = r.lineWidth;
          ctx.beginPath();
          ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();

        // Impact sparks / droplets / electric streaks
        ctx.save();
        for (const p of this.particles) {
          const ratio = Math.max(0, p.life / p.maxLife);
          ctx.globalAlpha = ratio;
          ctx.fillStyle = p.color;
          ctx.strokeStyle = p.color;
          if (p.kind === "spark" || p.kind === "electric") {
            ctx.lineWidth = p.kind === "electric" ? 2.2 : 1.9;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x - p.vx * 0.032, p.y - p.vy * 0.032);
            ctx.stroke();
          } else {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * (0.45 + ratio * 0.55), 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();

        // Floating world callout text
        ctx.save();
        ctx.font = "800 11px Bahnschrift, Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        for (const pop of this.popups) {
          const ratio = Math.max(0, pop.life / pop.maxLife);
          ctx.globalAlpha = Math.min(1, ratio * 1.4);
          ctx.fillStyle = "rgba(4, 12, 24, 0.78)";
          const w = ctx.measureText(pop.text).width + 12;
          ctx.beginPath();
          ctx.roundRect(pop.x - w * 0.5, pop.y - 9, w, 18, 6);
          ctx.fill();
          ctx.fillStyle = pop.color;
          ctx.fillText(pop.text, pop.x, pop.y + 0.5);
        }
        ctx.restore();
      },

      renderOverlay(ctx, width, height) {
        if (this.flashAlpha <= 0.005) return;
        ctx.save();
        const grad = ctx.createRadialGradient(
          width * 0.5,
          height * 0.5,
          width * 0.24,
          width * 0.5,
          height * 0.5,
          width * 0.62
        );
        grad.addColorStop(0, "rgba(0,0,0,0)");
        grad.addColorStop(1, this.flashColor);
        ctx.globalAlpha = this.flashAlpha;
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      },

      clear() {
        this.particles.length = 0;
        this.rings.length = 0;
        this.popups.length = 0;
        this.shakeTime = 0;
        this.shakeMag = 0;
        this.shakeX = 0;
        this.shakeY = 0;
        this.flashAlpha = 0;
      },
    };
  }

  // ==========================================================
  // Physics Bounce & Effect Triggers
  // ==========================================================
  function applyImpulseAndBounce(player, nx, ny, depth, restitution = 0.48, friction = 0.08) {
    player.x += nx * depth;
    player.y += ny * depth;

    const vn = player.vx * nx + player.vy * ny;
    let impactSpeed = 0;
    if (vn < 0) {
      impactSpeed = -vn;
      player.vx -= (1 + restitution) * vn * nx;
      player.vy -= (1 + restitution) * vn * ny;
      // Tangential friction scrub on hard scrape
      const tx = -ny;
      const ty = nx;
      const vt = player.vx * tx + player.vy * ty;
      player.vx -= vt * friction * tx;
      player.vy -= vt * friction * ty;
    }
    player.speed = Math.hypot(player.vx, player.vy);
    return impactSpeed;
  }

  function triggerImpactFX(player, fx, type, x, y, nx, ny, impactSpeed, drainPct, onEvent) {
    const dirAngle = Math.atan2(ny, nx);
    player.hitFlash = Math.max(player.hitFlash || 0, type === "arc" ? 1.0 : 0.72);
    player.lastCollisionType = type;

    if (drainPct > 0 && (player.invulnTimer || 0) <= 0) {
      player.current = Math.max(0, player.current - drainPct);
    }

    if (type === "arc") {
      fx.spawnBurst(x, y, {
        count: 18,
        color: "#ff4d6d",
        colorAlt: "#00f0ff",
        speedMin: 80,
        speedMax: 240,
        lifeMin: 0.25,
        lifeMax: 0.55,
        kind: "electric",
      });
      fx.spawnRing(x, y, "#ff4d6d", 68, 3.4);
      fx.spawnPopup(x, y - 24, `ARC SHOCK -${drainPct}%`, "#ff6b86", 1.15);
      fx.addShake(9, 0.34);
      fx.addFlash("#ff4d6d", 0.38);
      if (onEvent) onEvent({ type: "collision", kind: "arc", drain: drainPct, impactSpeed });
      return;
    }

    if (type === "sprite") {
      fx.spawnBurst(x, y, {
        count: 14,
        color: "#ffd166",
        colorAlt: "#e0fbff",
        speedMin: 60,
        speedMax: 190,
        dirAngle,
        spread: Math.PI * 1.4,
        kind: "spark",
      });
      fx.spawnRing(x, y, "#ffd166", 46, 2.4);
      if (drainPct > 0) fx.spawnPopup(x, y - 22, `HULL HIT -${drainPct}%`, "#ffd166", 0.85);
      fx.addShake(Math.min(7, 2.5 + impactSpeed * 0.025), 0.22);
      fx.addFlash("#ffb300", 0.2);
      if (onEvent) onEvent({ type: "collision", kind: "sprite", drain: drainPct, impactSpeed });
      return;
    }

    if (type === "obstacle") {
      fx.spawnBurst(x, y, {
        count: 12,
        color: "#ffffff",
        colorAlt: "#ffb300",
        speedMin: 55,
        speedMax: 175,
        dirAngle,
        spread: Math.PI * 1.1,
        kind: "spark",
      });
      fx.spawnRing(x, y, "#7cf9ff", 44, 2.4);
      if (drainPct > 0) fx.spawnPopup(x, y - 22, `IMPACT -${drainPct}%`, "#ff9e7d", 0.85);
      fx.addShake(Math.min(7.5, 2 + impactSpeed * 0.026), 0.24);
      fx.addFlash("#ff8a65", 0.18);
      if (onEvent) onEvent({ type: "collision", kind: "obstacle", drain: drainPct, impactSpeed });
      return;
    }

    // Arena / buoy boundary splash bounce
    fx.spawnBurst(x, y, {
      count: 9,
      color: "rgba(235, 253, 255, 0.95)",
      colorAlt: "#7cf9ff",
      speedMin: 40,
      speedMax: 130,
      dirAngle,
      spread: Math.PI * 1.0,
      kind: "splash",
    });
    fx.spawnRing(x, y, "rgba(235, 253, 255, 0.85)", 38, 2.0);
    if (drainPct > 0) fx.spawnPopup(x, y - 20, `BUMP -${drainPct}%`, "#9efaff", 0.78);
    fx.addShake(Math.min(5.5, 1.4 + impactSpeed * 0.02), 0.16);
    if (onEvent) onEvent({ type: "collision", kind: "boundary", drain: drainPct, impactSpeed });
  }

  // ==========================================================
  // Main Collision Resolver
  // ==========================================================
  function resolveAll(player, context, fx, onEvent) {
    const summary = {
      hitCount: 0,
      boundaryHit: false,
      obstacleHit: false,
      spriteHit: false,
      arcHit: false,
    };
    if (!player || !context) return summary;

    const { cfg, trackSamples, obstacles, rivals, movingHazards, time = 0 } = context;
    const radius = player.sprite ? player.sprite.hitboxRadius || 14 : 14;
    const pW = player.sprite && player.sprite.collisionBox ? player.sprite.collisionBox.width : 42;
    const pH = player.sprite && player.sprite.collisionBox ? player.sprite.collisionBox.height : 22;

    // 1. Arena Outer Seawall Boundaries (1280x720 inner concrete lip)
    const minX = WALL_INSET + radius;
    const maxX = 1280 - WALL_INSET - radius;
    const minY = WALL_INSET + radius;
    const maxY = 720 - WALL_INSET - radius;

    if (player.x < minX) {
      const spd = applyImpulseAndBounce(player, 1, 0, minX - player.x, 0.5, 0.1);
      summary.boundaryHit = true;
      summary.hitCount++;
      if (spd > 45 && player.wallCooldown <= 0) {
        player.wallCooldown = 0.42;
        triggerImpactFX(player, fx, "boundary", WALL_INSET + 2, player.y, 1, 0, spd, spd > 100 ? 6 : 0, onEvent);
      }
    } else if (player.x > maxX) {
      const spd = applyImpulseAndBounce(player, -1, 0, player.x - maxX, 0.5, 0.1);
      summary.boundaryHit = true;
      summary.hitCount++;
      if (spd > 45 && player.wallCooldown <= 0) {
        player.wallCooldown = 0.42;
        triggerImpactFX(player, fx, "boundary", 1280 - WALL_INSET - 2, player.y, -1, 0, spd, spd > 100 ? 6 : 0, onEvent);
      }
    }

    if (player.y < minY) {
      const spd = applyImpulseAndBounce(player, 0, 1, minY - player.y, 0.5, 0.1);
      summary.boundaryHit = true;
      summary.hitCount++;
      if (spd > 45 && player.wallCooldown <= 0) {
        player.wallCooldown = 0.42;
        triggerImpactFX(player, fx, "boundary", player.x, WALL_INSET + 2, 0, 1, spd, spd > 100 ? 6 : 0, onEvent);
      }
    } else if (player.y > maxY) {
      const spd = applyImpulseAndBounce(player, 0, -1, player.y - maxY, 0.5, 0.1);
      summary.boundaryHit = true;
      summary.hitCount++;
      if (spd > 45 && player.wallCooldown <= 0) {
        player.wallCooldown = 0.42;
        triggerImpactFX(player, fx, "boundary", player.x, 720 - WALL_INSET - 2, 0, -1, spd, spd > 100 ? 6 : 0, onEvent);
      }
    }

    // 2. Corner Shoal Arc Boundaries
    for (const c of CORNER_SHOALS) {
      const dx = player.x - c.cx;
      const dy = player.y - c.cy;
      const dist = Math.hypot(dx, dy);
      const minDist = c.r + radius + 4;
      if (dist < minDist) {
        const nx = dist > 0.001 ? dx / dist : 1;
        const ny = dist > 0.001 ? dy / dist : 1;
        const spd = applyImpulseAndBounce(player, nx, ny, minDist - dist, 0.46, 0.12);
        summary.boundaryHit = true;
        summary.hitCount++;
        if (spd > 55 && player.wallCooldown <= 0) {
          player.wallCooldown = 0.42;
          triggerImpactFX(player, fx, "obstacle", player.x - nx * radius, player.y - ny * radius, nx, ny, spd, 6, onEvent);
        }
      }
    }

    // 3. Track Corridor Buoy-Line Boundary Collision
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
      const signedDist = (player.x - nearest.x) * nx + (player.y - nearest.y) * ny;
      const maxCorridor = cfg.trackWidth * 0.5 - radius + 6;

      if (Math.abs(signedDist) > maxCorridor) {
        const sign = signedDist > 0 ? 1 : -1;
        const inNx = -nx * sign;
        const inNy = -ny * sign;
        const depth = Math.abs(signedDist) - maxCorridor;
        const spd = applyImpulseAndBounce(player, inNx, inNy, depth, 0.44, 0.08);
        summary.boundaryHit = true;
        summary.hitCount++;

        if (spd > 52 && player.wallCooldown <= 0) {
          player.wallCooldown = 0.4;
          const drain = spd > 115 ? 8 : spd > 78 ? 5 : 0;
          triggerImpactFX(
            player,
            fx,
            "boundary",
            player.x - inNx * radius,
            player.y - inNy * radius,
            inNx,
            inNy,
            spd,
            drain,
            onEvent
          );
        }
      }
    }

    // 4. Static Arena Obstacles (Islands, Rocks, Docks, Pontoons, Arc Gate Pylons)
    if (obstacles) {
      // Rocks
      for (const rock of obstacles.rocks) {
        const hit = testCircleCircle(player.x, player.y, radius, rock.x, rock.y, rock.r);
        if (hit.hit) {
          const spd = applyImpulseAndBounce(player, hit.nx, hit.ny, hit.depth, 0.52, 0.14);
          summary.obstacleHit = true;
          summary.hitCount++;
          if (player.wallCooldown <= 0) {
            player.wallCooldown = 0.36;
            triggerImpactFX(
              player,
              fx,
              "obstacle",
              rock.x + hit.nx * rock.r,
              rock.y + hit.ny * rock.r,
              hit.nx,
              hit.ny,
              spd,
              spd > 70 ? 8 : 4,
              onEvent
            );
          }
        }
      }

      // Islands (polygon edge collision)
      for (const isl of obstacles.islands) {
        const hit = testCirclePolygon(player.x, player.y, radius, isl.points);
        if (hit.hit) {
          const spd = applyImpulseAndBounce(player, hit.nx, hit.ny, hit.depth, 0.45, 0.14);
          summary.obstacleHit = true;
          summary.hitCount++;
          if (player.wallCooldown <= 0) {
            player.wallCooldown = 0.38;
            triggerImpactFX(
              player,
              fx,
              "obstacle",
              player.x - hit.nx * radius,
              player.y - hit.ny * radius,
              hit.nx,
              hit.ny,
              spd,
              spd > 75 ? 10 : 5,
              onEvent
            );
          }
        }
      }

      // Start/Finish Pontoons
      for (const pt of obstacles.pontoons) {
        const hit = testCircleOrientedRect(player.x, player.y, radius, pt.x, pt.y, pt.w, pt.h, pt.angle);
        if (hit.hit) {
          const spd = applyImpulseAndBounce(player, hit.nx, hit.ny, hit.depth, 0.52, 0.12);
          summary.obstacleHit = true;
          summary.hitCount++;
          if (player.wallCooldown <= 0) {
            player.wallCooldown = 0.36;
            triggerImpactFX(
              player,
              fx,
              "obstacle",
              player.x - hit.nx * radius,
              player.y - hit.ny * radius,
              hit.nx,
              hit.ny,
              spd,
              spd > 80 ? 8 : 3,
              onEvent
            );
          }
        }
      }

      // Docks / Piers
      for (const dock of obstacles.docks) {
        const hit = testCircleOrientedRect(player.x, player.y, radius, dock.x, dock.y, dock.w, dock.h, dock.angle);
        if (hit.hit) {
          const spd = applyImpulseAndBounce(player, hit.nx, hit.ny, hit.depth, 0.48, 0.14);
          summary.obstacleHit = true;
          summary.hitCount++;
          if (player.wallCooldown <= 0) {
            player.wallCooldown = 0.38;
            triggerImpactFX(
              player,
              fx,
              "obstacle",
              player.x - hit.nx * radius,
              player.y - hit.ny * radius,
              hit.nx,
              hit.ny,
              spd,
              spd > 70 ? 8 : 3,
              onEvent
            );
          }
        }
      }

      // Arc Gate Pylons & Energized Electric Bolt Hazard
      for (const gate of obstacles.arcGates) {
        for (const py of gate.pylons) {
          const hit = testCircleCircle(player.x, player.y, radius, py.x, py.y, py.r);
          if (hit.hit) {
            const spd = applyImpulseAndBounce(player, hit.nx, hit.ny, hit.depth, 0.58, 0.12);
            summary.obstacleHit = true;
            summary.hitCount++;
            if (player.wallCooldown <= 0) {
              player.wallCooldown = 0.35;
              triggerImpactFX(
                player,
                fx,
                "obstacle",
                py.x + hit.nx * py.r,
                py.y + hit.ny * py.r,
                hit.nx,
                hit.ny,
                spd,
                8,
                onEvent
              );
            }
          }
        }

        // Active electric arc bolt hazard
        const status = isArcGateHot(gate, time);
        if (status.isHot && (player.arcCooldown || 0) <= 0 && (player.invulnTimer || 0) <= 0) {
          const seg = distanceToSegment(player.x, player.y, gate.p1.x, gate.p1.y, gate.p2.x, gate.p2.y);
          if (seg.dist < radius + 4) {
            player.arcCooldown = 1.25;
            player.stallTimer = 0.68;
            player.vx *= 0.28;
            player.vy *= 0.28;
            player.speed = Math.hypot(player.vx, player.vy);
            summary.arcHit = true;
            summary.hitCount++;
            triggerImpactFX(player, fx, "arc", seg.qx, seg.qy, -Math.cos(player.angle), -Math.sin(player.angle), 200, 25, onEvent);
          }
        }
      }

      // Soft Floating Buoy jostle feedback
      if (obstacles.buoys) {
        for (const b of obstacles.buoys) {
          for (const side of ["o", "i"]) {
            const bx = side === "o" ? b.ox : b.ix;
            const by = side === "o" ? b.oy : b.iy;
            const dist = Math.hypot(player.x - bx, player.y - by);
            if (dist < radius + 5.5) {
              const nx = dist > 0.001 ? (bx - player.x) / dist : 1;
              const ny = dist > 0.001 ? (by - player.y) / dist : 0;
              b[side === "o" ? "pushOX" : "pushIX"] = (b[side === "o" ? "pushOX" : "pushIX"] || 0) + nx * 6;
              b[side === "o" ? "pushOY" : "pushIY"] = (b[side === "o" ? "pushOY" : "pushIY"] || 0) + ny * 6;
            }
          }
        }
      }
    }

    // 5. Sprite-to-Sprite Collision (Player Boat OBB vs Rival Hydro-Craft OBBs)
    if (rivals && rivals.length) {
      const playerOBB = getSpriteOBB(player.x, player.y, player.angle, pW, pH);
      for (const r of rivals) {
        // Broadphase radius reject
        const broadDist = Math.hypot(player.x - r.x, player.y - r.y);
        if (broadDist > radius + (r.hitboxRadius || 13) + 20) continue;

        const rivalOBB = getSpriteOBB(r.x, r.y, r.angle, r.width || 36, r.height || 18);
        const sat = testOBBOverlap(playerOBB, rivalOBB);
        if (!sat.hit) continue;

        // Separate both sprites smoothly (weighted slightly so player keeps control)
        const sepPlayer = sat.depth * 0.62;
        const sepRival = sat.depth * 0.38;
        player.x += sat.nx * sepPlayer;
        player.y += sat.ny * sepPlayer;
        r.x -= sat.nx * sepRival;
        r.y -= sat.ny * sepRival;

        // Relative velocity along collision normal
        const rvx = player.vx - (r.vx || 0);
        const rvy = player.vy - (r.vy || 0);
        const velAlongNormal = rvx * sat.nx + rvy * sat.ny;
        const impactSpeed = Math.abs(velAlongNormal);

        if (velAlongNormal < 0) {
          const restitution = 0.62;
          const j = (-(1 + restitution) * velAlongNormal) / 2;
          player.vx += j * sat.nx * 1.15;
          player.vy += j * sat.ny * 1.15;
          r.vx = (r.vx || 0) - j * sat.nx * 0.9;
          r.vy = (r.vy || 0) - j * sat.ny * 0.9;
          r.knockOffset = (r.knockOffset || 0) + Math.min(20, impactSpeed * 0.1);
          r.hitFlash = 0.85;
          player.speed = Math.hypot(player.vx, player.vy);
        }

        summary.spriteHit = true;
        summary.hitCount++;

        if ((player.spriteCooldown || 0) <= 0) {
          player.spriteCooldown = 0.32;
          const cx = (player.x + r.x) * 0.5;
          const cy = (player.y + r.y) * 0.5;
          const drain = impactSpeed > 135 ? 6 : impactSpeed > 80 ? 3 : 0;
          triggerImpactFX(player, fx, "sprite", cx, cy, sat.nx, sat.ny, impactSpeed, drain, onEvent);
        }
      }
    }

    // 6. Moving Hazards (Sweeping Barriers, Patrol Mines, Rotating Turbines)
    if (movingHazards && movingHazards.length) {
      for (const h of movingHazards) {
        let hit = { hit: false, depth: 0, nx: 0, ny: 0 };
        if (h.type === "patrol") {
          hit = testCircleCircle(player.x, player.y, radius, h.x, h.y, h.radius);
        } else {
          hit = testCircleOrientedRect(player.x, player.y, radius, h.x, h.y, h.length, h.thickness, h.rot);
        }
        if (!hit.hit) continue;

        const spd = applyImpulseAndBounce(player, hit.nx, hit.ny, hit.depth, 0.58, 0.14);
        // Add moving hazard knockback momentum
        player.vx += (h.vx || 0) * 0.45 + hit.nx * 36;
        player.vy += (h.vy || 0) * 0.45 + hit.ny * 36;
        player.speed = Math.hypot(player.vx, player.vy);
        h.hitFlash = 1.0;

        summary.obstacleHit = true;
        summary.hitCount++;

        if ((player.wallCooldown || 0) <= 0 && (player.invulnTimer || 0) <= 0) {
          player.wallCooldown = 0.45;
          const drain = h.drain || 15;
          player.current = Math.max(0, player.current - drain);
          player.hitFlash = 1.0;
          const label = h.type === "patrol" ? `MINE HIT -${drain}%` : h.type === "turbine" ? `TURBINE -${drain}%` : `BARRIER -${drain}%`;
          fx.spawnBurst(player.x - hit.nx * radius, player.y - hit.ny * radius, {
            count: 14,
            color: "#ff4d6d",
            colorAlt: "#ffb300",
            speedMin: 70,
            speedMax: 210,
            kind: "spark",
          });
          fx.spawnRing(player.x, player.y, "#ff4d6d", 52, 2.8);
          fx.spawnPopup(player.x, player.y - 24, label, "#ff8fa3", 0.95);
          fx.addShake(7.5, 0.28);
          fx.addFlash("#ff4d6d", 0.28);
          if (onEvent) onEvent({ type: "collision", kind: "hazard", hazardType: h.type, drain, impactSpeed: spd });
        }
      }
    }

    return summary;
  }

  window.Collisions = {
    WALL_INSET,
    getSpriteOBB,
    testOBBOverlap,
    testCircleCircle,
    testCircleOrientedRect,
    testCirclePolygon,
    buildObstacles,
    isArcGateHot,
    createEffects,
    resolveAll,
  };
})();
