// Gobble Run — tuning and stage definitions.
// One job: every number the game balances on lives here, so tuning never
// means hunting through the engine.
export const VIEW_W = 960;
export const VIEW_H = 540;
export const GROUND_Y = 470;
export const TURKEY_X = 180;

export const GRAVITY = 1900;
export const JUMP_V = -660;
export const DOUBLE_JUMP_V = -580;
export const BASE_SPEED = 255;
export const BURST_SPEED = 345;
export const BURST_MAX = 1.25;
export const BURST_RECHARGE = 2.2;

export const ESCAPE_DISTANCE_M = 1800;
export const PX_PER_M = 10;

export const STAGES = [
  {
    id: 'farmyard',
    name: 'THE FARMYARD',
    startM: 0,
    sky: ['#ffd98a', '#ff9e5e'],
    hill: '#c98a3d',
    ground: '#a9712f',
    grass: '#7fae4c',
    speedBonus: 0,
    spawnGap: [150, 260],
  },
  {
    id: 'barn',
    name: 'THE BARN',
    startM: 600,
    sky: ['#e8a06a', '#b85c3a'],
    hill: '#8a5a2e',
    ground: '#7d4f22',
    grass: '#6d8f3e',
    speedBonus: 28,
    spawnGap: [130, 230],
  },
  {
    id: 'kitchen',
    name: 'THE KITCHEN',
    startM: 1200,
    sky: ['#f7c873', '#d97b4f'],
    hill: '#6e3f22',
    ground: '#5d3a24',
    grass: '#8a6a3f',
    speedBonus: 55,
    spawnGap: [115, 205],
  },
  {
    id: 'forest',
    name: 'THE FOREST GATE',
    startM: 1800,
    sky: ['#bfe3a0', '#5f9e4d'],
    hill: '#3e7a34',
    ground: '#4a5a28',
    grass: '#6fae4c',
    speedBonus: 55,
    spawnGap: [115, 205],
  },
];

export function stageFor(distanceM) {
  let stage = STAGES[0];
  for (const s of STAGES) if (distanceM >= s.startM) stage = s;
  return stage;
}

export const SCORE = {
  corn: 10,
  pie: 25,
  feather: 50,
  perMetre: 1,
  stageBonus: 150,
};

export const LIVES_START = 3;
export const INVINCIBLE_S = 2.0;
export const AWARE_SIGHT_RANGE = 430;
export const AWARE_RISE = 0.55;
export const AWARE_FALL = 0.35;
export const AWARE_HIDE_FALL = 1.6;
export const FARMER_PATROL_SPEED = 70;
export const FARMER_CHASE_SPEED = 335;
