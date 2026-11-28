// Gobble Run — Farmer Jed, who chases, searches and corners the turkey.
// He patrols the farmyard; when he spots the turkey his suspicion rises,
// and at full suspicion he sprints after it. Hiding in hay (ducking beside
// a bale) or breaking line of sight calms him back down.
import {
  AWARE_FALL,
  AWARE_HIDE_FALL,
  AWARE_RISE,
  AWARE_SIGHT_RANGE,
  FARMER_CHASE_SPEED,
  FARMER_PATROL_SPEED,
  GROUND_Y,
  TURKEY_X,
} from './config.js';

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = 40;
    this.y = GROUND_Y;
    this.awareness = 0;
    this.state = 'patrol'; // patrol | chase | search
    this.dir = 1;
    this.searchT = 0;
    this.patrolMin = 30;
    this.patrolMax = 300;
    this.stepPhase = 0;
  }

  // turkey: {x, y, h, hidden, invincible}; scrollX: world offset.
  update(dt, turkey, level, scrollX) {
    const turkeyScreenX = TURKEY_X;
    const dist = Math.abs(turkeyScreenX - this.x);
    const seesTurkey = dist < AWARE_SIGHT_RANGE && !turkey.hidden && turkey.y + turkey.h >= GROUND_Y - 4;
    this.stepPhase += dt * (this.state === 'chase' ? 14 : 7);

    if (this.state === 'patrol') {
      this.x += this.dir * FARMER_PATROL_SPEED * dt;
      if (this.x > this.patrolMax) { this.x = this.patrolMax; this.dir = -1; }
      if (this.x < this.patrolMin) { this.x = this.patrolMin; this.dir = 1; }
      if (seesTurkey) {
        this.awareness += AWARE_RISE * dt * (dist < 220 ? 1.6 : 1);
        if (this.awareness >= 1) {
          this.state = 'chase';
          this.awareness = 1;
          return 'spotted';
        }
      } else {
        this.awareness = Math.max(0, this.awareness - AWARE_FALL * dt);
      }
    } else if (this.state === 'chase') {
      // He runs at the turkey's heels; the turkey must outrun or hide.
      const target = turkeyScreenX - 26;
      const dir = target > this.x ? 1 : -1;
      this.dir = dir;
      this.x += dir * FARMER_CHASE_SPEED * dt;
      if (turkey.hidden) {
        this.awareness = Math.max(0, this.awareness - AWARE_HIDE_FALL * dt);
        if (this.awareness <= 0.25) {
          this.state = 'search';
          this.searchT = 2.2;
          return 'lost';
        }
      } else if (dist > AWARE_SIGHT_RANGE * 1.35) {
        this.state = 'search';
        this.searchT = 2.2;
        return 'lost';
      }
      if (this.x >= target - 4) return 'caught';
    } else {
      // search: he stomps around where he last saw the turkey, then gives up.
      this.searchT -= dt;
      this.x += this.dir * FARMER_PATROL_SPEED * 1.4 * dt;
      if (this.x > this.patrolMax + 160) this.dir = -1;
      if (this.x < this.patrolMin) this.dir = 1;
      if (seesTurkey) {
        this.awareness = Math.min(1, this.awareness + AWARE_RISE * dt);
        if (this.awareness >= 1) { this.state = 'chase'; return 'spotted'; }
      } else {
        this.awareness = Math.max(0, this.awareness - AWARE_FALL * dt);
      }
      if (this.searchT <= 0) {
        this.state = 'patrol';
        this.patrolMin = 30;
        this.patrolMax = 300;
      }
    }
    return null;
  }
}
