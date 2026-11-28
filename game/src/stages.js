/* stages.js — the road from the farmyard to the kitchen.
   Three stages, each harder than the last: the farmyard with fences
   and hay, the barn with crates, lanterns and rolling barrels, then
   the kitchen with the oven and the carving knife. Reaching the end
   of the kitchen means the turkey has escaped. The scenery — hills,
   fences, the barn, the kitchen window — scrolls past in parallax. */

const Stages = {
  /* Which stage the turkey is in at this distance. */
  stageAt(distanceMetres) {
    for (let i = STAGES.length - 1; i >= 0; i--) {
      if (distanceMetres >= STAGES[i].fromMetres) return STAGES[i];
    }
    return STAGES[0];
  },

  /* Speed grows with distance and with the stage's bonus. */
  runSpeed(distanceMetres) {
    const stage = this.stageAt(distanceMetres);
    const speed = CONFIG.run.startSpeed
      + (distanceMetres / 100) * CONFIG.run.speedPer100Metres
      + stage.speedBonus;
    return Math.min(CONFIG.run.maxSpeed, speed);
  },

  /* Pre-built scenery strips, one per stage, seeded so they repeat. */
  buildScenery(random) {
    const strips = [];
    for (let i = 0; i < 40; i++) {
      strips.push({
        x: i * 260 + rangeRandom(random, 0, 120),
        kind: pickFrom(random, ['tree', 'bush', 'fencepost', 'pumpkin', 'house', 'barn', 'window', 'pan']),
        size: rangeRandom(random, 0.8, 1.3),
      });
    }
    return strips;
  },

  drawSky(ctx, stage, time) {
    const gradient = ctx.createLinearGradient(0, 0, 0, CONFIG.canvasHeight);
    gradient.addColorStop(0, stage.sky[0]);
    gradient.addColorStop(1, stage.sky[1]);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);

    /* The low autumn sun. */
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(830, 90, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 243, 196, 0.35)';
    ctx.beginPath();
    ctx.arc(830, 90, 52, 0, Math.PI * 2);
    ctx.fill();

    /* Drifting clouds. */
    ctx.fillStyle = 'rgba(255, 250, 235, 0.85)';
    for (let i = 0; i < 3; i++) {
      const cx = ((i * 340 + time * 12) % (CONFIG.canvasWidth + 200)) - 100;
      const cy = 60 + i * 46;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 52, 16, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 34, cy + 6, 36, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  drawHills(ctx, stage, distancePx) {
    ctx.fillStyle = stage.grass;
    ctx.beginPath();
    ctx.moveTo(0, CONFIG.groundY);
    for (let x = 0; x <= CONFIG.canvasWidth; x += 40) {
      const hill = Math.sin((x + distancePx * 0.3) / 180) * 18;
      ctx.lineTo(x, CONFIG.groundY - 46 + hill);
    }
    ctx.lineTo(CONFIG.canvasWidth, CONFIG.groundY);
    ctx.closePath();
    ctx.fill();
  },

  drawGround(ctx, stage, distancePx) {
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, CONFIG.groundY, CONFIG.canvasWidth, CONFIG.canvasHeight - CONFIG.groundY);
    /* A dirt track the turkey runs along. */
    ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
    ctx.fillRect(0, CONFIG.groundY + 26, CONFIG.canvasWidth, 8);
    /* Pebbles scrolling past, for a sense of speed. */
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    for (let i = 0; i < 14; i++) {
      const px = ((i * 97 - distancePx) % (CONFIG.canvasWidth + 60) + CONFIG.canvasWidth + 60) % (CONFIG.canvasWidth + 60) - 30;
      ctx.fillRect(px, CONFIG.groundY + 60 + (i % 3) * 22, 8, 4);
    }
  },

  drawScenery(ctx, stage, scenery, distancePx) {
    for (const item of scenery) {
      const x = ((item.x - distancePx * 0.6) % 2400 + 2400) % 2400 - 200;
      if (x < -120 || x > CONFIG.canvasWidth + 120) continue;
      const s = item.size;
      ctx.save();
      ctx.translate(x, CONFIG.groundY);
      ctx.scale(s, s);
      if (item.kind === 'tree') {
        ctx.fillStyle = '#6b4423';
        ctx.fillRect(-5, -70, 10, 70);
        ctx.fillStyle = '#c96a1e';
        ctx.beginPath();
        ctx.arc(0, -84, 30, 0, Math.PI * 2);
        ctx.arc(-22, -66, 20, 0, Math.PI * 2);
        ctx.arc(22, -66, 20, 0, Math.PI * 2);
        ctx.fill();
      } else if (item.kind === 'bush') {
        ctx.fillStyle = '#5d7a2e';
        ctx.beginPath();
        ctx.arc(0, -12, 22, 0, Math.PI * 2);
        ctx.arc(18, -8, 15, 0, Math.PI * 2);
        ctx.fill();
      } else if (item.kind === 'pumpkin') {
        ctx.fillStyle = '#e07b1e';
        ctx.beginPath();
        ctx.ellipse(0, -14, 20, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#5d7a2e';
        ctx.fillRect(-2, -30, 4, 8);
      } else if (item.kind === 'house') {
        ctx.fillStyle = '#f2e3c2';
        ctx.fillRect(-40, -70, 80, 70);
        ctx.fillStyle = '#a34d12';
        ctx.beginPath();
        ctx.moveTo(-48, -70);
        ctx.lineTo(0, -104);
        ctx.lineTo(48, -70);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#7da3c9';
        ctx.fillRect(-28, -52, 16, 16);
        ctx.fillRect(12, -52, 16, 16);
      } else if (item.kind === 'barn') {
        ctx.fillStyle = '#a33327';
        ctx.fillRect(-46, -84, 92, 84);
        ctx.fillStyle = '#7c241c';
        ctx.beginPath();
        ctx.moveTo(-52, -84);
        ctx.lineTo(0, -116);
        ctx.lineTo(52, -84);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#f2e3c2';
        ctx.fillRect(-14, -44, 28, 44);
      } else if (item.kind === 'window') {
        ctx.fillStyle = '#7da3c9';
        ctx.fillRect(-30, -120, 60, 44);
        ctx.strokeStyle = '#f2e3c2';
        ctx.lineWidth = 4;
        ctx.strokeRect(-30, -120, 60, 44);
        ctx.beginPath();
        ctx.moveTo(0, -120);
        ctx.lineTo(0, -76);
        ctx.moveTo(-30, -98);
        ctx.lineTo(30, -98);
        ctx.stroke();
      } else if (item.kind === 'pan') {
        ctx.fillStyle = '#3c4048';
        ctx.beginPath();
        ctx.arc(0, -20, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(14, -24, 26, 6);
      } else {
        ctx.fillStyle = '#8a5a2b';
        ctx.fillRect(-3, -40, 6, 40);
        ctx.fillRect(-16, -34, 32, 5);
      }
      ctx.restore();
    }
  },

  /* The woods at the end of the road: escape is through that gate. */
  drawEscapeGate(ctx, distanceMetres) {
    const remaining = CONFIG.escapeDistanceMetres - distanceMetres;
    if (remaining > 260) return;
    const x = CONFIG.canvasWidth - (260 - remaining) * 3.2;
    ctx.save();
    ctx.translate(x, CONFIG.groundY);
    ctx.fillStyle = '#2e4d23';
    ctx.fillRect(-8, -150, 16, 150);
    ctx.fillRect(70, -150, 16, 150);
    ctx.fillStyle = '#7dc24a';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FREEDOM', 39, -158);
    ctx.fillStyle = '#4c7a34';
    ctx.beginPath();
    ctx.arc(39, -60, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },
};
