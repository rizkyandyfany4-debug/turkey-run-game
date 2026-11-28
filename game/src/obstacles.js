/* obstacles.js — everything the turkey must get past, and the food
   that keeps him going. Spawns obstacles by stage, moves them, tests
   collisions, and draws each one: fences and hay bales on the farm,
   crates, lanterns and barrels in the barn, the oven and the carving
   knife in the kitchen. Pickups are corn, feathers and gravy. */

const Obstacles = {
  create(random) {
    return {
      list: [],
      pickups: [],
      nextSpawnPx: 700,
      random: random,
    };
  },

  reset(obstacles, random) {
    obstacles.list = [];
    obstacles.pickups = [];
    obstacles.nextSpawnPx = 700;
    obstacles.random = random;
  },

  /* One obstacle of a type, placed just off the right edge. */
  spawnOne(obstacles, type, x) {
    const groundY = CONFIG.groundY;
    const base = { type: type, x: x, hit: false, passed: false, swing: 0, swingSpeed: 1.6 + obstacles.random() * 0.8 };
    if (type === 'fence') return Object.assign(base, { y: groundY - 46, width: 26, height: 46 });
    if (type === 'haybale') return Object.assign(base, { y: groundY - 58, width: 64, height: 58 });
    if (type === 'mud') return Object.assign(base, { y: groundY - 14, width: 110, height: 14 });
    if (type === 'crate') return Object.assign(base, { y: groundY - 54, width: 54, height: 54 });
    if (type === 'lantern') return Object.assign(base, { y: groundY - 150, width: 30, height: 80 });
    if (type === 'barrel') return Object.assign(base, { y: groundY - 46, width: 46, height: 46, roll: 0 });
    if (type === 'oven') return Object.assign(base, { y: groundY - 78, width: 92, height: 78 });
    if (type === 'knife') return Object.assign(base, { y: 70, width: 44, height: 44, pivotX: x + 22 });
    if (type === 'pot') return Object.assign(base, { y: groundY - 40, width: 56, height: 40 });
    if (type === 'rollingpin') return Object.assign(base, { y: groundY - 18, width: 60, height: 18, roll: 0 });
    return Object.assign(base, { y: groundY - 46, width: 26, height: 46 });
  },

  spawnPickup(obstacles, kind, x, y) {
    obstacles.pickups.push({ kind: kind, x: x, y: y, bob: obstacles.random() * Math.PI * 2 });
  },

  /* Fill the road ahead as the turkey runs: obstacles from the stage's
     set, with corn arcs, the odd feather and a gravy boat between them. */
  spawnAhead(obstacles, stage, distancePx) {
    const random = obstacles.random;
    while (distancePx >= obstacles.nextSpawnPx) {
      const x = CONFIG.canvasWidth + 40 + rangeRandom(random, 0, 120);
      const type = pickFrom(random, stage.obstacleTypes);
      obstacles.list.push(this.spawnOne(obstacles, type, x));

      const roll = random();
      if (roll < 0.34) {
        for (let i = 0; i < 3; i++) {
          /* Low enough to grab while running, high in the middle as a
             reward for jumping the obstacle just before it. */
          this.spawnPickup(obstacles, 'corn', x + 130 + i * 46, CONFIG.groundY - (i === 1 ? 95 : 55));
        }
      } else if (roll < 0.42) {
        this.spawnPickup(obstacles, 'feather', x + 150, CONFIG.groundY - 120);
      } else if (roll < 0.5) {
        this.spawnPickup(obstacles, 'gravy', x + 150, CONFIG.groundY - 60);
      }

      obstacles.nextSpawnPx += rangeRandom(random, stage.spawnGapMin, stage.spawnGapMax);
    }
  },

  hitBox(obstacle) {
    if (obstacle.type === 'knife') {
      /* The blade tip swings: its box follows the swing. */
      const angle = Math.sin(obstacle.swing) * 0.55;
      const tipX = obstacle.pivotX + Math.sin(angle) * 150;
      const tipY = obstacle.y + Math.cos(angle) * 150;
      return { x: tipX - 20, y: tipY - 22, width: 40, height: 44 };
    }
    return { x: obstacle.x, y: obstacle.y, width: obstacle.width, height: obstacle.height };
  },

  boxesOverlap(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  },

  /* Move the world, swing the knives, roll the barrels, and settle
     every collision. Returns events for the game to score and sound. */
  update(obstacles, state, dt) {
    const speed = state.speed;
    const turkeyBox = Turkey.hitBox(state.turkey);
    const events = [];
    state.turkeyInMud = false;

    for (const obstacle of obstacles.list) {
      obstacle.x -= speed * dt;
      if (obstacle.type === 'knife') {
        obstacle.swing += obstacle.swingSpeed * dt;
        obstacle.pivotX -= speed * dt;
        if (Math.abs(Math.sin(obstacle.swing)) > 0.9 && !obstacle.whooshed) {
          obstacle.whooshed = true;
          GobbleSounds.knifeWhoosh();
        }
        if (Math.abs(Math.sin(obstacle.swing)) < 0.2) obstacle.whooshed = false;
      }
      if (obstacle.type === 'barrel' || obstacle.type === 'rollingpin') {
        obstacle.x -= speed * 0.35 * dt;
        obstacle.roll += dt * 6;
      }

      if (obstacle.hit || obstacle.x + obstacle.width < -80) continue;
      const box = this.hitBox(obstacle);

      /* Hiding behind a hay bale: duck while the farmer is close. */
      if (obstacle.type === 'haybale' && state.turkey.ducking && this.boxesOverlap(turkeyBox, box)) {
        state.turkey.hiddenBehindHay = true;
        Farmer.startSearch(state.farmer);
        obstacle.hit = true;
        events.push({ kind: 'hid' });
        continue;
      }

      if (obstacle.type === 'mud') {
        if (this.boxesOverlap(turkeyBox, box)) state.turkeyInMud = true;
        continue;
      }

      if (this.boxesOverlap(turkeyBox, box)) {
        obstacle.hit = true;
        if (obstacle.type === 'oven' || obstacle.type === 'knife') {
          events.push({ kind: 'hurt', obstacle: obstacle.type });
        } else {
          events.push({ kind: 'stumble', obstacle: obstacle.type });
        }
      }
    }

    obstacles.list = obstacles.list.filter(function (o) { return o.x + o.width > -120; });

    for (const pickup of obstacles.pickups) {
      pickup.x -= speed * dt;
      pickup.bob += dt * 4;
      if (pickup.taken || pickup.x < -40) continue;
      const box = { x: pickup.x - 16, y: pickup.y - 16, width: 32, height: 32 };
      if (this.boxesOverlap(turkeyBox, box)) {
        pickup.taken = true;
        events.push({ kind: 'pickup', pickup: pickup.kind });
      }
    }
    obstacles.pickups = obstacles.pickups.filter(function (p) { return !p.taken && p.x > -40; });

    return events;
  },

  drawObstacle(ctx, obstacle) {
    const x = obstacle.x;
    const y = obstacle.y;
    ctx.save();
    if (obstacle.type === 'fence') {
      ctx.fillStyle = '#7a4a22';
      ctx.fillRect(x, y, 6, 46);
      ctx.fillRect(x + 20, y, 6, 46);
      ctx.fillStyle = '#9c6b34';
      ctx.fillRect(x - 4, y + 8, 34, 7);
      ctx.fillRect(x - 4, y + 26, 34, 7);
    } else if (obstacle.type === 'haybale') {
      ctx.fillStyle = '#d9a83c';
      ctx.beginPath();
      ctx.arc(x + 32, y + 32, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b5852a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x + 32, y + 32, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + 8, y + 32);
      ctx.lineTo(x + 56, y + 32);
      ctx.stroke();
    } else if (obstacle.type === 'mud') {
      ctx.fillStyle = '#5e3d1e';
      ctx.beginPath();
      ctx.ellipse(x + 55, y + 7, 55, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7a5230';
      ctx.beginPath();
      ctx.ellipse(x + 30, y + 6, 16, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (obstacle.type === 'crate') {
      ctx.fillStyle = '#a4713a';
      ctx.fillRect(x, y, 54, 54);
      ctx.strokeStyle = '#7a4f22';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 2, y + 2, 50, 50);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 54, y + 54);
      ctx.moveTo(x + 54, y);
      ctx.lineTo(x, y + 54);
      ctx.stroke();
    } else if (obstacle.type === 'lantern') {
      ctx.strokeStyle = '#4a3220';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 15, 0);
      ctx.lineTo(x + 15, y);
      ctx.stroke();
      ctx.fillStyle = '#3a2a18';
      ctx.fillRect(x + 2, y, 26, 30);
      ctx.fillStyle = '#ffcf5e';
      ctx.fillRect(x + 7, y + 5, 16, 20);
      ctx.fillStyle = '#3a2a18';
      ctx.fillRect(x, y + 30, 30, 6);
    } else if (obstacle.type === 'barrel') {
      ctx.save();
      ctx.translate(x + 23, y + 23);
      ctx.rotate(obstacle.roll);
      ctx.fillStyle = '#8a5a2b';
      ctx.beginPath();
      ctx.arc(0, 0, 23, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#5e3d1e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-23, 0);
      ctx.lineTo(23, 0);
      ctx.stroke();
      ctx.restore();
    } else if (obstacle.type === 'oven') {
      ctx.fillStyle = '#5a5f6b';
      ctx.fillRect(x, y, 92, 78);
      ctx.fillStyle = '#3c4048';
      ctx.fillRect(x + 8, y + 10, 76, 46);
      /* The hot orange door: glowing means danger. */
      ctx.fillStyle = '#ff7a1e';
      ctx.fillRect(x + 14, y + 16, 64, 34);
      ctx.fillStyle = '#ffd23f';
      ctx.fillRect(x + 14, y + 16, 64, 8);
      ctx.fillStyle = '#c8ccd4';
      ctx.fillRect(x + 10, y + 60, 72, 6);
      ctx.fillStyle = '#e23b2e';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HOT!', x + 46, y - 8);
    } else if (obstacle.type === 'knife') {
      const angle = Math.sin(obstacle.swing) * 0.55;
      ctx.strokeStyle = '#4a3220';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(obstacle.pivotX, 0);
      ctx.lineTo(obstacle.pivotX, obstacle.y);
      ctx.stroke();
      ctx.save();
      ctx.translate(obstacle.pivotX, obstacle.y);
      ctx.rotate(angle);
      ctx.fillStyle = '#c8ccd4';
      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.lineTo(6, 0);
      ctx.lineTo(10, 138);
      ctx.lineTo(0, 156);
      ctx.lineTo(-10, 138);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5e3d1e';
      ctx.fillRect(-8, -14, 16, 18);
      ctx.restore();
    } else if (obstacle.type === 'pot') {
      ctx.fillStyle = '#3c4048';
      ctx.beginPath();
      ctx.ellipse(x + 28, y + 20, 28, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6b7280';
      ctx.fillRect(x - 4, y + 12, 10, 6);
      ctx.fillRect(x + 50, y + 12, 10, 6);
      ctx.fillStyle = '#ffcf5e';
      ctx.beginPath();
      ctx.ellipse(x + 28, y + 12, 20, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (obstacle.type === 'rollingpin') {
      ctx.save();
      ctx.translate(x + 30, y + 9);
      ctx.rotate(obstacle.roll * 0.4);
      ctx.fillStyle = '#d9b380';
      ctx.fillRect(-30, -8, 60, 16);
      ctx.fillStyle = '#b5852a';
      ctx.fillRect(-38, -5, 8, 10);
      ctx.fillRect(30, -5, 8, 10);
      ctx.restore();
    }
    ctx.restore();
  },

  drawPickup(ctx, pickup) {
    const bobY = Math.sin(pickup.bob) * 4;
    const x = pickup.x;
    const y = pickup.y + bobY;
    ctx.save();
    if (pickup.kind === 'corn') {
      ctx.fillStyle = PALETTE.corn;
      ctx.beginPath();
      ctx.ellipse(x, y, 10, 14, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7da23f';
      ctx.fillRect(x - 3, y + 12, 6, 8);
      ctx.fillStyle = '#b8860b';
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (pickup.kind === 'feather') {
      ctx.fillStyle = PALETTE.feather;
      ctx.beginPath();
      ctx.ellipse(x, y, 8, 15, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c9a86a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y - 14);
      ctx.lineTo(x, y + 14);
      ctx.stroke();
    } else if (pickup.kind === 'gravy') {
      ctx.fillStyle = '#f2ead8';
      ctx.beginPath();
      ctx.ellipse(x, y, 15, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.gravy;
      ctx.beginPath();
      ctx.ellipse(x, y - 2, 11, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  },

  draw(ctx, obstacles) {
    for (const obstacle of obstacles.list) this.drawObstacle(ctx, obstacle);
    for (const pickup of obstacles.pickups) this.drawPickup(ctx, pickup);
  },
};
