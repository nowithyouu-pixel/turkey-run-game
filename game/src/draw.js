// Gobble Run — every pixel of the game is drawn here, in code: the turkey,
// Farmer Jed, the farmyard, the barn and the kitchen, the HUD and the menus.
// No image files, no borrowed art.
import { GROUND_Y, VIEW_H, VIEW_W } from './config.js';

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fill();
}

export function drawBackground(ctx, stage, scrollX, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, stage.sky[0]);
  grad.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Sun and drifting clouds.
  ctx.fillStyle = '#fff3c4';
  ellipse(ctx, 830 - (scrollX * 0.02) % 200, 74, 34, 34);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 260 + 80 - scrollX * 0.08) % 1100 + 1100) % 1100 - 70;
    const cy = 56 + i * 26;
    ellipse(ctx, cx, cy, 44, 16);
    ellipse(ctx, cx + 30, cy + 6, 34, 13);
  }

  if (stage.id === 'kitchen') {
    // Kitchen interior: tiled wall, window, hanging pots, wooden floor.
    ctx.fillStyle = '#c98d5f';
    ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
    ctx.fillStyle = '#b87a4e';
    for (let y = 0; y < GROUND_Y; y += 34) for (let x = 0; x < VIEW_W; x += 54) ctx.fillRect(x + ((y / 34) % 2) * 27, y, 2, 34);
    ctx.fillStyle = '#ffe9b0';
    ctx.fillRect(60, 60, 150, 130);
    ctx.fillStyle = '#9ecfe8';
    ctx.fillRect(70, 70, 130, 110);
    ctx.strokeStyle = '#7a4a28';
    ctx.lineWidth = 6;
    ctx.strokeRect(60, 60, 150, 130);
    ctx.beginPath();
    ctx.moveTo(135, 70);
    ctx.lineTo(135, 180);
    ctx.moveTo(70, 125);
    ctx.lineTo(200, 125);
    ctx.stroke();
    ctx.fillStyle = '#4a4a4a';
    for (let i = 0; i < 3; i++) {
      ellipse(ctx, 700 + i * 70, 96 + Math.sin(time * 2 + i) * 2, 26, 12);
      ctx.fillRect(696 + i * 70, 96, 8, 26);
    }
    // Wooden floor and a long kitchen table along the back wall.
    ctx.fillStyle = '#8a5a2e';
    ctx.fillRect(0, GROUND_Y - 60, VIEW_W, 60);
    ctx.fillStyle = '#6e4423';
    ctx.fillRect(0, GROUND_Y - 60, VIEW_W, 6);
    ctx.fillStyle = '#5d3a24';
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    return;
  }

  // Rolling hills and a distant barn silhouette.
  ctx.fillStyle = stage.hill;
  ctx.beginPath();
  ctx.moveTo(0, 380);
  for (let x = 0; x <= VIEW_W; x += 60) {
    ctx.lineTo(x, 372 + Math.sin((x + scrollX * 0.3) / 190) * 16);
  }
  ctx.lineTo(VIEW_W, VIEW_H);
  ctx.lineTo(0, VIEW_H);
  ctx.closePath();
  ctx.fill();
  const barnX = ((640 - scrollX * 0.15) % 1300 + 1300) % 1300 - 170;
  ctx.fillStyle = '#8a3b26';
  ctx.fillRect(barnX, 300, 130, 90);
  ctx.beginPath();
  ctx.moveTo(barnX - 12, 302);
  ctx.lineTo(barnX + 65, 258);
  ctx.lineTo(barnX + 142, 302);
  ctx.closePath();
  ctx.fillStyle = '#6e2d1d';
  ctx.fill();
  ctx.fillStyle = '#f7e8c8';
  ctx.fillRect(barnX + 48, 336, 34, 54);
  ctx.strokeStyle = '#f7e8c8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(barnX + 48, 336);
  ctx.lineTo(barnX + 82, 390);
  ctx.moveTo(barnX + 82, 336);
  ctx.lineTo(barnX + 48, 390);
  ctx.stroke();

  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 14);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let i = 0; i < 30; i++) {
    const gx = ((i * 173 - scrollX) % 1050 + 1050) % 1050 - 45;
    ctx.fillRect(gx, GROUND_Y + 22 + (i % 3) * 18, 46, 5);
  }
  // Fence posts scrolling past.
  ctx.fillStyle = '#8a5a2e';
  for (let i = 0; i < 14; i++) {
    const fx = ((i * 130 - scrollX * 0.9) % 1200 + 1200) % 1200 - 120;
    ctx.fillRect(fx, GROUND_Y - 34, 8, 34);
  }
  ctx.fillRect(0, GROUND_Y - 26, VIEW_W, 5);
}

