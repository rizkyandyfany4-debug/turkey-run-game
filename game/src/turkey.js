/* turkey.js — the player: Gobbles, a turkey on the run.
   Runs on his own, jumps on command, ducks to slide and hide, sprints
   when the player holds right. Drawn entirely with canvas shapes:
   a fanned tail, a round brown body, a red wattle and a beak. */

const Turkey = {
  create() {
    return {
      x: CONFIG.turkey.x,
      y: CONFIG.groundY - CONFIG.turkey.height,
      width: CONFIG.turkey.width,
      height: CONFIG.turkey.height,
      velocityY: 0,
      onGround: true,
      ducking: false,
      runCycle: 0,
      stumbleTimer: 0,
      hiddenBehindHay: false,
    };
  },

  reset(turkey) {
    const fresh = this.create();
    Object.assign(turkey, fresh);
  },

  /* A stumble: the turkey trips, loses speed for a beat, the farmer gains. */
  stumble(turkey) {
    turkey.stumbleTimer = 0.45;
    turkey.velocityY = -260;
    turkey.onGround = false;
  },

  update(turkey, speed, dt) {
    turkey.ducking = Input.duckHeld() && turkey.onGround;
    turkey.hiddenBehindHay = false;

    if (Input.jumpHeld() && turkey.onGround) {
      turkey.velocityY = CONFIG.turkey.jumpVelocity;
      turkey.onGround = false;
      GobbleSounds.jump();
    }

    if (!turkey.onGround) {
      turkey.velocityY += CONFIG.turkey.gravity * dt;
      turkey.y += turkey.velocityY * dt;
      if (turkey.y >= CONFIG.groundY - turkey.height) {
        turkey.y = CONFIG.groundY - turkey.height;
        turkey.velocityY = 0;
        turkey.onGround = true;
        GobbleSounds.land();
      }
    }

    if (turkey.stumbleTimer > 0) turkey.stumbleTimer -= dt;
    turkey.runCycle += dt * (speed / 40);
  },

  /* The box the obstacles test against: shorter while ducking. */
  hitBox(turkey) {
    const height = turkey.ducking ? CONFIG.turkey.duckHeight : turkey.height;
    return {
      x: turkey.x + 6,
      y: turkey.y + (turkey.height - height),
      width: turkey.width - 12,
      height: height,
    };
  },

  /* The turkey, drawn facing right: fanned tail, body, head, wattle. */
  draw(ctx, turkey) {
    const x = turkey.x;
    const y = turkey.y;
    const bodyY = y + turkey.height;
    const bob = turkey.onGround ? Math.sin(turkey.runCycle) * 2 : 0;
    const duck = turkey.ducking ? 14 : 0;

    ctx.save();
    ctx.translate(x, bodyY + bob);

    /* Tail feathers fanned behind the body. */
    for (let i = 0; i < 5; i++) {
      const angle = -Math.PI / 2 + (i - 2) * 0.42;
      ctx.save();
      ctx.translate(-14, -34 - duck * 0.4);
      ctx.rotate(angle);
      ctx.fillStyle = PALETTE.turkeyTail[i];
      ctx.beginPath();
      ctx.ellipse(0, -26, 9, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5e3a12';
      ctx.beginPath();
      ctx.ellipse(0, -44, 4, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    /* Legs, running. */
    const legSwing = turkey.onGround ? Math.sin(turkey.runCycle) * 9 : 4;
    ctx.strokeStyle = '#e8a13a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-6, -8);
    ctx.lineTo(-6 + legSwing, 0);
    ctx.moveTo(6, -8);
    ctx.lineTo(6 - legSwing, 0);
    ctx.stroke();

    /* Body. */
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.beginPath();
    ctx.ellipse(4, -30 - duck * 0.5, 26, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    /* Wing. */
    ctx.fillStyle = PALETTE.turkeyWing;
    ctx.beginPath();
    ctx.ellipse(0, -28 - duck * 0.5, 16, 13, -0.3, 0, Math.PI * 2);
    ctx.fill();

    /* Head, beak and wattle. */
    ctx.fillStyle = PALETTE.turkeyHead;
    ctx.beginPath();
    ctx.arc(28, -52 - duck, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyBeak;
    ctx.beginPath();
    ctx.moveTo(36, -55 - duck);
    ctx.lineTo(48, -51 - duck);
    ctx.lineTo(36, -47 - duck);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyWattle;
    ctx.beginPath();
    ctx.ellipse(34, -42 - duck, 4, 7, 0.2, 0, Math.PI * 2);
    ctx.fill();
    /* Eye. */
    ctx.fillStyle = '#1d1206';
    ctx.beginPath();
    ctx.arc(31, -55 - duck, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  },
};
