// Gobble Run — the road ahead: fences, falling carving knives, ovens,
// pumpkins and hay bales to hide in, plus corn, pie and golden feathers.
// The level is generated from distance as the turkey runs; nothing is
// pre-baked, so every run lays out differently from the same seed.
import { GROUND_Y, PX_PER_M, stageFor } from './config.js';

export class Level {
  constructor(rng) {
    this.rng = rng;
    this.obstacles = []; // {type, x, w, h, state, t, vy}
    this.pickups = []; // {type, x, y, taken, bob}
    this.nextSpawnM = 18;
    this.nextPickupM = 12;
    this.knifeTimer = 0;
  }

  reset() {
    this.obstacles = [];
    this.pickups = [];
    this.nextSpawnM = 18;
    this.nextPickupM = 12;
    this.knifeTimer = 0;
  }

  // x is world px; screenX = x - scrollX. distanceM is the turkey's metres.
  update(distanceM, scrollX, dt, stage) {
    // Spawn obstacles ahead of the visible road.
    while (this.nextSpawnM * PX_PER_M < scrollX + 1100) {
      this._spawnAt(this.nextSpawnM, stage);
      const [lo, hi] = stage.spawnGap;
      this.nextSpawnM += this.rng.range(lo, hi) / PX_PER_M;
    }
    // Spawn pickup trails.
    while (this.nextPickupM * PX_PER_M < scrollX + 1100) {
      this._spawnPickupsAt(this.nextPickupM, stage);
      this.nextPickupM += this.rng.range(9, 20);
    }
    // Falling knives: the farmer hurls one at the turkey now and then.
    this.knifeTimer -= dt;
    if (this.knifeTimer <= 0 && distanceM > 40) {
      this.knifeTimer = this.rng.range(4.5, 8) * (stage.id === 'kitchen' ? 0.7 : 1);
      this.obstacles.push({
        type: 'knife-fall',
        x: scrollX + this.rng.range(420, 760),
        y: -40,
        vy: 0,
        w: 16,
        h: 74,
        state: 'falling',
        t: 0,
      });
    }
    for (const o of this.obstacles) {
      if (o.type === 'knife-fall' && o.state === 'falling') {
        o.vy += 2600 * dt;
        o.y += o.vy * dt;
        if (o.y + o.h >= GROUND_Y) {
          o.y = GROUND_Y - o.h;
          o.state = 'stuck';
          o.t = 0;
        }
      } else if (o.type === 'knife-fall' && o.state === 'stuck') {
        o.t += dt;
      }
    }
    // Cull what fell behind and what a stuck knife has outlived.
    const behind = scrollX - 160;
    this.obstacles = this.obstacles.filter(
      (o) => o.x + o.w > behind && !(o.type === 'knife-fall' && o.state === 'stuck' && o.t > 3.5),
    );
    this.pickups = this.pickups.filter((p) => !p.taken && p.x > behind);
  }

  _spawnAt(metre, stage) {
    const x = metre * PX_PER_M;
    const roll = this.rng.next();
    const kitchen = stage.id === 'kitchen';
    if (kitchen && roll < 0.3) {
      // A hot oven grate: jump it, never stand on it.
      this.obstacles.push({ type: 'oven', x, w: this.rng.range(90, 150), h: 46 });
    } else if (roll < 0.55) {
      this.obstacles.push({ type: 'fence', x, w: 26, h: this.rng.range(64, 92) });
    } else if (roll < 0.72) {
      this.obstacles.push({ type: 'pumpkin', x, w: 52, h: 48 });
    } else if (roll < 0.88) {
      // Hay bale: duck beside it to hide from the farmer.
      this.obstacles.push({ type: 'hay', x, w: 84, h: 62 });
    } else {
      // A knife already stuck in the dirt: low, jump it.
      this.obstacles.push({ type: 'knife-stuck', x, w: 18, h: 56 });
    }
    // Never spawn two blockers on top of each other.
    const last = this.obstacles[this.obstacles.length - 1];
    for (const o of this.obstacles.slice(0, -1)) {
      if (Math.abs(o.x - last.x) < 90 && o.type !== 'hay') last.x += 90;
    }
  }

  _spawnPickupsAt(metre, stage) {
    const x = metre * PX_PER_M;
    const roll = this.rng.next();
    if (roll < 0.62) {
      // A little trail of corn to run through.
      const n = this.rng.int(2, 4);
      for (let i = 0; i < n; i++) {
        this.pickups.push({
          type: 'corn',
          x: x + i * 42,
          y: GROUND_Y - this.rng.range(56, 120),
          taken: false,
          bob: this.rng.range(0, 6.28),
        });
      }
    } else if (roll < 0.82) {
      this.pickups.push({ type: 'pie', x, y: GROUND_Y - 90, taken: false, bob: 0 });
    } else {
      this.pickups.push({ type: 'feather', x, y: GROUND_Y - 150, taken: false, bob: 0 });
    }
  }

  hayNear(x, range = 70) {
    return this.obstacles.some((o) => o.type === 'hay' && Math.abs(o.x + o.w / 2 - x) < range + o.w / 2);
  }
}