// --- Characters -----------------------------------------------------------

export function drawTurkey(ctx, t, time, invincible) {
  if (invincible && Math.floor(time * 12) % 2 === 0) return; // blink while hurt
  ctx.save();
  ctx.translate(t.x, t.y);
  const run = Math.sin(time * 16) * (t.onGround ? 1 : 0);
  const squash = t.onGround ? 1 + run * 0.04 : 1;

  // Tail fan.
  ctx.fillStyle = '#8a5a2e';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.38 - 0.15);
    ctx.beginPath();
    ctx.ellipse(-26, -26, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c98a3d';
    ctx.beginPath();
    ctx.ellipse(-26, -40, 5, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a2e';
    ctx.restore();
  }
  // Legs.
  ctx.strokeStyle = '#e8a33d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-6, 8);
  ctx.lineTo(-6 + run * 7, 26);
  ctx.moveTo(8, 8);
  ctx.lineTo(8 - run * 7, 26);
  ctx.stroke();
  // Body.
  ctx.fillStyle = '#6e4a26';
  ctx.beginPath();
  ctx.ellipse(0, -6, 30 * squash, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5f33';
  ctx.beginPath();
  ctx.ellipse(2, -2, 22, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#54371c';
  ctx.beginPath();
  ctx.ellipse(-4, -8, 16, 10, -0.5 + run * 0.12, 0, Math.PI * 2);
  ctx.fill();
  // Head and neck.
  ctx.fillStyle = '#6e4a26';
  ctx.fillRect(20, -38, 12, 26);
  ctx.fillStyle = '#e8b04b';
  ellipse(ctx, 28, -44, 13, 12);
  // Beak, wattle, eye.
  ctx.fillStyle = '#e8734a';
  ctx.beginPath();
  ctx.moveTo(38, -46);
  ctx.lineTo(52, -42);
  ctx.lineTo(38, -38);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d43d2a';
  ellipse(ctx, 34, -32, 4, 8);
  ctx.fillStyle = '#1c1c1c';
  ellipse(ctx, 31, -47, 2.6, 2.6);
  ctx.fillStyle = '#fff';
  ellipse(ctx, 32, -48, 1, 1);
  ctx.restore();
}

export function drawFarmer(ctx, f, time) {
  ctx.save();
  ctx.translate(f.x, f.y);
  const step = Math.sin(f.stepPhase) * (f.state === 'patrol' ? 4 : 8);
  const dir = f.dir >= 0 ? 1 : -1;
  ctx.scale(dir, 1);
  // Legs (overalls).
  ctx.strokeStyle = '#3a5a8a';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-6, -34);
  ctx.lineTo(-6 + step, 0);
  ctx.moveTo(6, -34);
  ctx.lineTo(6 - step, 0);
  ctx.stroke();
  // Body: plaid shirt and overalls.
  ctx.fillStyle = '#b83a2a';
  roundRect(ctx, -18, -78, 36, 48, 8);
  ctx.fillStyle = '#3a5a8a';
  ctx.fillRect(-14, -58, 28, 28);
  ctx.fillStyle = '#f7e8c8';
  ctx.fillRect(-14, -76, 28, 8);
  // Arms: one holds a pitchfork.
  ctx.strokeStyle = '#b83a2a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(12, -70);
  ctx.lineTo(26, -44);
  ctx.stroke();
  ctx.strokeStyle = '#8a5a2e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(26, -96);
  ctx.lineTo(30, -30);
  ctx.stroke();
  ctx.strokeStyle = '#c0c0c0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(26, -96);
  ctx.lineTo(20, -108);
  ctx.moveTo(26, -96);
  ctx.lineTo(27, -110);
  ctx.moveTo(26, -96);
  ctx.lineTo(34, -108);
  ctx.stroke();
  // Head, beard, hat.
  ctx.fillStyle = '#f2c89b';
  ellipse(ctx, 0, -90, 14, 13);
  ctx.fillStyle = '#e8e8e8';
  ellipse(ctx, 0, -80, 12, 8);
  ctx.fillStyle = '#1c1c1c';
  ellipse(ctx, 5, -92, 2, 2);
  ctx.fillStyle = '#7a5a2e';
  ctx.fillRect(-16, -102, 32, 7);
  ctx.fillRect(-10, -118, 20, 17);
  // Anger mark when chasing.
  if (f.state === 'chase') {
    ctx.fillStyle = '#d43d2a';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('!', 16, -104);
  }
  ctx.restore();
}

// --- Obstacles and pickups -------------------------------------------------

export function drawObstacle(ctx, o, time) {
  const x = o.x;
  const top = GROUND_Y - o.h;
  ctx.save();
  if (o.type === 'fence') {
    ctx.fillStyle = '#7a4a22';
    ctx.fillRect(x - 4, top, 8, o.h);
    ctx.fillRect(x + o.w - 4, top, 8, o.h);
    ctx.fillRect(x - 8, top + 8, o.w + 16, 7);
    ctx.fillRect(x - 8, top + o.h / 2, o.w + 16, 7);
  } else if (o.type === 'pumpkin') {
    ctx.fillStyle = '#e8732a';
    ellipse(ctx, x + o.w / 2, GROUND_Y - 22, 26, 22);
    ctx.fillStyle = '#d45f1a';
    ellipse(ctx, x + o.w / 2 - 10, GROUND_Y - 22, 8, 20);
    ellipse(ctx, x + o.w / 2 + 10, GROUND_Y - 22, 8, 20);
    ctx.fillStyle = '#4a7a2e';
    ctx.fillRect(x + o.w / 2 - 2, GROUND_Y - 48, 5, 10);
    ctx.fillStyle = '#1c1c1c';
    ctx.beginPath();
    ctx.moveTo(x + o.w / 2 - 12, GROUND_Y - 28);
    ctx.lineTo(x + o.w / 2 - 4, GROUND_Y - 20);
    ctx.lineTo(x + o.w / 2 + 4, GROUND_Y - 28);
    ctx.lineTo(x + o.w / 2 + 12, GROUND_Y - 20);
    ctx.lineTo(x + o.w / 2 + 12, GROUND_Y - 14);
    ctx.lineTo(x + o.w / 2 - 12, GROUND_Y - 14);
    ctx.closePath();
    ctx.fill();
  } else if (o.type === 'hay') {
    ctx.fillStyle = '#d9a83d';
    ellipse(ctx, x + o.w / 2, GROUND_Y - 26, 44, 28);
    ctx.strokeStyle = '#b8862e';
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(x + o.w / 2 + i * 14, GROUND_Y - 50);
      ctx.quadraticCurveTo(x + o.w / 2 + i * 18, GROUND_Y - 26, x + o.w / 2 + i * 14, GROUND_Y - 4);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDE ↓', x + o.w / 2, GROUND_Y - 58);
    ctx.textAlign = 'left';
  } else if (o.type === 'oven') {
    ctx.fillStyle = '#3a3a3a';
    roundRect(ctx, x, top, o.w, o.h, 6);
    ctx.fillStyle = '#ff7a2a';
    for (let i = 0; i < Math.floor(o.w / 22); i++) {
      const fx = x + 12 + i * 22;
      const fh = 12 + Math.sin(time * 9 + i * 2) * 5;
      ctx.beginPath();
      ctx.moveTo(fx, top);
      ctx.quadraticCurveTo(fx + 5, top - fh, fx + 10, top);
      ctx.fill();
    }
    ctx.fillStyle = '#c0c0c0';
    ctx.fillRect(x + 8, top + 18, o.w - 16, 5);
  } else if (o.type === 'knife-stuck' || o.type === 'knife-fall') {
    const ky = o.type === 'knife-fall' ? o.y : top;
    if (o.type === 'knife-fall' && o.state === 'falling') {
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ellipse(ctx, x + 8, GROUND_Y + 4, 20, 5);
    }
    ctx.save();
    ctx.translate(x + 8, ky + o.h / 2);
    ctx.rotate(0.12);
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.moveTo(0, -o.h / 2);
    ctx.lineTo(7, -o.h / 2 + 18);
    ctx.lineTo(4, o.h / 2 - 16);
    ctx.lineTo(-4, o.h / 2 - 16);
    ctx.lineTo(-7, -o.h / 2 + 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5a3a1a';
    ctx.fillRect(-5, o.h / 2 - 18, 10, 18);
    ctx.restore();
  }
  ctx.restore();
}

export function drawPickup(ctx, p, time) {
  const y = p.y + Math.sin(time * 3 + p.bob) * 4;
  ctx.save();
  ctx.translate(p.x, y);
  if (p.type === 'corn') {
    ctx.fillStyle = '#ffd23d';
    ellipse(ctx, 0, 0, 8, 13);
    ctx.fillStyle = '#7fae4c';
    ctx.beginPath();
    ctx.moveTo(-8, -8);
    ctx.lineTo(-16, 4);
    ctx.lineTo(-6, 2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(8, -8);
    ctx.lineTo(16, 4);
    ctx.lineTo(6, 2);
    ctx.closePath();
    ctx.fill();
  } else if (p.type === 'pie') {
    ctx.fillStyle = '#c98a3d';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 15, -0.5, Math.PI - 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8732a';
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.arc(0, -2, 11, -0.4, Math.PI - 0.4);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = '#ffd23d';
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.quadraticCurveTo(10, -2, 0, 14);
    ctx.quadraticCurveTo(-10, -2, 0, -16);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(0, 10);
    ctx.stroke();
  }
  ctx.restore();
}

// --- HUD and screens -------------------------------------------------------

export function drawHUD(ctx, game) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,12,4,0.55)';
  roundRect(ctx, 12, 10, 936, 52, 10);
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 22px sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SCORE ${Math.floor(game.score)}`, 26, 37);
  ctx.fillText(`${Math.floor(game.distanceM)} m`, 300, 37);
  ctx.fillStyle = '#ffd23d';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(game.stage.name, 470, 37);
  // Lives as hearts.
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < game.lives ? '#e8452a' : 'rgba(255,255,255,0.25)';
    const hx = 700 + i * 34;
    ctx.beginPath();
    ctx.moveTo(hx, 44);
    ctx.bezierCurveTo(hx - 12, 30, hx - 22, 40, hx, 52);
    ctx.bezierCurveTo(hx + 22, 40, hx + 12, 30, hx, 44);
    ctx.fill();
  }
  // Farmer awareness: the eye that says "he sees you".
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('FARMER', 800, 26);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, 800, 32, 120, 12, 6);
  const a = game.farmer.awareness;
  ctx.fillStyle = a > 0.75 ? '#e8452a' : a > 0.4 ? '#ff9e2a' : '#ffd23d';
  if (a > 0.01) roundRect(ctx, 800, 32, Math.max(8, 120 * a), 12, 6);
  if (game.farmer.state === 'chase') {
    ctx.fillStyle = '#ff5a3c';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('HE SEES YOU!', 800, 62);
  }
  ctx.restore();
}

function panel(ctx, title, lines, accent) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,10,2,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fff8e0';
  roundRect(ctx, 180, 84, 600, 372, 18);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(180, 84, 600, 372, 18);
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.font = 'bold 44px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 480, 150);
  ctx.fillStyle = '#4a2e12';
  ctx.font = '20px sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, 480, 200 + i * 34));
  ctx.restore();
}

export function drawTitle(ctx, game, time) {
  drawBackground(ctx, game.stage, 120 + time * 12, time);
  ctx.save();
  ctx.fillStyle = 'rgba(20,10,2,0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // The stars of the show, drawn over the dim so they read at a glance.
  const turkey = { x: 168, y: GROUND_Y - 26, h: 56, onGround: true };
  drawTurkey(ctx, turkey, time, false);
  const farmer = { x: 800, y: GROUND_Y, dir: -1, state: 'patrol', stepPhase: time * 7 };
  drawFarmer(ctx, farmer, time);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23d';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('GOBBLE RUN', 480, 150);
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText("A turkey's great escape from Thanksgiving dinner", 480, 192);
  ctx.fillStyle = '#fff';
  ctx.font = '20px sans-serif';
  ctx.fillText('SPACE / ↑  jump (twice to flap)      ↓  hide in the hay', 480, 250);
  ctx.fillText('→  burst of speed      P  pause      M  sound on/off', 480, 282);
  ctx.fillText('Outrun Farmer Jed, dodge the knives and the oven,', 480, 330);
  ctx.fillText('grab the corn — and reach the forest gate 1800 m away.', 480, 360);
  ctx.fillStyle = Math.floor(time * 2) % 2 === 0 ? '#ffd23d' : '#fff3c4';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('PRESS ENTER OR CLICK TO RUN', 480, 420);
  ctx.fillStyle = '#fff3c4';
  ctx.font = '16px sans-serif';
  ctx.fillText(`Best escape: ${game.best} pts`, 480, 458);
  ctx.restore();
}

export function drawCaught(ctx, game) {
  panel(ctx, 'CAUGHT!', [
    'Farmer Jed got you. The oven was already warm…',
    '',
    `Score: ${Math.floor(game.score)} pts    Distance: ${Math.floor(game.distanceM)} m`,
    `Best escape: ${game.best} pts`,
    '',
    'Press ENTER or click to try again',
  ], '#d43d2a');
}

export function drawEscaped(ctx, game) {
  panel(ctx, 'ESCAPED!', [
    'Giblet made it to the forest — no Thanksgiving dinner this year!',
    '',
    `Score: ${Math.floor(game.score)} pts    Distance: ${Math.floor(game.distanceM)} m`,
    `Corn eaten: ${game.corn}    Golden feathers: ${game.feathers}`,
    `Best escape: ${game.best} pts`,
    '',
    'Press ENTER or click to run again',
  ], '#4a9e3d');
}

export function drawPaused(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,10,2,0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 44px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', 480, 260);
  ctx.font = '20px sans-serif';
  ctx.fillText('Press P to keep running', 480, 300);
  ctx.restore();
}
