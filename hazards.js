(() => {
  "use strict";

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function createSystem(cfg, sampleTrackFn) {
    const defs = (cfg && cfg.movingHazards) || [];
    const halfW = ((cfg && cfg.trackWidth) || 96) * 0.5;

    const hazards = defs.map((d, idx) => {
      const s = sampleTrackFn(d.u ?? 0.25);
      return {
        id: d.id || `haz-${idx}`,
        idx,
        type: d.type || "sweeper", // sweeper | patrol | turbine
        u: d.u ?? 0.25,
        baseX: s.x,
        baseY: s.y,
        tx: s.tx,
        ty: s.ty,
        nx: s.nx,
        ny: s.ny,
        angle: s.angle,
        lat: d.lat ?? 0,
        amp: d.amp ?? halfW * 0.68,
        speed: d.speed ?? 1.25,
        phase: d.phase ?? idx * 1.1,
        pattern: d.pattern || "sine", // sine | pulse | figure8 | orbit
        length: d.length ?? Math.max(26, halfW * 0.72),
        thickness: d.thickness ?? 10,
        radius: d.radius ?? 11,
        spinDir: d.spinDir ?? 1,
        drain: d.drain ?? (d.type === "patrol" ? 18 : d.type === "turbine" ? 16 : 14),
        // Live computed state
        x: s.x,
        y: s.y,
        rot: s.angle,
        vx: 0,
        vy: 0,
        hitFlash: 0,
      };
    });

    function computeOffset(h, t) {
      const w = t * h.speed + h.phase;
      if (h.pattern === "pulse") {
        // Quick sweep with brief pause at edges (predictable timing window)
        const s = Math.sin(w);
        return Math.sign(s) * Math.pow(Math.abs(s), 0.58) * h.amp;
      }
      return Math.sin(w) * h.amp;
    }

    function update(dt, t) {
      for (const h of hazards) {
        if (h.hitFlash > 0) h.hitFlash = Math.max(0, h.hitFlash - dt * 3.5);
        const prevX = h.x;
        const prevY = h.y;

        if (h.type === "sweeper") {
          const off = computeOffset(h, t);
          h.x = h.baseX + h.nx * off;
          h.y = h.baseY + h.ny * off;
          h.rot = h.angle + Math.PI * 0.5;
        } else if (h.type === "patrol") {
          const w = t * h.speed + h.phase;
          if (h.pattern === "figure8") {
            const latOff = Math.sin(w) * h.amp;
            const lonOff = Math.sin(w * 2) * (h.amp * 0.42);
            h.x = h.baseX + h.nx * latOff + h.tx * lonOff;
            h.y = h.baseY + h.ny * latOff + h.ty * lonOff;
          } else {
            const latOff = Math.sin(w) * h.amp;
            const lonOff = Math.cos(w) * (h.amp * 0.48);
            h.x = h.baseX + h.nx * latOff + h.tx * lonOff;
            h.y = h.baseY + h.ny * latOff + h.ty * lonOff;
          }
          h.rot = t * 2.2 * h.spinDir;
        } else if (h.type === "turbine") {
          const latOff = h.lat * halfW;
          h.x = h.baseX + h.nx * latOff;
          h.y = h.baseY + h.ny * latOff;
          h.rot = h.angle + t * h.speed * h.spinDir + h.phase;
        }

        if (dt > 0) {
          h.vx = (h.x - prevX) / dt;
          h.vy = (h.y - prevY) / dt;
        }
      }
    }

    function render(ctx, t) {
      if (!hazards.length) return;
      ctx.save();

      for (const h of hazards) {
        const pulse = 0.5 + 0.5 * Math.sin(t * 6 + h.phase);

        if (h.type === "sweeper") {
          // Telegraphed motion rail across track
          const x1 = h.baseX - h.nx * h.amp;
          const y1 = h.baseY - h.ny * h.amp;
          const x2 = h.baseX + h.nx * h.amp;
          const y2 = h.baseY + h.ny * h.amp;
          ctx.save();
          ctx.strokeStyle = "rgba(255, 179, 0, 0.28)";
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 6]);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
          ctx.setLineDash([]);

          // Moving hazard boom
          ctx.translate(h.x, h.y);
          ctx.rotate(h.rot);
          ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
          ctx.fillRect(-h.length * 0.5 + 2, -h.thickness * 0.5 + 3, h.length, h.thickness);

          ctx.fillStyle = h.hitFlash > 0.1 ? "#ffffff" : "#1f2937";
          ctx.strokeStyle = h.hitFlash > 0.1 ? "#ff4d6d" : "#ffb300";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(-h.length * 0.5, -h.thickness * 0.5, h.length, h.thickness, 4);
          ctx.fill();
          ctx.stroke();

          // Hazard chevron warning stripes
          ctx.strokeStyle = "#ff4d6d";
          ctx.lineWidth = 2.5;
          for (let sx = -h.length * 0.34; sx <= h.length * 0.34; sx += 9) {
            ctx.beginPath();
            ctx.moveTo(sx - 2, -h.thickness * 0.32);
            ctx.lineTo(sx + 2, h.thickness * 0.32);
            ctx.stroke();
          }
          ctx.restore();
        } else if (h.type === "patrol") {
          // Faint orbit/figure-8 path preview
          ctx.save();
          ctx.strokeStyle = "rgba(255, 77, 109, 0.22)";
          ctx.lineWidth = 1.6;
          ctx.setLineDash([4, 5]);
          ctx.beginPath();
          for (let s = 0; s <= 24; s++) {
            const w = (s / 24) * Math.PI * 2;
            const latOff = Math.sin(w) * h.amp;
            const lonOff = h.pattern === "figure8" ? Math.sin(w * 2) * (h.amp * 0.42) : Math.cos(w) * (h.amp * 0.48);
            const px = h.baseX + h.nx * latOff + h.tx * lonOff;
            const py = h.baseY + h.ny * latOff + h.ty * lonOff;
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
          ctx.setLineDash([]);

          // Floating spiked mine / patrol drone
          ctx.translate(h.x, h.y);
          ctx.rotate(h.rot);
          ctx.fillStyle = "rgba(0, 0, 0, 0.34)";
          ctx.beginPath();
          ctx.arc(2, 3, h.radius, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = "#94a3b8";
          ctx.lineWidth = 2.4;
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * (h.radius * 0.6), Math.sin(a) * (h.radius * 0.6));
            ctx.lineTo(Math.cos(a) * (h.radius + 4), Math.sin(a) * (h.radius + 4));
            ctx.stroke();
          }

          ctx.fillStyle = h.hitFlash > 0.1 ? "#ffffff" : "#1e293b";
          ctx.strokeStyle = "#ff4d6d";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, h.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = `rgba(255, 77, 109, ${0.55 + pulse * 0.45})`;
          ctx.shadowColor = "#ff4d6d";
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (h.type === "turbine") {
          // Danger sweep circle
          ctx.save();
          ctx.translate(h.x, h.y);
          ctx.strokeStyle = "rgba(192, 132, 252, 0.25)";
          ctx.lineWidth = 1.6;
          ctx.setLineDash([5, 6]);
          ctx.beginPath();
          ctx.arc(0, 0, h.length * 0.5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.rotate(h.rot);
          // Rotating dual steel blade arm
          ctx.fillStyle = h.hitFlash > 0.1 ? "#ffffff" : "#334155";
          ctx.strokeStyle = h.hitFlash > 0.1 ? "#ff4d6d" : "#c084fc";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(-h.length * 0.5, -h.thickness * 0.45, h.length, h.thickness * 0.9, 4);
          ctx.fill();
          ctx.stroke();

          // Glowing hub cap
          ctx.fillStyle = "#c084fc";
          ctx.shadowColor = "#c084fc";
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      ctx.restore();
    }

    return {
      hazards,
      update,
      render,
    };
  }

  window.MovingHazards = {
    createSystem,
  };
})();
