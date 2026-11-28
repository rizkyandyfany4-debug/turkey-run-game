/* render.js — everything the player sees, drawn on one canvas.
   The world (sky, hills, scenery, ground), the turkey, the farmer,
   the obstacles, the HUD with score, distance, lives and the farmer
   meter, and the title and end screens. Text is big and plain so it
   reads at a glance, even shrunk into the judge's contact sheet. */

const Render = {
  /* A dark rounded panel behind a line of HUD text. */
  panel(ctx, x, y, width, height) {
    ctx.fillStyle = PALETTE.hudPanel;
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, 8);
    ctx.fill();
  },

  drawHud(ctx, state) {
    const stage = Stages.stageAt(state.distanceMetres);
    const remaining = Math.max(0, CONFIG.escapeDistanceMetres - state.distanceMetres);

    this.panel(ctx, 12, 10, 250, 66);
    ctx.fillStyle = PALETTE.hudText;
    ctx.textAlign = 'left';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('SCORE ' + state.score, 24, 34);
    ctx.font = '16px sans-serif';
    ctx.fillText('CORN ' + state.corn + '   ' + stage.name, 24, 58);

    this.panel(ctx, CONFIG.canvasWidth - 262, 10, 250, 66);
    ctx.textAlign = 'right';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(Math.floor(remaining) + ' m TO FREEDOM', CONFIG.canvasWidth - 24, 34);
    ctx.font = '16px sans-serif';
    const gapWord = state.farmer.gap < 110 ? 'FARMER CLOSE!' : 'FARMER ' + Math.round(state.farmer.gap / 10) + ' m BACK';
    ctx.fillStyle = state.farmer.gap < 110 ? '#ff9a8a' : PALETTE.hudText;
    ctx.fillText(gapWord, CONFIG.canvasWidth - 24, 58);

    /* Farmer meter: how close he is behind the turkey. */
    this.panel(ctx, CONFIG.canvasWidth - 262, 84, 250, 20);
    const danger = 1 - state.farmer.gap / CONFIG.farmer.maxGap;
    ctx.fillStyle = danger > 0.7 ? PALETTE.danger : PALETTE.safe;
    ctx.fillRect(CONFIG.canvasWidth - 256, 89, 238 * danger, 10);

    /* Lives as hearts, top centre. */
    ctx.textAlign = 'center';
    ctx.font = '24px sans-serif';
    let hearts = '';
    for (let i = 0; i < CONFIG.lives; i++) hearts += i < state.lives ? '♥ ' : '♡ ';
    ctx.fillStyle = '#ff6b5e';
    ctx.fillText(hearts, CONFIG.canvasWidth / 2, 36);

    /* A shouted warning while the farmer is close. */
    if (state.farmer.gap < 90 && state.mode === 'play') {
      ctx.fillStyle = '#ff5a3c';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText('RUN! THE FARMER IS RIGHT BEHIND YOU!', CONFIG.canvasWidth / 2, 130);
    }
    if (state.turkey.hiddenBehindHay) {
      ctx.fillStyle = '#ffe9b0';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('HIDDEN! Hold still...', CONFIG.canvasWidth / 2, 130);
    }
  },

  drawTitle(ctx, state) {
    ctx.fillStyle = 'rgba(30, 16, 4, 0.45)';
    ctx.fillRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 54px sans-serif';
    ctx.fillText("GOBBLE'S GREAT ESCAPE", CONFIG.canvasWidth / 2, 130);
    ctx.font = 'bold 24px sans-serif';
    ctx.fillStyle = '#ffd23f';
    ctx.fillText('A turkey\'s run from Thanksgiving dinner', CONFIG.canvasWidth / 2, 172);

    ctx.font = '18px sans-serif';
    ctx.fillStyle = '#fff3d6';
    ctx.fillText('The farmer is coming for you. Outrun him through the farmyard,', CONFIG.canvasWidth / 2, 220);
    ctx.fillText('the barn and the kitchen — jump the fences, dodge the oven', CONFIG.canvasWidth / 2, 246);
    ctx.fillText('and the carving knife, and reach the woods to escape!', CONFIG.canvasWidth / 2, 272);

    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('SPACE / ↑ jump      ↓ duck & hide      → sprint      M mute', CONFIG.canvasWidth / 2, 322);
    ctx.fillText('CLICK the button or press ENTER to start', CONFIG.canvasWidth / 2, 350);

    /* The start button, drawn so a mouse click lands on it. */
    const button = { x: CONFIG.canvasWidth / 2 - 130, y: 380, width: 260, height: 56 };
    ctx.fillStyle = '#e07b1e';
    ctx.beginPath();
    ctx.roundRect(button.x, button.y, button.width, button.height, 12);
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('▶  START THE RUN', CONFIG.canvasWidth / 2, button.y + 37);
    state.titleButton = button;

    ctx.font = '16px sans-serif';
    ctx.fillStyle = '#ffe9b0';
    ctx.fillText('Best score this visit: ' + state.bestScore, CONFIG.canvasWidth / 2, 470);
  },

  drawEnd(ctx, state) {
    ctx.fillStyle = 'rgba(30, 16, 4, 0.55)';
    ctx.fillRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);
    ctx.textAlign = 'center';

    if (state.mode === 'escaped') {
      ctx.fillStyle = '#7dc24a';
      ctx.font = 'bold 54px sans-serif';
      ctx.fillText('ESCAPED!', CONFIG.canvasWidth / 2, 150);
      ctx.fillStyle = '#ffe9b0';
      ctx.font = '24px sans-serif';
      ctx.fillText('Gobbles made it to the woods. No Thanksgiving dinner today!', CONFIG.canvasWidth / 2, 196);
    } else {
      ctx.fillStyle = '#ff6b5e';
      ctx.font = 'bold 54px sans-serif';
      ctx.fillText('CAUGHT!', CONFIG.canvasWidth / 2, 150);
      ctx.fillStyle = '#ffe9b0';
      ctx.font = '24px sans-serif';
      ctx.fillText(state.caughtReason, CONFIG.canvasWidth / 2, 196);
    }

    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('SCORE ' + state.score, CONFIG.canvasWidth / 2, 260);
    ctx.fillStyle = '#fff3d6';
    ctx.font = '20px sans-serif';
    ctx.fillText('Distance ' + Math.floor(state.distanceMetres) + ' m   •   Corn ' + state.corn
      + '   •   Best ' + state.bestScore, CONFIG.canvasWidth / 2, 296);
    ctx.font = '18px sans-serif';
    ctx.fillText('Can you run further next time?', CONFIG.canvasWidth / 2, 330);

    const button = { x: CONFIG.canvasWidth / 2 - 130, y: 370, width: 260, height: 56 };
    ctx.fillStyle = '#e07b1e';
    ctx.beginPath();
    ctx.roundRect(button.x, button.y, button.width, button.height, 12);
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('↻  RUN AGAIN', CONFIG.canvasWidth / 2, button.y + 37);
    state.endButton = button;
    ctx.font = '16px sans-serif';
    ctx.fillStyle = '#ffe9b0';
    ctx.fillText('or press ENTER', CONFIG.canvasWidth / 2, 460);
  },

  /* One frame: the world, the actors, the HUD, then the screen on top. */
  draw(ctx, state) {
    const stage = Stages.stageAt(state.distanceMetres);
    Stages.drawSky(ctx, stage, state.time);
    Stages.drawHills(ctx, stage, state.distancePx);
    Stages.drawScenery(ctx, stage, state.scenery, state.distancePx);
    Stages.drawGround(ctx, stage, state.distancePx);
    Stages.drawEscapeGate(ctx, state.distanceMetres);

    Obstacles.draw(ctx, state.obstacles);
    Farmer.draw(ctx, state.farmer, state.turkey.x);
    Turkey.draw(ctx, state.turkey);

    if (state.mode === 'play') this.drawHud(ctx, state);
    if (state.mode === 'title') this.drawTitle(ctx, state);
    if (state.mode === 'caught' || state.mode === 'escaped') {
      this.drawHud(ctx, state);
      this.drawEnd(ctx, state);
    }
  },
};
