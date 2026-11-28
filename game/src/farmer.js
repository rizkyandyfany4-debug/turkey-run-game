/* farmer.js — the farmer, who chases, searches and corners.
   He starts behind the turkey at a gap. Every stumble, every mud
   puddle and every slow step lets him gain; clean running, corn and
   sprinting pull the turkey away. When the turkey ducks behind a hay
   bale while he is close, he stops and searches, giving a breather.
   In the kitchen he sometimes cuts in from ahead to corner the bird. */

const Farmer = {
  create() {
    return {
      gap: CONFIG.farmer.startGap,
      mode: 'chase', // chase | search | corner
      searchTimer: 0,
      cornerTimer: 0,
      cornerX: 0,
      cornerActive: false,
      walkCycle: 0,
      alarmCooldown: 0,
    };
  },

  reset(farmer) {
    const fresh = this.create();
    Object.assign(farmer, fresh);
  },

  /* The turkey stumbled: the farmer closes in fast. */
  gainOnStumble(farmer) {
    farmer.gap = Math.max(CONFIG.farmer.catchGap, farmer.gap - CONFIG.farmer.stumbleGain);
  },

  /* Corn and clean running open the gap again. */
  gainOnCorn(farmer) {
    farmer.gap = Math.min(CONFIG.farmer.maxGap, farmer.gap + CONFIG.farmer.cornGain);
  },

  /* The turkey hid behind hay while the farmer was close: he stops,
     looks around with a "?" and loses the trail for a moment. */
  startSearch(farmer) {
    if (farmer.mode === 'chase' && farmer.gap < 150) {
      farmer.mode = 'search';
      farmer.searchTimer = CONFIG.farmer.searchPauseSeconds;
      GobbleSounds.gobble();
    }
  },

  /* Kitchen corner: the farmer cuts in from ahead, blocking the way. */
  startCorner(farmer, turkeyX) {
    farmer.mode = 'corner';
    farmer.cornerActive = true;
    farmer.cornerX = turkeyX + 520;
    farmer.cornerTimer = 2.6;
  },

  update(farmer, state, dt) {
    farmer.walkCycle += dt * 9;
    if (farmer.alarmCooldown > 0) farmer.alarmCooldown -= dt;

    if (farmer.mode === 'search') {
      farmer.searchTimer -= dt;
      if (farmer.searchTimer <= 0) {
        farmer.mode = 'chase';
        farmer.gap = 170;
      }
      return;
    }

    if (farmer.mode === 'corner') {
      farmer.cornerTimer -= dt;
      farmer.cornerX -= state.speed * dt * 0.9;
      if (farmer.cornerTimer <= 0 || farmer.cornerX < state.turkey.x - 80) {
        farmer.mode = 'chase';
        farmer.cornerActive = false;
        farmer.gap = Math.min(CONFIG.farmer.maxGap, farmer.gap + CONFIG.farmer.cornerGain);
      }
      return;
    }

    /* Chasing: the gap drifts closed unless the turkey earns room. */
    farmer.gap -= 4 * dt;
    if (state.turkeyInMud) farmer.gap -= CONFIG.farmer.mudGainPerSecond * dt;
    if (Input.sprintHeld()) farmer.gap += CONFIG.farmer.sprintGainPerSecond * dt;
    farmer.gap = Math.max(CONFIG.farmer.catchGap, Math.min(CONFIG.farmer.maxGap, farmer.gap));

    if (farmer.gap < 90 && farmer.alarmCooldown <= 0) {
      GobbleSounds.farmerAlarm();
      farmer.alarmCooldown = 1.6;
    }
  },

  /* Where the farmer stands on screen, or null while he is off it. */
  screenX(farmer, turkeyX) {
    if (farmer.mode === 'corner' && farmer.cornerActive) return farmer.cornerX;
    const x = turkeyX - farmer.gap;
    return x < -70 ? null : x;
  },

  isClose(farmer) {
    return farmer.mode !== 'search' && farmer.gap < 110;
  },

  /* The farmer: straw hat, red shirt, blue overalls, pitchfork. */
  draw(ctx, farmer, turkeyX) {
    const x = this.screenX(farmer, turkeyX);
    if (x === null) return;
    const groundY = CONFIG.groundY;
    const step = Math.sin(farmer.walkCycle) * 5;

    ctx.save();
    ctx.translate(x, groundY);

    /* Legs. */
    ctx.strokeStyle = PALETTE.farmerOveralls;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-8, -34);
    ctx.lineTo(-8 + step, 0);
    ctx.moveTo(8, -34);
    ctx.lineTo(8 - step, 0);
    ctx.stroke();

    /* Overalls and shirt. */
    ctx.fillStyle = PALETTE.farmerOveralls;
    ctx.fillRect(-14, -62, 28, 32);
    ctx.fillStyle = PALETTE.farmerShirt;
    ctx.fillRect(-16, -78, 32, 20);
    ctx.fillStyle = PALETTE.farmerOveralls;
    ctx.fillRect(-14, -78, 5, 18);
    ctx.fillRect(9, -78, 5, 18);

    /* Head and straw hat. */
    ctx.fillStyle = PALETTE.farmerSkin;
    ctx.beginPath();
    ctx.arc(0, -88, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.farmerHat;
    ctx.beginPath();
    ctx.ellipse(0, -96, 20, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-11, -110, 22, 15);
    /* Angry eyes. */
    ctx.fillStyle = '#1d1206';
    ctx.beginPath();
    ctx.arc(-4, -89, 1.8, 0, Math.PI * 2);
    ctx.arc(4, -89, 1.8, 0, Math.PI * 2);
    ctx.fill();

    /* Pitchfork, held high. */
    ctx.strokeStyle = '#7a5a2e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(16, -30);
    ctx.lineTo(26, -108);
    ctx.stroke();
    ctx.strokeStyle = '#c8ccd4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(26, -108);
    ctx.lineTo(20, -120);
    ctx.moveTo(26, -108);
    ctx.lineTo(26, -121);
    ctx.moveTo(26, -108);
    ctx.lineTo(32, -120);
    ctx.stroke();

    /* Searching: a big "?" over his head. */
    if (farmer.mode === 'search') {
      ctx.fillStyle = '#ffe9b0';
      ctx.font = 'bold 30px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('?', 0, -132);
    }

    ctx.restore();
  },
};
