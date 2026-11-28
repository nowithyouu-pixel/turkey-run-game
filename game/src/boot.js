// Gobble Run — bootstrap: canvas setup, the game loop, and screenshot mode.
// ?shot=start|play|chase|escaped&seed=N renders one frozen frame of the
// game's own code, so screenshots are reproducible.
import { VIEW_H, VIEW_W } from './config.js';
import { Game } from './engine.js';
import { Input } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const game = new Game(canvas);
const input = new Input(canvas);
input.onFirstGesture = () => game.sfx.unlock();

window.addEventListener('error', (e) => {
  document.title = `GAME ERROR: ${e.message}`;
});

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number.parseInt(params.get('seed') || '7', 10) || 7;

if (shot) {
  applyShot(game, shot, seed);
  game.render();
} else {
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    game.update(dt, input);
    game.render();
    input.endFrame();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// Expose a little for play-testing in the console.
window.__gobble = game;
