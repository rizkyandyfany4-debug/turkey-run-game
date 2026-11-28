/* game.js — the game itself: state, the main loop, scoring, winning
   and losing, and the screenshot mode the maker uses to capture the
   title, a run, the kitchen and the end screens with a fixed seed.
   States: title → play → caught | escaped, then restart and run again. */

const Game = {
  createState(seed) {
    const random = mulberry32(seed);
    return {
      mode: 'title',
      time: 0,
      distancePx: 0,
      distanceMetres: 0,
      speed: 0,
      score: 0,
      bonusScore: 0,
      corn: 0,
      lives: CONFIG.lives,
      combo: 0,
      bestScore: 0,
      caughtReason: '',
      turkeyInMud: false,
      stageIndex: 0,
      lastCornerMetres: 1250,
      log: [],
      titleButton: null,
      endButton: null,
      turkey: Turkey.create(),
      farmer: Farmer.create(),
      obstacles: Obstacles.create(random),
      scenery: Stages.buildScenery(random),
      random: random,
    };
  },

  reset(state, seed) {
    const bestScore = state.bestScore;
    const fresh = this.createState(seed);
    Object.assign(state, fresh);
    state.bestScore = bestScore;
  },

  startRun(state) {
    this.reset(state, (Date.now() % 2147483647) || 7);
    state.mode = 'play';
    GobbleSounds.gobble();
  },

  currentStageIndex(state) {
    const stage = Stages.stageAt(state.distanceMetres);
    return STAGES.indexOf(stage);
  },

  finishRun(state, mode, reason) {
    state.mode = mode;
    state.caughtReason = reason || '';
    state.score = Math.floor(state.distanceMetres) + state.corn * CONFIG.cornScore + state.bonusScore;
    if (state.score > state.bestScore) state.bestScore = state.score;
    if (mode === 'escaped') GobbleSounds.escaped();
    else GobbleSounds.caught();
  },

  /* One fixed step of the run: move the world, the turkey, the
     farmer and the obstacles, and settle what happened. */
  updatePlay(state, dt) {
    state.time += dt;
    const stageIndex = this.currentStageIndex(state);
    if (stageIndex > state.stageIndex) {
      state.stageIndex = stageIndex;
      state.bonusScore += CONFIG.stageBonus;
      GobbleSounds.gobble();
    }

    let speed = Stages.runSpeed(state.distanceMetres);
    if (Input.sprintHeld()) speed *= CONFIG.turkey.sprintMultiplier;
    if (state.turkeyInMud) speed *= CONFIG.run.mudSlowdown;
    state.speed = speed;

    state.distancePx += speed * dt;
    state.distanceMetres = state.distancePx / CONFIG.pixelsPerMetre;

    Turkey.update(state.turkey, speed, dt);
    Farmer.update(state.farmer, state, dt);
    Obstacles.spawnAhead(state.obstacles, Stages.stageAt(state.distanceMetres), state.distancePx);
    const events = Obstacles.update(state.obstacles, state, dt);

    for (const event of events) {
      state.log.push({ d: Math.floor(state.distanceMetres), kind: event.kind, what: event.obstacle || event.pickup || '' });
      if (state.log.length > 40) state.log.shift();
      if (event.kind === 'stumble') {
        Turkey.stumble(state.turkey);
        Farmer.gainOnStumble(state.farmer);
        state.combo = 0;
        GobbleSounds.stumble();
      } else if (event.kind === 'hurt') {
        state.lives -= 1;
        state.combo = 0;
        Turkey.stumble(state.turkey);
        Farmer.gainOnStumble(state.farmer);
        GobbleSounds.stumble();
        if (state.lives <= 0) {
          const reason = event.obstacle === 'oven'
            ? 'Gobbles tripped into the hot oven. Dinner is served...'
            : 'The carving knife caught Gobbles. Dinner is served...';
          this.finishRun(state, 'caught', reason);
          return;
        }
      } else if (event.kind === 'pickup') {
        if (event.pickup === 'corn') {
          state.corn += 1;
          state.combo += 1;
          if (state.combo > 0 && state.combo % CONFIG.comboThreshold === 0) state.bonusScore += 100;
          Farmer.gainOnCorn(state.farmer);
          GobbleSounds.pickupCorn();
        } else if (event.pickup === 'feather') {
          state.lives = Math.min(CONFIG.lives, state.lives + 1);
          GobbleSounds.feather();
        } else if (event.pickup === 'gravy') {
          state.farmer.gap = Math.min(CONFIG.farmer.maxGap, state.farmer.gap + 40);
          GobbleSounds.pickupCorn();
        }
      }
    }

    /* In the kitchen the farmer cuts in from ahead to corner the bird. */
    const stage = Stages.stageAt(state.distanceMetres);
    if (stage.id === 'kitchen' && state.distanceMetres > state.lastCornerMetres
      && state.farmer.mode === 'chase') {
      state.lastCornerMetres = state.distanceMetres + 350;
      Farmer.startCorner(state.farmer, state.turkey.x);
    }

    state.score = Math.floor(state.distanceMetres) + state.corn * CONFIG.cornScore + state.bonusScore;

    if (state.distanceMetres >= CONFIG.escapeDistanceMetres) {
      this.finishRun(state, 'escaped', '');
      return;
    }
    if (state.farmer.gap <= CONFIG.farmer.catchGap) {
      this.finishRun(state, 'caught', 'The farmer grabbed Gobbles by the tail feathers!');
    }
  },

  update(state, dt) {
    if (Input.wasPressed('KeyM')) GobbleSounds.toggleMute();

    if (state.mode === 'title') {
      /* A slow attract scroll behind the title. */
      state.time += dt;
      state.distancePx += 40 * dt;
      if (Input.confirmPressed() || this.clickedButton(state, state.titleButton)) {
        GobbleSounds.click();
        this.startRun(state);
      }
      return;
    }

    if (state.mode === 'caught' || state.mode === 'escaped') {
      if (Input.wasPressed('Enter') || this.clickedButton(state, state.endButton)) {
        GobbleSounds.click();
        this.startRun(state);
      }
      return;
    }

    this.updatePlay(state, dt);
  },

  clickedButton(state, button) {
    if (!button || !Input.mouseClicked) return false;
    return Input.clickX >= button.x && Input.clickX <= button.x + button.width
      && Input.clickY >= button.y && Input.clickY <= button.y + button.height;
  },

  /* A tiny autopilot for screenshot runs: jumps the jumpable, ducks
     the lanterns, so a fixed-seed run survives to the kitchen. The
     jump is timed by seconds, not pixels: the turkey leaves the
     ground when the obstacle is about a third of a second away, so
     he is still high over it while it passes underneath. */
  autopilot(state) {
    Input.keys['Space'] = false;
    Input.keys['ArrowDown'] = false;
    const turkey = state.turkey;
    if (!turkey.onGround) return;
    /* Rolling barrels and pins close in faster than the world scrolls. */
    const approachOf = (type) => (type === 'barrel' || type === 'rollingpin'
      ? state.speed * 1.35 : state.speed);
    const jumpWindow = state.speed * 0.32;
    let nearest = null;
    for (const obstacle of state.obstacles.list) {
      const ahead = obstacle.x - turkey.x;
      if (ahead > -20 && ahead < jumpWindow + 80 && (!nearest || obstacle.x < nearest.x)) nearest = obstacle;
    }
    if (state.farmer.mode === 'corner' && state.farmer.cornerActive) {
      const ahead = state.farmer.cornerX - turkey.x;
      if (ahead > 0 && ahead < jumpWindow) {
        Input.keys['Space'] = true;
        return;
      }
    }
    if (!nearest) return;
    if (nearest.type === 'lantern') {
      if (nearest.x - turkey.x < 200) Input.keys['ArrowDown'] = true;
    } else if (nearest.x - turkey.x < approachOf(nearest.type) * 0.32) {
      /* Mud included: jumping it beats wading through it. */
      Input.keys['Space'] = true;
    }
  },

  /* Screenshot mode: ?shot=play | kitchen | caught | escaped. Runs the
     real game with a fixed seed and fixed steps, then draws one frame.
     The shots are real renders of the game's own code. */
  runShotMode(ctx, state, shot) {
    const step = 1 / 60;
    const self = this;

    function simulate(seed, targetMetres, extraSteps) {
      self.reset(state, seed);
      state.mode = 'play';
      state.shotSeed = seed;
      let guard = 0;
      while (state.distanceMetres < targetMetres && state.mode === 'play' && guard < 24000) {
        self.autopilot(state);
        self.updatePlay(state, step);
        guard++;
      }
      for (let i = 0; i < extraSteps && state.mode === 'play'; i++) {
        self.autopilot(state);
        self.updatePlay(state, step);
      }
      return state.mode === 'play';
    }

    if (shot === 'play') {
      simulate(7, 42, 0);
    } else if (shot === 'kitchen') {
      /* Retry with other seeds until a run survives to the kitchen. */
      if (!simulate(7, 1300, 150)) {
        if (!simulate(11, 1300, 150)) simulate(21, 1300, 150);
      }
    } else if (shot === 'caught') {
      this.reset(state, 7);
      state.mode = 'play';
      state.lives = 1;
      state.farmer.gap = 8;
      let guard = 0;
      while (state.mode === 'play' && guard < 600) {
        this.updatePlay(state, step);
        guard++;
      }
    } else if (shot === 'escaped') {
      this.reset(state, 7);
      state.mode = 'play';
      state.distancePx = (CONFIG.escapeDistanceMetres - 4) * CONFIG.pixelsPerMetre;
      state.distanceMetres = CONFIG.escapeDistanceMetres - 4;
      state.corn = 23;
      let guard = 0;
      while (state.mode === 'play' && guard < 600) {
        this.autopilot(state);
        this.updatePlay(state, step);
        guard++;
      }
    }

    state.score = Math.floor(state.distanceMetres) + state.corn * CONFIG.cornScore + state.bonusScore;
    window.__shotReport = {
      mode: state.mode,
      seed: state.shotSeed || 7,
      distanceMetres: Math.floor(state.distanceMetres),
      corn: state.corn,
      lives: state.lives,
      gap: Math.round(state.farmer.gap),
      log: state.log,
    };
    Render.draw(ctx, state);
  },

  /* The normal loop: requestAnimationFrame, clamped steps. */
  boot(canvas) {
    const ctx = canvas.getContext('2d');
    const state = this.createState(7);
    Input.attach(canvas);

    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    window.__gameState = state;
    if (shot) {
      this.runShotMode(ctx, state, shot);
      return state;
    }

    let lastTime = performance.now();
    const self = this;
    function frame(now) {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      self.update(state, dt);
      Render.draw(ctx, state);
      Input.endFrame();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    return state;
  },
};

window.addEventListener('DOMContentLoaded', function () {
  const canvas = document.getElementById('game-canvas');
  Game.boot(canvas);
});
