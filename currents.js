(() => {
  "use strict";

  const STRENGTH_TIERS = [
    { key: "CALM", max: 25, color: "#7cc7d9" },
    { key: "LOW", max: 55, color: "#5ce1e6" },
    { key: "MOD", max: 95, color: "#00e5ff" },
    { key: "STRONG", max: 130, color: "#4cff9f" },
    { key: "SURGE", max: Infinity, color: "#fff176" },
  ];

  const TYPE_COLORS = {
    tailwind: "#00f0ff",
    surge: "#4cff9f",
    diagonal: "#64f4ac",
    cross: "#ffb300",
    headwind: "#ff5a76",
    eddy: "#c084fc",
    ambient: "#8be9fd",
  };

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0 || 1), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function normalizeU(u) {
    return ((u % 1) + 1) % 1;
  }

  function shortestAngleDiff(a, b) {
    let d = a - b;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  function classifyStrength(speed) {
    for (const tier of STRENGTH_TIERS) {
      if (speed <= tier.max) return tier;
    }
    return STRENGTH_TIERS[STRENGTH_TIERS.length - 1];
  }

  // Returns normalized progress [0..1] inside [start..end] handling wrap-around, or -1 if outside
  function uSpanProgress(u, start, end) {
    const nu = normalizeU(u);
    const ns = normalizeU(start);
    const ne = normalizeU(end);
    if (ns <= ne) {
      if (nu < ns || nu > ne) return -1;
      return (nu - ns) / (ne - ns || 1);
    }
    // Wrapped range (e.g. 0.9 -> 0.1)
    const span = 1 - ns + ne;
    if (nu >= ns) return (nu - ns) / span;
    if (nu <= ne) return (1 - ns + nu) / span;
    return -1;
  }

  function seedRand(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  // Build spatial lookup helpers for a track
  function buildTrackProjector(trackSamples, trackLength) {
    const len = trackSamples.length;
    return function projectPoint(x, y) {
      if (!len) {
        return { u: 0, idx: 0, x: 0, y: 0, tx: 1, ty: 0, nx: 0, ny: 1, angle: 0, signedDist: 0 };
      }
      // Coarse stride pass then fine neighbor refinement
      let bestIdx = 0;
      let bestD2 = Infinity;
      const stride = len > 120 ? 3 : 1;
      for (let i = 0; i < len; i += stride) {
        const p = trackSamples[i];
        const dx = x - p.x;
        const dy = y - p.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestD2) {
          bestD2 = d2;
          bestIdx = i;
        }
      }
      if (stride > 1) {
        for (let off = -stride; off <= stride; off++) {
          const i = (bestIdx + off + len) % len;
          const p = trackSamples[i];
          const dx = x - p.x;
          const dy = y - p.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < bestD2) {
            bestD2 = d2;
            bestIdx = i;
          }
        }
      }

      const a = trackSamples[bestIdx];
      const b = trackSamples[(bestIdx + 1) % len];
      const sdx = b.x - a.x;
      const sdy = b.y - a.y;
      const segLen = Math.hypot(sdx, sdy) || 1;
      const tx = sdx / segLen;
      const ty = sdy / segLen;
      const nx = -ty;
      const ny = tx;
      const relX = x - a.x;
      const relY = y - a.y;
      const proj = clamp(relX * tx + relY * ty, 0, segLen);
      const px = a.x + tx * proj;
      const py = a.y + ty * proj;
      const distOnTrack = a.s + proj;
      const u = trackLength > 0 ? normalizeU(distOnTrack / trackLength) : bestIdx / len;
      const signedDist = (x - px) * nx + (y - py) * ny;
      return {
        u,
        idx: bestIdx,
        x: px,
        y: py,
        tx,
        ty,
        nx,
        ny,
        angle: Math.atan2(ty, tx),
        signedDist,
      };
    };
  }

  function createField(cfg, trackSamples, trackLength, sampleTrackFn) {
    const halfWidth = (cfg.trackWidth || 96) * 0.5;
    const projectPoint = buildTrackProjector(trackSamples, trackLength);
    const curCfg = cfg.currents || {};
    const ambient = curCfg.ambient || { strength: 22, pulseAmp: 0.2, pulseFreq: 0.55 };
    const globalTide = curCfg.globalTide || { amp: 0.14, freq: 0.34, phase: 0 };

    // Precompute world positions for eddy zones
    const zones = (curCfg.zones || []).map((z, i) => {
      const copy = {
        id: z.id || `zone-${i}`,
        name: z.name || "CURRENT",
        type: z.type || "tailwind",
        start: z.start ?? 0,
        end: z.end ?? 1,
        latMin: z.latMin ?? -1,
        latMax: z.latMax ?? 1,
        angleOffset: z.angleOffset ?? 0,
        strength: z.strength ?? 70,
        pulseAmp: z.pulseAmp ?? 0.18,
        pulseFreq: z.pulseFreq ?? 1.1,
        pulsePhase: z.pulsePhase ?? i * 1.15,
        fadeU: z.fadeU ?? 0.025,
        fadeLat: z.fadeLat ?? 0.22,
        // Eddy / vortex fields
        u: z.u,
        lat: z.lat ?? 0,
        radius: z.radius ?? halfWidth * 0.95,
        spin: z.spin ?? 1, // +1 CW, -1 CCW
        inward: z.inward ?? 0.15,
        worldX: 0,
        worldY: 0,
      };
      if (copy.type === "eddy" && typeof copy.u === "number") {
        const s = sampleTrackFn(copy.u);
        copy.worldX = s.x + s.nx * (copy.lat * halfWidth);
        copy.worldY = s.y + s.ny * (copy.lat * halfWidth);
      }
      return copy;
    });

    // Build pre-seeded animated streamline particles distributed along the track
    const rand = seedRand((cfg.id || 1) * 4421 + 1337);
    const streamlineCount = 92;
    const streamlines = [];
    for (let i = 0; i < streamlineCount; i++) {
      const u = rand();
      const lat = (rand() * 2 - 1) * 0.84;
      const s = sampleTrackFn(u);
      const x = s.x + s.nx * lat * halfWidth;
      const y = s.y + s.ny * lat * halfWidth;
      streamlines.push({
        x,
        y,
        u,
        lat,
        age: rand() * 1.8,
        maxAge: 1.1 + rand() * 1.25,
        history: [{ x, y }],
      });
    }

    // Build evenly spaced directional arrow lattice for visual current readout
    const arrowNodes = [];
    const arrowSlices = 34;
    const arrowLanes = [-0.62, 0, 0.62];
    for (let i = 0; i < arrowSlices; i++) {
      const u = i / arrowSlices;
      const s = sampleTrackFn(u);
      for (const lat of arrowLanes) {
        arrowNodes.push({
          u,
          lat,
          x: s.x + s.nx * lat * halfWidth,
          y: s.y + s.ny * lat * halfWidth,
          tx: s.tx,
          ty: s.ty,
          nx: s.nx,
          ny: s.ny,
          trackAngle: s.angle,
        });
      }
    }

    // Sample the combined water current vector at any world coordinate (x, y) and time t
    function sample(x, y, t = 0, hint = null) {
      const proj =
        hint &&
        typeof hint.u === "number" &&
        typeof hint.signedDist === "number" &&
        typeof hint.tx === "number" &&
        typeof hint.ty === "number"
          ? hint
          : projectPoint(x, y);

      const latNorm = proj.signedDist / halfWidth;
      const tideMult = 1 + globalTide.amp * Math.sin(t * globalTide.freq + globalTide.phase);

      // Base gentle downstream current varying slightly with lateral position (faster near middle)
      const channelProfile = 0.68 + 0.32 * Math.max(0, 1 - latNorm * latNorm * 0.7);
      const ambientWave = 1 + ambient.pulseAmp * Math.sin(t * ambient.pulseFreq + proj.u * Math.PI * 6);
      const ambSpeed = ambient.strength * channelProfile * ambientWave * tideMult;

      let vx = proj.tx * ambSpeed;
      let vy = proj.ty * ambSpeed;

      let dominantZone = null;
      let dominantWeight = 0;
      let zoneInfluence = 0;

      for (const z of zones) {
        if (z.type === "eddy") {
          const dx = x - z.worldX;
          const dy = y - z.worldY;
          const dist = Math.hypot(dx, dy);
          if (dist < z.radius && dist > 1) {
            const radialT = 1 - dist / z.radius;
            const ringFactor = Math.sin(clamp(dist / z.radius, 0, 1) * Math.PI);
            const falloff = (0.35 + 0.65 * ringFactor) * smoothstep(0, 0.25, radialT);
            const pulse = 1 + z.pulseAmp * Math.sin(t * z.pulseFreq + z.pulsePhase);
            const spd = z.strength * falloff * pulse * tideMult;

            // Tangential swirl + slight inward pull
            const rx = dx / dist;
            const ry = dy / dist;
            const swx = -ry * z.spin - rx * z.inward;
            const swy = rx * z.spin - ry * z.inward;
            const mag = Math.hypot(swx, swy) || 1;

            vx += (swx / mag) * spd;
            vy += (swy / mag) * spd;
            zoneInfluence = Math.max(zoneInfluence, falloff);
            if (spd > dominantWeight) {
              dominantWeight = spd;
              dominantZone = z;
            }
          }
          continue;
        }

        const prog = uSpanProgress(proj.u, z.start, z.end);
        if (prog < 0) continue;

        const spanLen = z.start <= z.end ? z.end - z.start : 1 - z.start + z.end;
        const fadeFracU = clamp(z.fadeU / (spanLen || 0.01), 0.06, 0.4);
        const longMask = smoothstep(0, fadeFracU, prog) * smoothstep(0, fadeFracU, 1 - prog);

        const latSpan = Math.max(0.01, z.latMax - z.latMin);
        const latPos = (latNorm - z.latMin) / latSpan;
        if (latPos < -0.15 || latPos > 1.15) continue;

        const fadeFracLat = clamp(z.fadeLat / latSpan, 0.08, 0.42);
        const latMask = smoothstep(-0.08, fadeFracLat, latPos) * smoothstep(-0.08, fadeFracLat, 1 - latPos);

        const weight = longMask * latMask;
        if (weight <= 0.001) continue;

        // Spatial ripple across zone length + temporal surge modulation
        const surgeWave = 1 + 0.14 * Math.sin(prog * Math.PI * 2 - t * 2.1 + z.pulsePhase);
        const pulse = 1 + z.pulseAmp * Math.sin(t * z.pulseFreq + z.pulsePhase);
        const spd = z.strength * weight * pulse * surgeWave * tideMult;

        // Rotate track tangent by zone angleOffset
        const cosA = Math.cos(z.angleOffset);
        const sinA = Math.sin(z.angleOffset);
        const dirX = proj.tx * cosA - proj.ty * sinA;
        const dirY = proj.tx * sinA + proj.ty * cosA;

        // For headwind/strong tailwind, blend over base ambient so direction reads crisply
        if (z.type === "headwind") {
          vx -= proj.tx * ambSpeed * weight;
          vy -= proj.ty * ambSpeed * weight;
        }
        vx += dirX * spd;
        vy += dirY * spd;
        zoneInfluence = Math.max(zoneInfluence, weight);

        if (Math.abs(spd) > dominantWeight) {
          dominantWeight = Math.abs(spd);
          dominantZone = z;
        }
      }

      const speed = Math.hypot(vx, vy);
      const dirAngle = speed > 0.01 ? Math.atan2(vy, vx) : proj.angle;
      const alongTrack = vx * proj.tx + vy * proj.ty;
      const crossTrack = vx * proj.nx + vy * proj.ny;
      const alignment = speed > 1 ? alongTrack / speed : 0;
      const tier = classifyStrength(speed);

      // Determine semantic flow type for rendering & HUD
      let flowType = "ambient";
      if (dominantZone && zoneInfluence > 0.25) {
        flowType = dominantZone.type;
      } else if (alignment < -0.35 && speed > 35) {
        flowType = "headwind";
      } else if (Math.abs(alignment) < 0.52 && speed > 35) {
        flowType = "cross";
      } else if (speed > 110 && alignment > 0.5) {
        flowType = "surge";
      }

      return {
        x: vx,
        y: vy,
        speed,
        dirAngle,
        alongTrack,
        crossTrack,
        alignment,
        zoneName: dominantZone ? dominantZone.name : "MAIN CHANNEL",
        zoneType: flowType,
        tier: tier.key,
        tierColor: tier.color,
        tideMult,
        u: proj.u,
        signedDist: proj.signedDist,
        latNorm,
      };
    }

    function updateStreamlines(dt, t) {
      if (dt <= 0) return;
      for (const p of streamlines) {
        p.age += dt;
        const proj = projectPoint(p.x, p.y);
        const insideCorridor = Math.abs(proj.signedDist) < halfWidth * 0.96;

        if (p.age >= p.maxAge || !insideCorridor) {
          const nu = Math.random();
          const nlat = (Math.random() * 2 - 1) * 0.84;
          const s = sampleTrackFn(nu);
          p.x = s.x + s.nx * nlat * halfWidth;
          p.y = s.y + s.ny * nlat * halfWidth;
          p.u = nu;
          p.lat = nlat;
          p.age = 0;
          p.maxAge = 1.05 + Math.random() * 1.2;
          p.history = [{ x: p.x, y: p.y }];
          continue;
        }

        const c = sample(p.x, p.y, t, proj);
        // Slightly amplify slow streamlines visually so direction is always readable
        const visScale = c.speed < 32 ? 1.55 : 1.08;
        p.x += c.x * visScale * dt;
        p.y += c.y * visScale * dt;
        p.speed = c.speed;
        p.zoneType = c.zoneType;
        p.tierColor = c.tierColor;

        p.history.push({ x: p.x, y: p.y });
        if (p.history.length > 9) p.history.shift();
      }
    }

    // Draw subtle tinted zone footprints + animated flow vector streamlines + directional arrows
    function renderCurrents(ctx, t, showVectors = true) {
      // 1. Soft colored ribbons highlighting major current zones (readable even without arrow overlay)
      const zoneSteps = 20;
      for (const z of zones) {
        if (z.type === "eddy") {
          const pulse = 0.5 + 0.5 * Math.sin(t * z.pulseFreq + z.pulsePhase);
          ctx.save();
          ctx.translate(z.worldX, z.worldY);
          const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, z.radius);
          grad.addColorStop(0, "rgba(192, 132, 252, 0.34)");
          grad.addColorStop(0.6, "rgba(192, 132, 252, 0.14)");
          grad.addColorStop(1, "rgba(192, 132, 252, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, z.radius, 0, Math.PI * 2);
          ctx.fill();

          // Rotating spiral arcs showing eddy swirl direction
          ctx.rotate(t * 1.4 * z.spin);
          ctx.strokeStyle = `rgba(216, 180, 254, ${0.42 + pulse * 0.25})`;
          ctx.lineWidth = 2.2;
          for (let a = 0; a < 3; a++) {
            const baseAngle = (a * Math.PI * 2) / 3;
            ctx.beginPath();
            for (let s = 0; s <= 12; s++) {
              const f = s / 12;
              const rr = 10 + f * (z.radius * 0.72);
              const ang = baseAngle + f * 1.9 * z.spin;
              const px = Math.cos(ang) * rr;
              const py = Math.sin(ang) * rr;
              if (s === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();
          }
          ctx.restore();
          continue;
        }

        const spanLen = z.start <= z.end ? z.end - z.start : 1 - z.start + z.end;
        const midLat = (z.latMin + z.latMax) * 0.5;
        const bandWidth = Math.max(14, (z.latMax - z.latMin) * halfWidth * 0.96);
        const zoneColor = TYPE_COLORS[z.type] || "#00e5ff";
        const pulse = 0.5 + 0.5 * Math.sin(t * z.pulseFreq + z.pulsePhase);

        ctx.save();
        ctx.beginPath();
        for (let i = 0; i <= zoneSteps; i++) {
          const u = normalizeU(z.start + spanLen * (i / zoneSteps));
          const s = sampleTrackFn(u);
          const lx = s.x + s.nx * (midLat * halfWidth);
          const ly = s.y + s.ny * (midLat * halfWidth);
          if (i === 0) ctx.moveTo(lx, ly);
          else ctx.lineTo(lx, ly);
        }
        ctx.strokeStyle = zoneColor;
        ctx.lineWidth = bandWidth;
        ctx.lineCap = "round";
        ctx.globalAlpha = (z.type === "headwind" ? 0.16 : z.type === "cross" ? 0.15 : 0.13) + pulse * 0.08;
        ctx.stroke();

        // Subtle dashed animated border ribbon for clear edge contrast
        ctx.lineWidth = 2;
        ctx.globalAlpha = (z.type === "headwind" ? 0.52 : 0.36) + pulse * 0.18;
        ctx.setLineDash([8, 10]);
        ctx.lineDashOffset = z.type === "headwind" ? t * 48 : -t * 58;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // 2. Animated streamlines moving physically along the vector field
      ctx.save();
      ctx.lineCap = "round";
      for (const p of streamlines) {
        if (p.history.length < 2) continue;
        const lifeFade = Math.sin(clamp(p.age / p.maxAge, 0, 1) * Math.PI);
        const col = p.zoneType === "headwind" ? "#ff7a92" : p.zoneType === "cross" ? "#ffd166" : p.zoneType === "eddy" ? "#d8b4fe" : "#e0fbff";
        const spdFactor = clamp((p.speed || 25) / 110, 0.35, 1.15);

        ctx.strokeStyle = col;
        ctx.lineWidth = 1.3 + spdFactor * 1.4;
        ctx.globalAlpha = lifeFade * (0.28 + spdFactor * 0.34);
        ctx.beginPath();
        ctx.moveTo(p.history[0].x, p.history[0].y);
        for (let i = 1; i < p.history.length; i++) {
          ctx.lineTo(p.history[i].x, p.history[i].y);
        }
        ctx.stroke();
      }
      ctx.restore();

      if (!showVectors) return;

      // 3. Crisp vector field arrows oriented along true current direction & scaled by strength
      ctx.save();
      for (const node of arrowNodes) {
        const c = sample(node.x, node.y, t, {
          u: node.u,
          signedDist: node.lat * halfWidth,
          tx: node.tx,
          ty: node.ty,
          nx: node.nx,
          ny: node.ny,
          angle: node.trackAngle,
        });
        if (c.speed < 8) continue;

        const len = clamp(8 + c.speed * 0.125, 10, 26);
        const headSize = clamp(4.2 + c.speed * 0.025, 4.5, 7.5);
        const col = TYPE_COLORS[c.zoneType] || c.tierColor;
        const alpha = clamp(0.28 + c.speed / 170, 0.28, 0.88);
        const pulseOffset = Math.sin(t * 3.8 + node.u * Math.PI * 10) * 1.8;

        ctx.save();
        ctx.translate(node.x, node.y);
        ctx.rotate(c.dirAngle);
        ctx.translate(pulseOffset, 0);

        ctx.strokeStyle = col;
        ctx.fillStyle = col;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = c.speed > 95 ? 2.4 : 1.7;
        ctx.lineCap = "round";

        // Shaft
        ctx.beginPath();
        ctx.moveTo(-len * 0.45, 0);
        ctx.lineTo(len * 0.45, 0);
        ctx.stroke();

        // Arrowhead
        ctx.beginPath();
        ctx.moveTo(len * 0.55, 0);
        ctx.lineTo(len * 0.55 - headSize, -headSize * 0.62);
        ctx.lineTo(len * 0.55 - headSize, headSize * 0.62);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
      }
      ctx.restore();

      // 4. Compact floating zone badges (only for key distinct zones)
      ctx.save();
      ctx.font = "700 8.5px Bahnschrift, Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const z of zones) {
        let bx = 0;
        let by = 0;
        if (z.type === "eddy") {
          bx = z.worldX;
          by = z.worldY;
        } else {
          const spanLen = z.start <= z.end ? z.end - z.start : 1 - z.start + z.end;
          const midU = normalizeU(z.start + spanLen * 0.5);
          const midLat = (z.latMin + z.latMax) * 0.5;
          const s = sampleTrackFn(midU);
          // Place badge slightly on outer edge of its band so track stays clean
          const edgeOffset = midLat >= 0 ? halfWidth + 16 : -halfWidth - 16;
          bx = s.x + s.nx * edgeOffset;
          by = s.y + s.ny * edgeOffset;
        }

        const c = sample(
          z.type === "eddy" ? bx : sampleTrackFn(normalizeU(z.start + (z.start <= z.end ? z.end - z.start : 1 - z.start + z.end) * 0.5)).x +
            sampleTrackFn(normalizeU(z.start + (z.start <= z.end ? z.end - z.start : 1 - z.start + z.end) * 0.5)).nx * ((z.latMin + z.latMax) * 0.5 * halfWidth),
          z.type === "eddy" ? by : sampleTrackFn(normalizeU(z.start + (z.start <= z.end ? z.end - z.start : 1 - z.start + z.end) * 0.5)).y +
            sampleTrackFn(normalizeU(z.start + (z.start <= z.end ? z.end - z.start : 1 - z.start + z.end) * 0.5)).ny * ((z.latMin + z.latMax) * 0.5 * halfWidth),
          t
        );
        const knots = Math.round((c.speed / 295) * 72);
        const label = `${z.name} ${knots}KT`;
        const w = ctx.measureText(label).width + 12;
        const col = TYPE_COLORS[z.type] || "#00e5ff";

        bx = clamp(bx, w * 0.5 + 24, 1280 - w * 0.5 - 24);
        by = clamp(by, 32, 720 - 32);

        ctx.fillStyle = "rgba(4, 14, 26, 0.8)";
        ctx.strokeStyle = col;
        ctx.globalAlpha = 0.86;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(bx - w * 0.5, by - 7.5, w, 15, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = col;
        ctx.fillText(label, bx, by + 0.4);
      }
      ctx.restore();
    }

    // Exact minimum-time ferry/crabbing ground speed along segment (dx, dy)
    function effectiveGroundSpeed(dx, dy, boatSpeed, currentVec) {
      const segLen = Math.hypot(dx, dy);
      if (segLen < 1e-4) return boatSpeed;
      const ux = dx / segLen;
      const uy = dy / segLen;
      const cPar = currentVec.x * ux + currentVec.y * uy;
      const cPerp = -currentVec.x * uy + currentVec.y * ux;
      const rad = Math.max(0, boatSpeed * boatSpeed - cPerp * cPerp);
      // Small safety floor so solver never divides by zero
      return Math.max(36, cPar + Math.sqrt(rad));
    }

    // Calculate optimal minimum-time closed-loop racing route across track lattice
    function computeOptimalRoute(t = 0, options = {}) {
      const slices = options.slices || 76;
      const lanes = options.lanes || 11;
      const boatSpeed = options.boatSpeed || 295; // water-relative cruise speed (px/s)
      const hitboxMargin = options.margin || 18;
      const maxLat = Math.max(12, halfWidth - hitboxMargin);
      const maxStep = options.maxLaneStep || 2;
      const turnPenalty = options.turnPenalty ?? 0.008; // smooths micro-jitter

      // 1. Sample lattice grid nodes (slices x lanes)
      const grid = new Array(slices);
      for (let i = 0; i < slices; i++) {
        const u = i / slices;
        const s = sampleTrackFn(u);
        const row = new Array(lanes);
        for (let j = 0; j < lanes; j++) {
          const latFrac = (j / (lanes - 1)) * 2 - 1;
          const dist = latFrac * maxLat;
          const x = s.x + s.nx * dist;
          const y = s.y + s.ny * dist;
          const c = sample(x, y, t, {
            u,
            signedDist: dist,
            tx: s.tx,
            ty: s.ty,
            nx: s.nx,
            ny: s.ny,
            angle: s.angle,
          });
          row[j] = { x, y, u, lat: dist, latNorm: dist / halfWidth, c, s };
        }
        grid[i] = row;
      }

      // Edge traversal cost from node (i, j) to ((i+1)%slices, k)
      function edgeCost(i, j, k) {
        const a = grid[i][j];
        const b = grid[(i + 1) % slices][k];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const segLen = Math.hypot(dx, dy);
        const midCurrent = { x: (a.c.x + b.c.x) * 0.5, y: (a.c.y + b.c.y) * 0.5 };
        const vg = effectiveGroundSpeed(dx, dy, boatSpeed, midCurrent);
        const laneDelta = Math.abs(k - j);
        return segLen / vg + laneDelta * laneDelta * turnPenalty;
      }

      // 2. Cyclic DP: run 2 laps of Bellman-Ford/forward DP and trace back the optimal closed lap
      const midLane = Math.floor(lanes / 2);
      const totalSteps = slices * 2;
      let dp = new Float64Array(lanes);
      dp.fill(Infinity);
      dp[midLane] = 0;

      const parent = new Array(totalSteps);
      for (let step = 0; step < totalSteps; step++) {
        const i = step % slices;
        const nextDp = new Float64Array(lanes);
        nextDp.fill(Infinity);
        const rowPar = new Int16Array(lanes);
        rowPar.fill(midLane);

        for (let k = 0; k < lanes; k++) {
          const jStart = Math.max(0, k - maxStep);
          const jEnd = Math.min(lanes - 1, k + maxStep);
          for (let j = jStart; j <= jEnd; j++) {
            const cand = dp[j] + edgeCost(i, j, k);
            if (cand < nextDp[k]) {
              nextDp[k] = cand;
              rowPar[k] = j;
            }
          }
        }
        parent[step] = rowPar;
        dp = nextDp;
      }

      // Pick best ending lane at end of lap 2, backtrack through lap 2
      let bestLane = midLane;
      for (let k = 0; k < lanes; k++) {
        if (dp[k] < dp[bestLane]) bestLane = k;
      }

      const rawIndices = new Array(slices);
      let curLane = bestLane;
      for (let step = totalSteps - 1; step >= slices; step--) {
        const i = (step + 1) % slices;
        rawIndices[i] = curLane;
        curLane = parent[step][curLane];
      }

      // 3. Light cyclic smoothing of lateral offset for a clean flowing racing curve
      const rawLats = rawIndices.map((laneIdx, i) => grid[i][laneIdx].lat);
      const smoothLats = new Array(slices);
      for (let i = 0; i < slices; i++) {
        const prev = rawLats[(i - 1 + slices) % slices];
        const curr = rawLats[i];
        const next = rawLats[(i + 1) % slices];
        const prev2 = rawLats[(i - 2 + slices) % slices];
        const next2 = rawLats[(i + 2) % slices];
        smoothLats[i] = clamp(prev2 * 0.1 + prev * 0.22 + curr * 0.36 + next * 0.22 + next2 * 0.1, -maxLat, maxLat);
      }

      // 4. Evaluate exact physics lap time for BOTH Optimal Route and Centerline baseline
      const points = new Array(slices);
      for (let i = 0; i < slices; i++) {
        const s = sampleTrackFn(i / slices);
        const x = s.x + s.nx * smoothLats[i];
        const y = s.y + s.ny * smoothLats[i];
        const c = sample(x, y, t, {
          u: i / slices,
          signedDist: smoothLats[i],
          tx: s.tx,
          ty: s.ty,
          nx: s.nx,
          ny: s.ny,
          angle: s.angle,
        });
        points[i] = { x, y, u: i / slices, lat: smoothLats[i], current: c, groundSpeed: boatSpeed, deltaSpeed: 0 };
      }

      let optimalTime = 0;
      let optimalDist = 0;
      let centerlineTime = 0;
      let centerlineDist = 0;

      for (let i = 0; i < slices; i++) {
        const a = points[i];
        const b = points[(i + 1) % slices];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const segLen = Math.hypot(dx, dy);
        const midC = { x: (a.current.x + b.current.x) * 0.5, y: (a.current.y + b.current.y) * 0.5 };
        const vg = effectiveGroundSpeed(dx, dy, boatSpeed, midC);
        a.groundSpeed = vg;
        a.deltaSpeed = vg - boatSpeed;
        a.segAngle = Math.atan2(dy, dx);
        optimalTime += segLen / vg;
        optimalDist += segLen;

        // Baseline centerline evaluation
        const ca = grid[i][midLane];
        const cb = grid[(i + 1) % slices][midLane];
        const cdx = cb.x - ca.x;
        const cdy = cb.y - ca.y;
        const cSegLen = Math.hypot(cdx, cdy);
        const cMid = { x: (ca.c.x + cb.c.x) * 0.5, y: (ca.c.y + cb.c.y) * 0.5 };
        const cVg = effectiveGroundSpeed(cdx, cdy, boatSpeed, cMid);
        centerlineTime += cSegLen / cVg;
        centerlineDist += cSegLen;
      }

      return {
        points,
        optimalTime,
        centerlineTime,
        timeSaved: centerlineTime - optimalTime,
        optimalDist,
        centerlineDist,
        avgSpeed: optimalTime > 0 ? optimalDist / optimalTime : boatSpeed,
        avgCenterSpeed: centerlineTime > 0 ? centerlineDist / centerlineTime : boatSpeed,
        timestamp: t,
      };
    }

    function getRouteAlignment(route, x, y) {
      if (!route || !route.points || !route.points.length) {
        return { dist: 0, onLine: false, point: null };
      }
      let best = null;
      let bestD2 = Infinity;
      for (const p of route.points) {
        const dx = x - p.x;
        const dy = y - p.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestD2) {
          bestD2 = d2;
          best = p;
        }
      }
      const dist = Math.sqrt(bestD2);
      return {
        dist,
        onLine: dist <= 18,
        point: best,
      };
    }

    // Draw the calculated optimal racing route with speed-coded glow & moving pace chevrons
    function renderOptimalRoute(ctx, route, t, playerPos = null) {
      if (!route || !route.points || route.points.length < 3) return;
      const pts = route.points;
      const n = pts.length;

      ctx.save();
      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      // Soft outer halo backing so route pops cleanly above water currents
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < n; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.closePath();
      ctx.strokeStyle = "rgba(4, 16, 28, 0.58)";
      ctx.lineWidth = 7.5;
      ctx.stroke();

      // Speed-coded color segments
      for (let i = 0; i < n; i++) {
        const a = pts[i];
        const b = pts[(i + 1) % n];
        const d = a.deltaSpeed;
        let col = "#fff176"; // neutral golden racing line
        if (d >= 55) col = "#4cff9f"; // strong tailwind boost
        else if (d >= 18) col = "#00f0ff"; // moderate assist
        else if (d <= -18) col = "#ff7a92"; // unavoidable resistance

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = col;
        ctx.lineWidth = 3.2;
        ctx.globalAlpha = 0.88;
        ctx.stroke();
      }

      // Animated dashed core pulse racing forward along the optimal route
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < n; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.closePath();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.6;
      ctx.globalAlpha = 0.72;
      ctx.setLineDash([8, 22]);
      ctx.lineDashOffset = -t * 78;
      ctx.stroke();
      ctx.setLineDash([]);

      // Moving pace chevrons indicating optimal path direction
      const markerCount = 9;
      for (let m = 0; m < markerCount; m++) {
        const f = normalizeU(m / markerCount + t * 0.045) * n;
        const idx = Math.floor(f) % n;
        const nextIdx = (idx + 1) % n;
        const frac = f - Math.floor(f);
        const a = pts[idx];
        const b = pts[nextIdx];
        const mx = a.x + (b.x - a.x) * frac;
        const my = a.y + (b.y - a.y) * frac;
        const ang = a.segAngle ?? Math.atan2(b.y - a.y, b.x - a.x);

        ctx.save();
        ctx.translate(mx, my);
        ctx.rotate(ang);
        ctx.fillStyle = a.deltaSpeed >= 40 ? "#4cff9f" : "#ffffff";
        ctx.shadowColor = a.deltaSpeed >= 40 ? "#4cff9f" : "#fff176";
        ctx.shadowBlur = 8;
        ctx.globalAlpha = 0.92;
        ctx.beginPath();
        ctx.moveTo(6.5, 0);
        ctx.lineTo(-4, -4.5);
        ctx.lineTo(-1.8, 0);
        ctx.lineTo(-4, 4.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Highlight nearest guide tether when player drifts far off optimal line
      if (playerPos) {
        const align = getRouteAlignment(route, playerPos.x, playerPos.y);
        if (align.point && align.dist > 22 && align.dist < halfWidth * 1.4) {
          ctx.beginPath();
          ctx.moveTo(playerPos.x, playerPos.y);
          ctx.lineTo(align.point.x, align.point.y);
          ctx.strokeStyle = "rgba(255, 241, 118, 0.45)";
          ctx.lineWidth = 1.6;
          ctx.setLineDash([4, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }

      ctx.restore();
    }

    return {
      zones,
      ambient,
      globalTide,
      projectPoint,
      sample,
      updateStreamlines,
      renderCurrents,
      computeOptimalRoute,
      getRouteAlignment,
      renderOptimalRoute,
    };
  }

  window.WaterCurrents = {
    STRENGTH_TIERS,
    TYPE_COLORS,
    classifyStrength,
    createField,
    shortestAngleDiff,
  };
})();
