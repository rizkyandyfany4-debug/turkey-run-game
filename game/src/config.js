/* config.js — every number that tunes Gobble's Great Escape lives here.
   One place to tune the game: canvas size, physics, stages, difficulty. */

const CONFIG = {
  canvasWidth: 960,
  canvasHeight: 540,
  groundY: 460,
  pixelsPerMetre: 50,
  escapeDistanceMetres: 1800,

  turkey: {
    x: 180,
    width: 56,
    height: 62,
    duckHeight: 38,
    jumpVelocity: -880,
    gravity: 2600,
    sprintMultiplier: 1.18,
  },

  farmer: {
    startGap: 260,
    maxGap: 340,
    catchGap: 0,
    visibleGap: 210,
    stumbleGain: 70,
    cornGain: 14,
    sprintGainPerSecond: 10,
    mudGainPerSecond: 25,
    searchPauseSeconds: 1.2,
    cornerGain: 80,
  },

  run: {
    startSpeed: 260,
    speedPer100Metres: 8,
    maxSpeed: 520,
    mudSlowdown: 0.6,
  },

  lives: 3,
  cornScore: 50,
  stageBonus: 500,
  comboThreshold: 5,
};

/* stages.js reads these: name, distance band, palette, scenery, obstacle set. */
const STAGES = [
  {
    id: 'farmyard',
    name: 'FARMYARD',
    fromMetres: 0,
    toMetres: 600,
    sky: ['#ffd98a', '#ffb35c'],
    ground: '#8a5a2b',
    grass: '#7da23f',
    obstacleTypes: ['fence', 'haybale', 'mud'],
    spawnGapMin: 340,
    spawnGapMax: 560,
    speedBonus: 0,
  },
  {
    id: 'barn',
    name: 'THE BARN',
    fromMetres: 600,
    toMetres: 1200,
    sky: ['#e8a34c', '#c97b2e'],
    ground: '#6b4423',
    grass: '#5d7a2e',
    obstacleTypes: ['fence', 'crate', 'lantern', 'barrel', 'haybale', 'mud'],
    spawnGapMin: 300,
    spawnGapMax: 500,
    speedBonus: 40,
  },
  {
    id: 'kitchen',
    name: 'THE KITCHEN',
    fromMetres: 1200,
    toMetres: 1800,
    sky: ['#f2c14e', '#d98e32'],
    ground: '#7a4a22',
    grass: '#4c5e26',
    obstacleTypes: ['oven', 'knife', 'pot', 'rollingpin', 'fence', 'lantern'],
    spawnGapMin: 280,
    spawnGapMax: 460,
    speedBonus: 80,
  },
];

const PALETTE = {
  turkeyBody: '#8a5a2b',
  turkeyWing: '#6e4520',
  turkeyTail: ['#c96a1e', '#e8a13a', '#a34d12', '#d98e32', '#b85c14'],
  turkeyHead: '#a9713d',
  turkeyWattle: '#d43d2a',
  turkeyBeak: '#e8a13a',
  farmerShirt: '#3f6fb5',
  farmerOveralls: '#2f4d7a',
  farmerHat: '#e8c85a',
  farmerSkin: '#e8b88a',
  corn: '#ffd23f',
  feather: '#fff3d6',
  gravy: '#b5651d',
  hudPanel: 'rgba(40, 24, 8, 0.72)',
  hudText: '#ffe9b0',
  danger: '#e23b2e',
  safe: '#7dc24a',
};
