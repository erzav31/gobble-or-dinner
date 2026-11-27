// Gobble or Dinner — the game loop: screens, the fixed-step simulation, drawing,
// and the ?shot= scenes the screenshots are taken from. No network, no build step.
import { FIELD, STEP } from './config.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { World, SCREEN_OVER, SCREEN_PLAY, SCREEN_SHOP, SCREEN_TITLE, SCREEN_WIN } from './world.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
canvas.width = FIELD.width;
canvas.height = FIELD.height;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 7);
const shotName = params.get('shot') || '';

const world = new World(seed);
world.sounds = new SoundBank();
const input = new Input(canvas);

let shotScreen = null;
if (shotName) {
  const staged = stageShot(shotName, world);
  shotScreen = staged.screen;
  world.bestScore = Math.max(world.bestScore, staged.best);
}

let last = performance.now();
let accumulator = 0;
let elapsed = 0;

function announceStatus() {
  if (!status) return;
  if (world.screen === SCREEN_TITLE) status.textContent = 'Gobble or Dinner. Press Enter to begin.';
  else if (world.screen === SCREEN_PLAY) status.textContent = `Score ${Math.floor(world.score)}, stage ${world.stageIndex + 1}, ${world.lives} lives.`;
  else if (world.screen === SCREEN_OVER) status.textContent = `Caught! Score ${Math.floor(world.score)}. Press R to run again.`;
  else if (world.screen === SCREEN_WIN) status.textContent = `Escaped! Score ${Math.floor(world.score)}. Press R to run again.`;
  else if (world.screen === SCREEN_SHOP) status.textContent = 'The Roost Shop. Buy upgrades, then press N for the next stage.';
}

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  elapsed += dt;
  world.sounds.ensure();
  if (shotName) {
    // A staged screenshot: draw the frozen scene, never advance it.
    render(ctx, world, elapsed);
    return;
  }
  if (world.screen === SCREEN_TITLE) {
    if (input.anyPressed() || input.consume('enter')) {
      world.screen = SCREEN_PLAY;
      world.announce(`STAGE 1: ${world.stage.name} — ${world.stage.subtitle}`, 3);
      world.sounds.gobble();
    }
  } else if (world.screen === SCREEN_PLAY) {
    accumulator += dt;
    while (accumulator >= STEP) {
      world.step(STEP, input);
      accumulator -= STEP;
    }
    if (input.mutePressed()) world.sounds.toggleMute();
    if (input.restartPressed()) world.reset();
  } else if (world.screen === SCREEN_SHOP) {
    world.step(dt, input);
  } else if (world.screen === SCREEN_OVER || world.screen === SCREEN_WIN) {
    if (input.restartPressed() || input.anyPressed()) world.reset();
  }
  render(ctx, world, elapsed);
  announceStatus();
  input.endFrame();
  requestAnimationFrame(frame);
}

if (shotName) {
  world.screen = shotScreen;
  render(ctx, world, 1.5);
  announceStatus();
} else {
  requestAnimationFrame(frame);
}
