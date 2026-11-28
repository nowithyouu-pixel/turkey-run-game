// Gobble Run — deterministic screenshot states, so the four screenshots are
// real renders of the game's own code at fixed seeds: title, a farmyard run,
// a kitchen chase with the farmer closing in, and the escape screen.
import { GROUND_Y, stageFor } from './config.js';

function place(game, items) {
  // items: [type, screenX, extra] — laid out in screen space for the shot.
  for (const [type, sx, extra] of items) {
    const x = game.scrollX + sx;
    if (type === 'corn' || type === 'pie' || type === 'feather') {
      game.level.pickups.push({
        type,
        x,
        y: GROUND_Y - (extra ?? 90),
        taken: false,
        bob: 0,
      });
    } else {
      game.level.obstacles.push({
        type,
        x,
        w: extra?.w ?? 26,
        h: extra?.h ?? 80,
        y: type === 'knife-fall' ? GROUND_Y - 74 : undefined,
        state: type === 'knife-fall' ? 'stuck' : undefined,
        t: 0,
      });
    }
  }
}

export function applyShot(game, kind, seed) {
  game.resetRun(seed);
  if (kind === 'start') {
    game.state = 'title';
    game.time = 3.2;
    return;
  }
  if (kind === 'play') {
    game.state = 'playing';
    game.distanceM = 240;
    game.scrollX = 2400;
    game.score = 1284;
    game.lives = 3;
    game.corn = 12;
    game.stage = stageFor(240);
    game.turkey.y = GROUND_Y - 56 - 90;
    game.turkey.vy = 120;
    game.turkey.onGround = false;
    game.farmer.x = 60;
    game.farmer.awareness = 0.35;
    place(game, [
      ['fence', 330, { h: 78 }],
      ['hay', 520, { w: 84, h: 62 }],
      ['corn', 420, 90],
      ['corn', 462, 110],
      ['corn', 504, 90],
      ['pie', 640, 90],
    ]);
    game.time = 1.4;
    return;
  }
  if (kind === 'chase') {
    game.state = 'playing';
    game.distanceM = 1340;
    game.scrollX = 13400;
    game.score = 4210;
    game.lives = 2;
    game.corn = 41;
    game.feathers = 1;
    game.stage = stageFor(1340);
    game.stageAnnounced = 'kitchen';
    game.turkey.y = GROUND_Y - 56 - 70;
    game.turkey.vy = 60;
    game.turkey.onGround = false;
    game.farmer.x = 128;
    game.farmer.state = 'chase';
    game.farmer.dir = 1;
    game.farmer.awareness = 1;
    game.farmer.stepPhase = 2.0;
    place(game, [
      ['oven', 360, { w: 130, h: 46 }],
      ['knife-fall', 560, {}],
      ['knife-stuck', 700, { h: 56 }],
      ['feather', 470, 160],
      ['corn', 620, 100],
      ['corn', 662, 120],
    ]);
    game.time = 2.1;
    return;
  }
  if (kind === 'escaped') {
    game.state = 'escaped';
    game.distanceM = 1800;
    game.score = 6840;
    game.lives = 2;
    game.corn = 63;
    game.feathers = 3;
    game.best = 6840;
    game.stage = stageFor(1800);
    game.time = 0.8;
    return;
  }
  game.state = 'title';
}
