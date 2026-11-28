// Gobble Run — the game itself: state machine, physics, collisions, scoring
// and the farmer's chase. Drawing lives in draw.js, level gen in level.js.
import {
  BASE_SPEED,
  BURST_MAX,
  BURST_RECHARGE,
  BURST_SPEED,
  DOUBLE_JUMP_V,
  ESCAPE_DISTANCE_M,
  GRAVITY,
  GROUND_Y,
  INVINCIBLE_S,
  JUMP_V,
  LIVES_START,
  PX_PER_M,
  SCORE,
  TURKEY_X,
  VIEW_W,
  stageFor,
} from './config.js';
import { Farmer } from './farmer.js';
import { Level } from './level.js';
import { makeRng } from './rng.js';
import { SoundFX } from './audio.js';
import {
  drawBackground,
  drawCaught,
  drawEscaped,
  drawFarmer,
  drawHUD,
  drawObstacle,
  drawPaused,
  drawPickup,
  drawTitle,
  drawTurkey,
} from './draw.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.sfx = new SoundFX();
    this.rng = makeRng((Date.now() % 2147483647) | 1);
    this.level = new Level(this.rng);
    this.farmer = new Farmer();
    this.state = 'title'; // title | playing | paused | caught | escaped
    this.best = 0;
    this.time = 0;
    this.resetRun();
  }

  resetRun(seed) {
    if (seed !== undefined) {
      this.rng = makeRng(seed);
      this.level = new Level(this.rng);
    }
    this.level.reset();
    this.farmer.reset();
    this.distanceM = 0;
    this.scrollX = 0;
    this.score = 0;
    this.lives = LIVES_START;
    this.corn = 0;
    this.feathers = 0;
    this.stage = stageFor(0);
    this.stageAnnounced = 'farmyard';
    this.turkey = {
      x: TURKEY_X,
      y: GROUND_Y - 56,
      w: 56,
      h: 56,
      vy: 0,
      onGround: true,
      jumps: 0,
      hidden: false,
      ducking: false,
      invincible: 0,
    };
    this.burst = BURST_MAX;
    this.bursting = false;
    this.flash = 0;
    this.shake = 0;
  }

  start() {
    this.resetRun();
    this.state = 'playing';
    this.sfx.unlock();
    this.sfx.gobble();
  }

  togglePause() {
    if (this.state === 'playing') this.state = 'paused';
    else if (this.state === 'paused') this.state = 'playing';
  }

  // --- update ---------------------------------------------------------------

  update(dt, input) {
    this.time += dt;
    if (this.state === 'title') {
      if (input.justPressed('Enter', 'Space') || input.consumeClick()) this.start();
      return;
    }
    if (this.state === 'paused') {
      if (input.justPressed('KeyP', 'Escape')) this.togglePause();
      return;
    }
    if (this.state === 'caught' || this.state === 'escaped') {
      if (input.justPressed('Enter', 'Space') || input.consumeClick()) {
        this.resetRun();
        this.state = 'title';
      }
      return;
    }
    if (this.state !== 'playing') return;

    if (input.justPressed('KeyP', 'Escape')) { this.togglePause(); return; }
    if (input.justPressed('KeyM')) this.sfx.setMuted(!this.sfx.muted);

    const t = this.turkey;
    const speed = this._speed(input, dt);
    this.distanceM += (speed * dt) / PX_PER_M;
    this.scrollX = this.distanceM * PX_PER_M;
    this.stage = stageFor(this.distanceM);
    if (this.stage.id !== this.stageAnnounced) {
      this.stageAnnounced = this.stage.id;
      this.score += SCORE.stageBonus;
      this.sfx.feather();
    }

    // Jump / double-flap.
    if (input.justPressed('Space', 'ArrowUp', 'KeyW') || input.consumeClick()) {
      if (t.onGround) {
        t.vy = JUMP_V;
        t.onGround = false;
        t.jumps = 1;
        this.sfx.flap();
      } else if (t.jumps < 2) {
        t.vy = DOUBLE_JUMP_V;
        t.jumps = 2;
        this.sfx.flap();
      }
    }
    // Duck / hide.
    t.ducking = input.down('ArrowDown', 'KeyS');
    t.hidden = t.ducking && this.level.hayNear(t.x + this.scrollX) && t.onGround;

    // Vertical physics.
    t.vy += GRAVITY * dt;
    t.y += t.vy * dt;
    if (t.y + t.h >= GROUND_Y) {
      t.y = GROUND_Y - t.h;
      t.vy = 0;
      t.onGround = true;
      t.jumps = 0;
    } else {
      t.onGround = false;
    }
    if (t.invincible > 0) t.invincible -= dt;
    if (this.flash > 0) this.flash -= dt;
    if (this.shake > 0) this.shake -= dt * 2;

    this.level.update(this.distanceM, this.scrollX, dt, this.stage);
    const event = this.farmer.update(dt, this._turkeyView(), this.level, this.scrollX);
    if (event === 'spotted') this.sfx.alarm();
    if (event === 'caught') this._hurt('farmer');
    if (event === 'lost') this.score += 20;

    this._collide();
    this.score += (speed * dt) / PX_PER_M * SCORE.perMetre;

    if (this.distanceM >= ESCAPE_DISTANCE_M) this._escape();
  }

  _speed(input, dt) {
    const wantBurst = input.down('ArrowRight', 'KeyD');
    if (wantBurst && this.burst > 0) {
      this.burst = Math.max(0, this.burst - dt);
      this.bursting = true;
    } else {
      this.bursting = false;
      this.burst = Math.min(BURST_MAX, this.burst + dt / BURST_RECHARGE);
    }
    let speed = BASE_SPEED + this.stage.speedBonus;
    if (this.bursting) speed = BURST_SPEED + this.stage.speedBonus;
    if (input.down('ArrowLeft', 'KeyA')) speed *= 0.55;
    return speed;
  }

  _turkeyView() {
    const t = this.turkey;
    return { x: t.x, y: t.y, h: t.ducking ? t.h / 2 : t.h, hidden: t.hidden, invincible: t.invincible > 0 };
  }

  _hurt(cause) {
    const t = this.turkey;
    if (t.invincible > 0 || this.state !== 'playing') return;
    this.lives -= 1;
    t.invincible = INVINCIBLE_S;
    this.flash = 0.35;
    this.shake = 0.4;
    this.farmer.awareness = 0;
    this.farmer.state = 'patrol';
    this.farmer.x = 30;
    if (cause === 'farmer') this.sfx.thud();
    else this.sfx.stumble();
    if (this.lives <= 0) {
      this.state = 'caught';
      this.best = Math.max(this.best, Math.floor(this.score));
      this.sfx.lose();
    }
  }

  _escape() {
    this.state = 'escaped';
    this.score += 500;
    this.best = Math.max(this.best, Math.floor(this.score));
    this.sfx.win();
  }

  _collide() {
    const t = this.turkey;
    const tx0 = t.x + this.scrollX - t.w / 2 + 8;
    const tx1 = t.x + this.scrollX + t.w / 2 - 8;
    const ty0 = t.y + (t.ducking ? t.h / 2 : 0);
    const ty1 = t.y + t.h;
    for (const o of this.level.obstacles) {
      const ox0 = o.x;
      const ox1 = o.x + o.w;
      const oy0 = o.type === 'knife-fall' ? o.y : GROUND_Y - o.h;
      const oy1 = o.type === 'knife-fall' ? o.y + o.h : GROUND_Y;
      if (o.type === 'hay') continue;
      if (tx1 > ox0 + 4 && tx0 < ox1 - 4 && ty1 > oy0 + 6 && ty0 < oy1 - 4) {
        this._hurt(o.type);
        return;
      }
    }
    for (const p of this.level.pickups) {
      if (p.taken) continue;
      const px = p.x - this.scrollX;
      if (Math.abs(px - t.x) < 42 && Math.abs(p.y - (t.y + t.h / 2)) < 52) {
        p.taken = true;
        if (p.type === 'corn') { this.score += SCORE.corn; this.corn += 1; this.sfx.pickup(); }
        if (p.type === 'pie') {
          this.score += SCORE.pie;
          this.lives = Math.min(3, this.lives + 1);
          this.sfx.pickup();
        }
        if (p.type === 'feather') { this.score += SCORE.feather; this.feathers += 1; this.sfx.feather(); }
      }
    }
  }

  // --- render ---------------------------------------------------------------

  render() {
    const ctx = this.ctx;
    ctx.save();
    if (this.shake > 0) ctx.translate((Math.random() - 0.5) * 8 * this.shake, (Math.random() - 0.5) * 6 * this.shake);
    if (this.state === 'title') {
      drawTitle(ctx, this, this.time);
    } else {
      drawBackground(ctx, this.stage, this.scrollX, this.time);
      for (const o of this.level.obstacles) {
        ctx.save();
        ctx.translate(-this.scrollX, 0);
        drawObstacle(ctx, o, this.time);
        ctx.restore();
      }
      for (const p of this.level.pickups) {
        if (p.taken) continue;
        ctx.save();
        ctx.translate(-this.scrollX, 0);
        drawPickup(ctx, p, this.time);
        ctx.restore();
      }
      drawTurkey(ctx, this._turkeyDraw(), this.time, this.turkey.invincible > 0);
      drawFarmer(ctx, this.farmer, this.time);
      drawHUD(ctx, this);
      if (this.state === 'caught') drawCaught(ctx, this);
      if (this.state === 'escaped') drawEscaped(ctx, this);
      if (this.state === 'paused') drawPaused(ctx);
    }
    if (this.flash > 0) {
      ctx.fillStyle = `rgba(214,61,42,${this.flash * 0.8})`;
      ctx.fillRect(0, 0, VIEW_W, 540);
    }
    ctx.restore();
  }

  _turkeyDraw() {
    const t = this.turkey;
    // drawTurkey's origin sits 26 px above the feet (body centre height).
    return {
      x: t.x,
      y: t.y + t.h - 26,
      h: t.h,
      onGround: t.onGround,
      ducking: t.ducking,
    };
  }
}
