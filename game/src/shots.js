// Gobble or Dinner — the screenshot scenes behind ?shot=start|play|boss|end.
// Each one plays the real rules forward from a fresh world for a fixed number of steps,
// steered by a simple autopilot (keep clear of the farmer and the knives, chase the
// nearest corn, head for the gate once it opens), so every frame is what a real game
// looks like and the same seed always gives the same frame.
import { FIELD, STEP } from './config.js';
import { EVENT_OVER, KIND_KNIFE, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';

const START_SECONDS = 4;
const PLAY_SECONDS = 34;
const BOSS_SECONDS = 18;
const END_LIMIT_SECONDS = 600;
const SAMPLE = 1 / 30;
const DIRECTIONS = [
  { x: 0, y: 0 }, { x: -1, y: 0 }, { x: 1, y: 0 }, { x: 0, y: -1 }, { x: 0, y: 1 },
  { x: -1, y: -1 }, { x: 1, y: -1 }, { x: -1, y: 1 }, { x: 1, y: 1 },
];

/** Danger at a spot right now: farmer, dog, a falling knife, or a hot oven zone. */
function dangerAt(world, x, y) {
  const state = world;
  let danger = 0;
  const farmerDistance = Math.hypot(state.farmer.x - x, state.farmer.y - y);
  if (farmerDistance < 170) danger += (170 - farmerDistance) / 10;
  if (state.dog) {
    const dogDistance = Math.hypot(state.dog.x - x, state.dog.y - y);
    if (dogDistance < 150) danger += (150 - dogDistance) / 8;
  }
  for (const item of state.items) {
    if (!item.active || item.kind !== KIND_KNIFE) continue;
    if (Math.abs(item.x - x) < 46 && item.y < y + 60 && item.y > y - 220) danger += 14;
  }
  for (const zone of state.ovenZones) {
    if (zone.hot && x > zone.x - 20 && x < zone.x + zone.width + 20 && y > zone.y - 20 && y < zone.y + zone.height + 20) danger += 20;
  }
  return danger;
}

/** Steer toward the nearest corn (or the open gate), away from the worst danger. */
function autopilot(world) {
  const p = world.player;
  let target = null;
  if (world.gate.open) {
    target = world.gate;
  } else {
    let best = Infinity;
    for (const item of world.items) {
      if (!item.active || item.kind === KIND_KNIFE) continue;
      const d = Math.hypot(item.x - p.x, item.y - p.y);
      if (d < best) { best = d; target = item; }
    }
  }
  if (!target) target = { x: FIELD.width / 2, y: FIELD.height / 2 };
  let bestDirection = DIRECTIONS[0];
  let bestScore = -Infinity;
  for (const direction of DIRECTIONS) {
    const nx = Math.min(FIELD.width - 24, Math.max(24, p.x + direction.x * 60));
    const ny = Math.min(FIELD.height - 24, Math.max(24, p.y + direction.y * 60));
    const toward = -(Math.hypot(target.x - nx, target.y - ny) - Math.hypot(target.x - p.x, target.y - p.y));
    const score = toward * 2 - dangerAt(world, nx, ny);
    if (score > bestScore) { bestScore = score; bestDirection = direction; }
  }
  return bestDirection;
}

/** A fake input object the autopilot drives, shaped like the real Input class. */
function pilotInput(world) {
  const direction = autopilot(world);
  return {
    moveVector: () => ({ x: direction.x, y: direction.y }),
    sprinting: () => dangerAt(world, world.player.x, world.player.y) > 6,
    dashPressed: () => false,
    hidePressed: () => false,
    restartPressed: () => false,
    mutePressed: () => false,
    anyPressed: () => false,
    consume: () => false,
    endFrame: () => {},
  };
}

function runFor(world, seconds, input) {
  for (let i = 0; i < seconds / STEP; i += 1) {
    const event = world.step(STEP, input);
    if (event & EVENT_OVER) break;
    if (world.screen !== SCREEN_PLAY) break;
  }
}

/** A doomed input for the end scene: walk straight at the farmer, like a hurried player. */
function doomedInput(world) {
  return {
    moveVector: () => {
      const dx = world.farmer.x - world.player.x;
      const dy = world.farmer.y - world.player.y;
      const d = Math.hypot(dx, dy) || 1;
      return { x: dx / d, y: dy / d };
    },
    sprinting: () => false,
    dashPressed: () => false,
    hidePressed: () => false,
    restartPressed: () => false,
    mutePressed: () => false,
    anyPressed: () => false,
    consume: () => false,
    endFrame: () => {},
  };
}

/**
 * Set `world` to the named scene (start, play, boss or end) and return the screen to draw
 * and the best score to show. The boss scene jumps to stage 3 with a half-finished run so
 * the cover shows the kitchen boss fight at full HUD.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'boss' && name !== 'end') {
    for (let i = 0; i < START_SECONDS / STEP; i += 1) world.step(STEP, pilotInput(world));
    return { screen: SCREEN_TITLE, best: 0 };
  }
  world.screen = SCREEN_PLAY;
  if (name === 'boss') {
    world.stageIndex = 2;
    world.stage = { ...world.stage, ...{ id: 3, name: 'THE KITCHEN', subtitle: 'Dusk — the oven is preheated to 220°C', ground: '#b5763e', grass: '#5d7a2e', boss: 'CHEF BRUTUS', bossLine: '“The carving knife is already sharpened!”', knivesPerMinute: 16, ovenHeat: 1, farmerSpeed: 162, dogSpeed: 0 } };
    world.buildStage();
    world.screen = SCREEN_PLAY;
    // A half-finished run: 4 missions done, coins banked, upgrades bought, gate open.
    world.missionProgress.corn = 10;
    world.missionProgress.hens = 3;
    world.missionProgress.knives = 20;
    world.missionProgress.outrun = 30;
    ['corn', 'hens', 'knives', 'outrun'].forEach((id) => world.missionsDone.add(id));
    world.coins = 145;
    world.score = 48850;
    world.distanceRun = 12400;
    world.knivesDodged = 23;
    world.upgradesOwned.add('swift-feet');
    world.upgradesOwned.add('big-lungs');
    world.upgradesOwned.add('feather-dash');
    world.upgradesOwned.add('corn-magnet');
    world.upgradesOwned.add('oven-mitts');
    world.gate.open = true;
    world.farmer.x = 880;
    world.farmer.y = 300;
    world.farmer.state = 'chase';
    world.farmer.lastSeen = { x: world.player.x, y: world.player.y };
    world.farmer.memory = 4;
    world.farmer.taunt = '“The carving knife is already sharpened!”';
    world.farmer.tauntTimer = 9;
    world.player.x = 620;
    world.player.y = 520;
    world.lives = 5;
    world.combo = 6;
    world.comboTimer = 3;
    world.ovenZones[0].hot = true;
    world.ovenZones[0].timer = 2;
    world.announce('BOSS: CHEF BRUTUS — dodge the knife storm, mind the oven!', 9);
    runFor(world, BOSS_SECONDS, pilotInput(world));
    if (world.screen === SCREEN_PLAY) {
      // Frame the cover: turkey centre-stage, chef closing in, oven glowing.
      world.player.x = 600;
      world.player.y = 540;
      world.player.hidden = false;
      world.farmer.x = 860;
      world.farmer.y = 420;
      world.farmer.state = 'chase';
      world.farmer.lastSeen = { x: world.player.x, y: world.player.y };
      world.farmer.memory = 4;
      world.announce('BOSS: CHEF BRUTUS — dodge the knife storm, mind the oven!', 9);
    }
    return { screen: world.screen === SCREEN_OVER ? SCREEN_OVER : SCREEN_PLAY, best: world.score };
  }
  runFor(world, name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS, name === 'end' ? doomedInput(world) : pilotInput(world));
  if (name === 'play' && world.screen === SCREEN_PLAY) {
    // Frame the farmyard shot: turkey centre-stage, farmer closing in.
    world.player.x = 640;
    world.player.y = 520;
    world.player.hidden = false;
    world.farmer.x = 700;
    world.farmer.y = 380;
    world.farmer.state = 'chase';
    world.farmer.lastSeen = { x: world.player.x, y: world.player.y };
    world.farmer.memory = 4;
    world.farmer.taunt = '“Come back here, dinner!”';
    world.farmer.tauntTimer = 9;
  }
  const over = world.screen === SCREEN_OVER;
  const won = world.screen === SCREEN_WIN;
  return { screen: over ? SCREEN_OVER : won ? SCREEN_WIN : SCREEN_PLAY, best: world.score };
}
